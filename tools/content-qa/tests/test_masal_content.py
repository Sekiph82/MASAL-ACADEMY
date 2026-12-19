"""masal_content birim testleri — yalnız sentetik veri (repo içeriği okunmaz)."""
import copy
import json
import unittest

from masal_content import core, exam, ledger, text as T, topic_index


def mat(mid, sents, title="Başlık", **kw):
    return dict({"id": mid, "title": title, "sentences": [{"n": i + 1, "text": s} for i, s in enumerate(sents)]}, **kw)


def secim(opts):
    return {"type": "secim", "options": [{"id": i, "text": t, "correct": c} for i, t, c in opts]}


def game(slug="g1", mats=None, tasks=None, slots=None):
    return {"slug": slug, "gameId": slug, "title": slug, "folder": f"/x/{slug}", "materials": mats or [],
            "tasks": tasks or [], "meb_slots": slots or [], "levels": []}


CLEAN = game(mats=[mat("K001", ["Bir gün kasabada pazar kuruldu.", "Herkes sevindi."], fiction=True, facts=[])],
             tasks=[{"id": "001", "phase": "model", "material": "K001",
                     "interaction": secim([("a", "pazar", True), ("b", "okul", False), ("c", "deniz", False)])}])


class TextTests(unittest.TestCase):
    def test_low_turkish(self):
        self.assertEqual(T.low("IŞIK İZMİR"), "ışık izmir")


class CoreTests(unittest.TestCase):
    def errs(self, g, c=None):
        return core.common_checks(g, c)["errors"]

    def test_clean(self):
        self.assertEqual(self.errs(CLEAN), [])

    def test_duplicate_ids(self):
        g = copy.deepcopy(CLEAN)
        g["materials"].append(copy.deepcopy(g["materials"][0]))
        g["tasks"].append(copy.deepcopy(g["tasks"][0]))
        e = " ".join(self.errs(g))
        self.assertIn("metin kimliği tekrar", e)
        self.assertIn("görev kimliği tekrar", e)

    def test_sentence_numbers(self):
        g = copy.deepcopy(CLEAN)
        g["materials"][0]["sentences"][1]["n"] = 3
        self.assertTrue(any("1..n" in x for x in self.errs(g)))

    def test_fact_number_unverified(self):
        g = copy.deepcopy(CLEAN)
        g["materials"][0] = mat("K001", ["Köprü 1973 yılında açıldı."], fiction=False, facts=[{"claim": "köprü açıldı", "basis": "kaynak"}])
        self.assertTrue(any("1973" in x for x in self.errs(g)))

    def test_real_text_needs_facts(self):
        g = copy.deepcopy(CLEAN)
        g["materials"][0]["fiction"] = False
        self.assertTrue(any("facts boş olamaz" in x for x in self.errs(g)))

    def test_fresh_reuses_text(self):
        g = copy.deepcopy(CLEAN)
        t2 = copy.deepcopy(g["tasks"][0])
        t2.update(id="002", phase="exam")
        g["tasks"].append(t2)
        self.assertTrue(any("daha önce 001" in x for x in self.errs(g)))

    def test_two_correct(self):
        g = copy.deepcopy(CLEAN)
        g["tasks"][0]["interaction"]["options"][1]["correct"] = True
        self.assertTrue(any("2 doğru" in x for x in self.errs(g)))

    def test_help_map(self):
        g = copy.deepcopy(CLEAN)
        g["tasks"][0]["help"] = "none"
        self.assertTrue(any("help" in x for x in self.errs(g, {"HELP": {"model": "full"}})))

    def test_meb_slot_must_be_empty(self):
        g = copy.deepcopy(CLEAN)
        g["meb_slots"] = [{"id": "101", "level": 15, "source": "meb_pending", "question": "dolu"}]
        self.assertTrue(any("MEB yuvası" in x for x in self.errs(g, {"MEB_LEVEL": 15, "MEB_IDS": (101, 101)})))


LONG = ["Kuşlar sonbaharda sıcak ülkelere uzun yolculuklar yapar ve yolda dinlenir.",
        "Göç eden kuşlar yönlerini güneşe ve yıldızlara bakarak bulur.", "Bazı kuşlar binlerce kilometre uçar."]


class DupeTests(unittest.TestCase):
    def test_cross_game_title_and_text(self):
        a = game("a", mats=[mat("K001", LONG, title="Kuşların Yolu")])
        b = game("b", mats=[mat("Z009", LONG[:2] + ["Bazı kuşlar çok uzun yol uçar."], title="Kuşların Yolu")])
        r = topic_index.find_duplicates([a, b])
        self.assertTrue(any(x["kind"] == "title" and x["cross_game"] for x in r["exact"]))
        self.assertTrue(r["text"] and r["text"][0]["cross_game"])

    def test_same_id_different_text(self):
        a = game("a", mats=[mat("K001", LONG, title="Kuşlar")])
        b = game("b", mats=[mat("K001", ["Fırında ekmek pişirmek sabır ister ve hamur dinlenmelidir.", "Un, su ve tuz yeter."], title="Ekmek")])
        r = topic_index.find_duplicates([a, b])
        self.assertEqual(sum(len(v) for v in r.values()), 0)

    def test_check_new_only_new_pairs(self):
        old = game("old", mats=[mat("K001", ["Bir"], title="Aynı"), mat("K002", ["İki"], title="Aynı")])
        new = game("new", mats=[mat("N001", ["Üç"], title="Başka")])
        r = topic_index.check_new([old], new)
        self.assertEqual(r["exact"], [])


