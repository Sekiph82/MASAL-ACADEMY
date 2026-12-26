"""Batıyor mu? görev doğrulayıcısı. Ölçü, yoğunluk, konum ve seviye havuzlarını denetler."""
from fractions import Fraction
from pathlib import Path
import json

BLOCKS = (50, 20, 10, 5, 2)
LEVELS = {
    "L01": ("full", "same"), "L02": ("tune", "full"), "L03": ("ice",),
    "L04": ("full",), "L05": ("sheet",), "L06": ("exam",), "L07": ("taka",),
    "L08": ("cut",), "L09": ("sort",), "L10": ("layer",), "L11": ("proof",),
    "L12": ("tool",), "L13": ("audit",), "L14": ("crane",), "L15": ("equal",), "L16": ("bath",), "L17": ("drop",), "L24": ("site",), "L18": ("box",), "L19": ("sieve",), "L21": ("cold",),
}
# Yaklaşık yoğunluk aralıkları (g/cm³). Kaynak ve sınırlar SPEC.md §4.
REAL = {"log": (.35, .7), "logS": (.35, .7), "marble": (2.4, 2.6), "eraser": (1.1, 1.6),
        "apple": (.7, .9), "ice": (.91, .92), "clay": (1.4, 1.9)}


def place(d):
    return "float" if d < 1 else "sink" if d > 1 else "stay"


def check_cut(q):
    per = Fraction(q["barM"], 10)  # bir dilimin kütlesi
    source = q.get("sample", {"m": q["barM"], "v": q["barV"]})
    d = Fraction(source["m"], source["v"])
    assert d == Fraction(q["barM"], q["barV"]) and q["barV"] == 10 * q["sliceV"], q["id"]
    slices = Fraction(q["want"]) / per
    assert slices.denominator == 1 and 0 < slices < 10, q["id"]
    assert q["answer"] == (10 - slices if q["mode"] == "rest" else slices), q["id"]
    assert q["result"] == place(d), q["id"]


def check_sort(q):
    assert len(q["bins"]) == 4 and len(q["parcels"]) == 3, q["id"]
    answers = []
    for p in q["parcels"]:
        hit = [i for i, b in enumerate(q["bins"]) if Fraction(str(b["d"])) == Fraction(p["m"], p["v"])]
        assert hit == [p["answer"]] and p["initial"] + p["v"] <= 200, q["id"]
        answers += hit
    assert len(set(answers)) == 3, q["id"]


def check_layer(q):
    d = [Fraction(x["m"], x["v"]) for x in q["liquids"]]
    bead = Fraction(q["bead"]["m"], q["bead"]["v"])
    assert len(set(d)) == 3 and bead not in d, q["id"]
    assert q["order"] == sorted(range(3), key=d.__getitem__), q["id"]
    assert q["rest"] == sum(x < bead for x in d), q["id"]


def check_proof(q):
    claim, counter = q["claim"], []
    for i, s in enumerate(q["samples"]):
        value = s[claim["attr"]]
        meets = value > claim["x"] if claim["cmp"] == ">" else value < claim["x"]
        assert s["result"] == place(Fraction(s["m"], s["v"])), q["id"]
        if meets and s["result"] != claim["says"]:
            counter.append(i)
    assert counter == [q["answer"]] and q["result"] == q["samples"][q["answer"]]["result"], q["id"]


def check_tool(q):
    fits = [i for i, c in enumerate(q["vessels"]) if c["width"] >= q["width"] and c["cap"] >= c["cover"] + q["max"]]
    assert q["vessels"][q["vessel"]]["cover"] == q["cover"], q["id"]
    assert fits == [q["vessel"]] and q["v"] <= q["max"] and q["v"] < q["cover"] + q["max"], q["id"]
    cap = q["vessels"][q["vessel"]]["cap"]
    alt = q["alt"]  # yedek cisim aynı düzeneğe sığar ve ölçülebilir
    assert alt["width"] <= q["vessels"][q["vessel"]]["width"] and alt["v"] <= q["max"] and alt["v"] < q["cover"] + q["max"], q["id"]
    assert alt["result"] == place(Fraction(alt["m"], alt["v"])), q["id"]
    for x in q["more"]:  # sıradaki yedekler de aynı düzenekle ölçülür
        assert x["width"] <= q["vessels"][q["vessel"]]["width"] and x["v"] <= q["max"] and x["v"] < q["cover"] + q["max"], q["id"]
        assert x["result"] == place(Fraction(x["m"], x["v"])), q["id"]
    assert len({x["result"] for x in [q, q["alt"], *q["more"]]}) > 1, q["id"]
    good = [i for i, w in enumerate(q["waters"]) if q["cover"] <= w <= cap - q["max"]]
    assert good == [q["water"]] and q["result"] == place(Fraction(q["m"], q["v"])), q["id"]


