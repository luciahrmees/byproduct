"""Offline checks. Run: python3 -m unittest discover -s research/counting-point"""

import json
import math
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
import counting as c  # noqa: E402


class CountingPoint(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data, cls.switch = c.load()
        cls.books = c.two_books(cls.data)
        cls.saved = json.loads((HERE / "results.json").read_text())

    def test_switch_table_is_complete(self):
        self.assertEqual(len(self.switch), 31)
        for geo, row in self.switch.items():
            self.assertIn(row["first_year"], {"2019", "2020", "2021", "2022", "never", "unknown"})
            if "Eurostat" in row["year_basis"] or row["year_basis"] == "both":
                self.assertTrue(row["notes_page"], geo)

    def test_missing_controls_stay_missing(self):
        for geo in ("BG", "EL", "PL"):
            self.assertIsNone(c.change(self.data, geo, "plastic", 2019, 2020))

    def test_country_that_never_switched_shows_no_loss(self):
        for (geo, _, material), v in self.books.items():
            if geo == "SK" and material in c.MAIN:
                self.assertLess(abs(v["loss"]), 0.01)

    def test_dutch_filing_matches_national_table(self):
        for r in c.rows("national_pairs.csv"):
            if r["geo"] == "NL" and r["material"] in ("plastic", "glass", "paper"):
                filed = self.data["NL", int(r["year"]), r["material"]]["recycled_t"]
                self.assertAlmostEqual(filed / 1000, float(r["new_kt"]), delta=0.6)

    def test_contrast_finds_a_planted_fall_and_ignores_none(self):
        controls = {i: 0.01 * i for i in range(5)}
        hit = c.contrast({i: -0.5 + 0.01 * i for i in range(8)}, controls)
        self.assertLess(hit["p_two_sided"], 0.01)
        self.assertLess(hit["percent"], -35)
        same = c.contrast({i: 0.01 * (i % 5) for i in range(10)}, controls)
        self.assertGreater(same["p_two_sided"], 0.9)

    def test_fast_mean_test_agrees_with_plain_one(self):
        a = {1: 0.1, 2: -0.3, 3: 0.2, 4: -0.2}
        b = {5: 0.4, 6: 0.0, 7: 0.3}
        plain = c.contrast(a, b, center=lambda v: sum(v) / len(v))
        self.assertEqual(plain, c.contrast(a, b))

    def test_no_correction_after_the_switch_or_where_point_stayed(self):
        for r in c.rows("back-series.csv"):
            self.assertLess(int(r["year"]), int(self.switch[r["geo"]]["first_year"]))
            if self.switch[r["geo"]]["now_measured"] == "sorting output":
                self.assertEqual(r["published_t"], r["central_t"])
            low, mid, high = (int(r[k]) for k in ("low_t", "central_t", "high_t"))
            self.assertTrue(low <= mid <= high)

    def test_saved_results_match_the_code(self):
        losses = {m: c.evidence(self.books, self.switch, m) for m in c.MAIN}
        _, pool = c.corrected(self.data, self.switch, losses)
        now = c.vanished(self.data, self.switch, self.books, losses, pool)
        for m in c.MAIN:
            for k, v in now[m].items():
                self.assertTrue(math.isclose(v, self.saved["vanished_2020"][m][k], rel_tol=1e-9))
        self.assertEqual(
            c.experiment(self.data, self.switch, "plastic"),
            self.saved["experiment"]["plastic"]["2020"],
        )
        self.assertEqual(
            c.chart(self.saved["corrected_24"]), (HERE / "counting-point.svg").read_text()
        )


if __name__ == "__main__":
    unittest.main()
