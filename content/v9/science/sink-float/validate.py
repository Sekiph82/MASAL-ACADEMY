"""Batıyor mu? görev doğrulayıcısı. Ölçü, yoğunluk, konum ve seviye havuzlarını denetler."""
from fractions import Fraction
from pathlib import Path
import json

BLOCKS = (50, 20, 10, 5, 2)
LEVELS = {
    "L01": ("full", "same"), "L02": ("tune", "full"), "L03": ("ice",),
    "L04": ("full",), "L05": ("sheet",), "L06": ("exam",), "L07": ("taka",),
}
# Yaklaşık yoğunluk aralıkları (g/cm³). Kaynak ve sınırlar SPEC.md §4.
REAL = {"log": (.35, .7), "logS": (.35, .7), "marble": (2.4, 2.6), "eraser": (1.1, 1.6),
        "apple": (.7, .9), "ice": (.91, .92), "clay": (1.4, 1.9)}


def validate():
    data = json.loads(Path(__file__).with_name("tasks.json").read_text(encoding="utf-8"))
    tasks = data["tasks"]
    assert data["gameId"] == "G06-02-17"
    assert len({q["id"] for q in tasks}) == len(tasks) == 19
    pools = {}
    for q in tasks:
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
    for level in ("L04", "L05", "L06"):
        pool = pools[level]
        assert len(pool) == 4
        for pair in (pool[:2], pool[2:]):  # art arda iki görev farklı sonuç ve iki ölçüm yöntemi verir
            assert pair[0]["result"] != pair[1]["result"], level
            assert (pair[0]["initial"] == 0) != (pair[1]["initial"] == 0), level
    return tasks


if __name__ == "__main__":
    print("OK", len(validate()), "özgün görev ve varyant")