def check_audit(q):
    wrong = []
    for i, r in enumerate(q["rows"]):
        v = r["after"] - r["before"]
        if r["v"] != v:
            wrong.append((i, "v", v))
        elif abs(r["d"] - r["m"] / v) > 0.006:
            wrong.append((i, "d", round(r["m"] / v, 2)))
        elif r["place"] != place(Fraction(r["m"], v)):
            wrong.append((i, "place", place(Fraction(r["m"], v))))
    assert wrong == [(q["row"], q["cell"], q["fix"])], (q["id"], wrong)


def check_crane(q):
    d = Fraction(str(q["d"]))
    assert Fraction(q["m"]) == d * q["v"] and q["answer"] == q[q["ask"]], q["id"]
    assert [x["d"] for x in q["table"] if x["name"] == q["material"]] == [q["d"]], q["id"]
    left = q["answer"]
    for block in q["blocks"]:
        left %= block
    assert left == 0 and q["result"] == place(d), q["id"]


def check_equal(q):
    d = [Fraction(str(x["d"])) for x in q["liquids"]]
    assert len(set(d)) == 3 and all(x["m"] == d[i] * q["line"] for i, x in enumerate(q["liquids"])), q["id"]
    order = sorted(range(3), key=lambda i: -d[i])
    assert q["order"] == order and order[q["pos"]] == q["double"], q["id"]
    # İkiye katlanan sıvının kütlesi üstündekini geçer: kütleye bakan yanılır.
    assert q["pos"] == 0 or q["liquids"][q["double"]]["m"] * 2 > q["liquids"][order[q["pos"] - 1]]["m"], q["id"]


def check_bath(q):
    def at(o, liquid):
        return place(Fraction(o["m"], o["v"]) / Fraction(liquid["m"], liquid["v"]))
    good = [i for i, x in enumerate(q["liquids"]) if at(q["a"], x) == q["a"]["goal"] and at(q["b"], x) == q["b"]["goal"]]
    assert good == [q["answer"]] and q["c"]["result"] == at(q["c"], q["liquids"][q["answer"]]), q["id"]


def check_drop(q):
    liquids = [Fraction(x["m"], x["v"]) for x in q["liquids"]]
    assert liquids == sorted(liquids) and len(set(liquids)) == 3, q["id"]
    rests = [sum(x < Fraction(b["m"], b["v"]) for x in liquids) for b in q["beads"]]
    assert rests == [b["rest"] for b in q["beads"]] and sorted(rests) == [0, 1, 2, 3], q["id"]
    second = [sum(x < Fraction(b["m"], b["v"]) for x in liquids) for b in q["beads2"]]
    assert second == [b["rest"] for b in q["beads2"]] and sorted(second) == [0, 1, 2, 3], q["id"]
    for beads in q["more"]:
        got = [sum(x < Fraction(b["m"], b["v"]) for x in liquids) for b in beads]
        assert got == [b["rest"] for b in beads] and sorted(got) == [0, 1, 2, 3], q["id"]
    assert len(set(q["targets"])) == 2 and set(q["targets"]) <= {0, 1, 2, 3}, q["id"]