class ExamTests(unittest.TestCase):
    def test_length_cue(self):
        it = secim([("a", "çünkü yazar metnin sonunda bütün kanıtları tek tek sıralayıp okura açıkça gösteriyor", True),
                    ("b", "kısa cevap", False), ("c", "başka cevap", False)])
        g = game(tasks=[{"id": "001", "phase": "exam", "interaction": it}])
        self.assertTrue(any(f[0] == "LENGTH_CUE" for r in exam.scan([g]) for f in r["flags"]))
        self.assertTrue(exam.length_bias([g])[0]["fail"])

    def test_wrong_quotes_evidence(self):
        m = mat("K001", ["Rüzgâr çok sert esti ve çatı uçtu.", "Herkes korktu."])
        it = secim([("a", "fırtına", True), ("b", "rüzgâr çok sert esti ve", False), ("c", "güneşli hava", False)])
        g = game(mats=[m], tasks=[{"id": "001", "phase": "exam", "material": "K001", "evidence": {"sentences": [1]}, "interaction": it}])
        self.assertTrue(any(f[0] == "WRONG_QUOTES_EVIDENCE" for r in exam.scan([g]) for f in r["flags"]))

    def test_order_swap_not_near_twin(self):
        it = secim([("a", "2. cümlede mecaz, 4. cümlede gerçek", True), ("b", "2. cümlede gerçek, 4. cümlede mecaz", False),
                    ("c", "ikisi de terim anlamlı", False)])
        g = game(tasks=[{"id": "001", "phase": "exam", "interaction": it}])
        self.assertFalse(any(f[0] == "NEAR_TWIN" for r in exam.scan([g]) for f in r["flags"]))

    def test_blind_packet_and_grade(self):
        it = secim([("a", "doğru", True), ("b", "yanlış", False)])
        it["options"][0]["why"] = "Doğru: a"
        it["options"][1]["error"] = "E_X"
        t = {"id": "001", "phase": "exam", "question": "Hangisi?", "interaction": it, "digCue": "a", "solution": "a",
             "repair": 3, "hints": ["x"], "material": "K001"}
        g = game(mats=[mat("K001", ["Bir cümle."])], tasks=[t])
        packet, key, leak = exam.blind_packet(g)
        s = json.dumps(packet, ensure_ascii=False)
        for bad in ('"correct"', '"why"', "digCue", '"solution"', "E_X", "Doğru: a", '"repair"', '"hints"'):
            self.assertNotIn(bad, s)
        self.assertEqual(leak, [])
        self.assertEqual(key, {"001": [["a"]]})
        self.assertEqual(len(exam.grade(key, {"001": [["b"]]})["mismatch"]), 1)
        self.assertEqual(len(exam.grade(key, {"001": "AMBIGUOUS a ve b"})["ambiguous"]), 1)


LEDGER = {"outcomes": [{"code": "T.O.6.1", "wording": "Okur", "primary": "G06-03-01", "page": 30,
                        "components": [{"id": "a"}, {"id": "b"}], "secondary": []}],
          "games": [{"id": "G06-03-01", "name": "Oyun", "primary": ["T.O.6.1"], "secondary": []}]}


class LedgerTests(unittest.TestCase):
    def test_unknown_code_and_component(self):
        g = game("x", tasks=[{"id": "001", "outcomes": ["T.O.6.9"], "components": ["T.O.6.9.a"]}])
        g["gameId"] = "G06-03-01"
        e = " ".join(ledger.check(LEDGER, [g])["errors"])
        self.assertIn("bilinmeyen çıktı kodu", e)
        self.assertIn("bilinmeyen bileşen", e)

    def test_uncovered_component(self):
        g = game("x", tasks=[{"id": "001", "outcomes": ["T.O.6.1"], "components": ["T.O.6.1.a"]}])
        g["gameId"] = "G06-03-01"
        self.assertTrue(any("1/2 bileşene hiç görev yok" in w for w in ledger.check(LEDGER, [g])["warnings"]))

    def test_md_drift_and_table_roundtrip(self):
        md_bad = "| T.O.6.1 | Okur | a, b | — | 98 Başka | — | 30 |"
        self.assertTrue(ledger.md_drift(LEDGER, md_bad))
        md = "## 5. Tablo\n" + ledger.render_outcome_table(LEDGER) + "\n\n## 6. Son\n"
        self.assertEqual(ledger.table_diff(LEDGER, md), [])
        self.assertEqual(ledger.md_drift(LEDGER, md), [])


if __name__ == "__main__":
    unittest.main()