def check_cold(q):
    ice = Fraction(92, 100)
    a = q['ask']
    if a == 'fill':  # en çok su: buzu kaba tam sığan
        assert q['answer'] == max(x for x in q['opts'] if x / ice <= q['cap']) and q['cap'] in q['opts'], q['id']
    elif a == 'mark':
        assert q['answer'] == q['water'] / ice and q['water'] in q['opts'] and len(set(q['opts'])) == len(q['opts']), q['id']
    elif a == 'melt':
        assert q['answer'] == q['ice'] * ice and q['ice'] in q['opts'], q['id']
    elif a == 'mass':
        assert q['answer'] == q['bottle'] + q['water'] and q['answer'] % min(q['blocks']) == 0, q['id']
    elif a == 'tank':
        need = q['water'] / ice - q['water']
        assert q['answer'] == min(x for x in q['opts'] if x >= need) and min(q['opts']) < need, q['id']
    elif a in ('jars', 'nets'):
        kinds = {j['solid'] < j['liquid'] for j in q['jars']}
        assert kinds == {True, False} and all(j['solid'] != j['liquid'] for j in q['jars']), q['id']
    else:
        assert a == 'lake', q['id']


def check_site(q):
    liquid = Fraction(q["liquid"]["m"], q["liquid"]["v"])
    for o in q["objects"]:
        assert o["v"] == o["after"] - o["before"] > 0, q["id"]
        d = Fraction(o["m"], o["v"])
        assert o["result"] == ("float" if d < liquid else "sink" if d > liquid else "stay"), q["id"]
    # Suyla kıyaslayan ya da son okumayı hacim sanan öğrenci en az bir cisimde yanılır.
    assert any(o["result"] != place(Fraction(o["m"], o["v"])) for o in q["objects"]), q["id"]
    assert any(o["result"] != place(Fraction(o["m"], o["after"]) / liquid) for o in q["objects"]), q["id"]


def pos(m, v, liquid):
    a, b = m * liquid["v"], liquid["m"] * v
    return "float" if a < b else "sink" if a > b else "stay"


def check_box(q):
    from itertools import product
    start = q.get("start", [])
    cargo = q.get("cargo", {"m": 0, "v": 0})
    parts = q["parts"]

    def total(counts):
        return (q["base"]["m"] + cargo["m"] + sum(n * p["m"] for n, p in zip(counts, parts)),
                q["base"]["v"] + cargo["v"] + sum(n * p["v"] for n, p in zip(counts, parts)))

    def meets(counts):
        m, v = total(counts)
        also = q.get("also")
        return pos(m, v, q["liquid"]) == q["goal"] and (not also or pos(m, v, also["liquid"]) == also["goal"])

    counts = lambda lst: [lst.count(i) for i in range(len(parts))]
    first = counts(start)
    assert len(start) <= q["slots"], q["id"]
    if q.get("way") == "bpredict":  # sırayla gelen kutuların yeri aynı olmamalı
        places = [pos(*total(counts(x)), q["liquid"]) for x in [start] + q["more"]]
        assert len(set(places)) == 3, q["id"]
        return
    assert not meets(first), q["id"]  # başlangıç kutusu hedefi sağlamaz
    tops = [first[i] if q.get("only") == "remove" else p["n"] for i, p in enumerate(parts)]
    ways = [c for c in product(*[range(t + 1) for t in tops]) if sum(c) <= q["slots"]]
    if q.get("oneChange"):
        ways = [c for c in ways if sum(abs(a - b) for a, b in zip(c, first)) <= 1]
    good = [c for c in ways if meets(c)]
    assert good and len(good) < len(ways), q["id"]
    if q.get("least"):  # en az iki farklı değerde kutu hedefi sağlar ki “en küçük” bir karar olsun
        values = {total(c)[0 if q["least"] == "m" else 1] for c in good}
        assert len(values) > 1, q["id"]


def check_sieve(q):
    d = [Fraction(k["m"], k["v"]) for k in q["kinds"]]
    liquids = [Fraction(x["m"], x["v"]) for x in q["liquids"]]
    up = lambda rest, x: [i for i in rest if d[i] < x]
    everything = list(range(len(d)))
    if q.get("way") == "spick":
        assert len({tuple(up(everything, x)) for x in liquids}) == len(liquids), q["id"]
        return
    if q.get("way") == "splan":
        fails = []
        for plan in q["plans"]:
            rest, fail = everything, "ok"
            for n, j in enumerate(plan):
                top = up(rest, liquids[j])
                if len(top) != 1:
                    fail = n
                    break
                rest = [i for i in rest if i != top[0]]
            fails.append(fail)
        assert "ok" in fails and len(set(fails)) == len(fails), q["id"]
        return
    if q.get("salt"):
        liquids += [Fraction(10 + n, 10) for n in (1, 2)]  # tuz en çok iki kaşık çözünür
    assert len(set(d)) == len(d), q["id"]
    if "keep" in q:
        want = [i for i in everything if i != q["keep"]]
        assert any(up(everything, x) == want for x in liquids), q["id"]
        return
    rest = everything
    while len(rest) > 1:  # her turda yalnız en hafifi yüzdüren bir sıvı vardır; yoksa doğru cevap “ayrılamaz”
        low = min(rest, key=lambda i: d[i])
        if not any(up(rest, x) == [low] for x in liquids):
            assert not any(0 < len(up(rest, x)) < len(rest) for x in liquids), q["id"]
            break
        rest = [i for i in rest if i != low]
    # Rastgele sıvı seçmek yetmez: en az bir sıvı birden çok türü yüzdürür ya da hiçbirini.
    assert any(len(up(everything, x)) != 1 for x in liquids), q["id"]


NEW = {"box": check_box, "sieve": check_sieve, "cut": check_cut, "sort": check_sort, "layer": check_layer, "proof": check_proof,
       "tool": check_tool, "audit": check_audit, "crane": check_crane, "equal": check_equal, "bath": check_bath, "drop": check_drop, "site": check_site, "cold": check_cold}


def validate():
    data = json.loads(Path(__file__).with_name("tasks.json").read_text(encoding="utf-8"))
    tasks = data["tasks"]
    assert data["gameId"] == "G06-02-17"
    assert len({q["id"] for q in tasks}) == len(tasks) == 135
    pools = {}
    for q in tasks:
        if q["kind"] in NEW:
            level = q["levelId"].removeprefix("G06-02-17-")
            assert q["kind"] in LEVELS[level] and q["rights"] == "original" and q["why"] and q["cue"] and q["name"], q["id"]
            NEW[q["kind"]](q)
            pools.setdefault(level, []).append(q)
            continue
        m, v, base, d = q["m"], q["v"], q["initial"], Fraction(str(q["d"]))
        level = q["levelId"].removeprefix("G06-02-17-")
        assert q["kind"] in LEVELS[level], q["id"]
        assert m > 0 and v > 0 and v % 10 == base % 10 == 0 and base + v <= 160, q["id"]
        assert Fraction(m, v) == d and q["rights"] == "original", q["id"]
        assert q["result"] == ("float" if m < v else "sink" if m > v else "stay"), q["id"]
        assert q["cue"].endswith(("?", ".")) and q["why"] and q["name"], q["id"]
        if q["obj"] in REAL:
            low, high = REAL[q["obj"]]
            assert low <= q["d"] <= high, q["id"]
        if q["kind"] in ("full", "tune"):
            left = m - q.get("shell", 0)
            for block in BLOCKS:
                left %= block
            assert left == 0, q["id"]
        pools.setdefault(level, []).append(q)
    for level in ("L08", "L09", "L10", "L11", "L12", "L13", "L14", "L15", "L16", "L17"):
        assert len(pools[level]) == 8, level
    assert len(pools["L18"]) == 6 and len(pools["L19"]) == 7 and len(pools["L21"]) == 8
    for level in ("L04", "L05", "L06"):
        pool = pools[level]
        assert len(pool) == 4
        for pair in (pool[:2], pool[2:]):  # art arda iki görev farklı sonuç ve iki ölçüm yöntemi verir
            assert pair[0]["result"] != pair[1]["result"], level
            assert (pair[0]["initial"] == 0) != (pair[1]["initial"] == 0), level
    return tasks


if __name__ == "__main__":
    print("OK", len(validate()), "özgün görev ve varyant")
