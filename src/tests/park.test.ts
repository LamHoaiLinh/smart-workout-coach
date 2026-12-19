import { describe, it, expect } from "vitest";
import {
  init,
  plans,
  ready,
  moves,
  imageLink,
  upgrade,
  target,
  clean,
} from "../core/park";
describe("Calisthenic", () => {
  it("links every move to an image search", () => {
    expect(Object.keys(moves)).toHaveLength(91);
    for (const m of Object.values(moves)) {
      expect(m.vi).toBeTruthy();
      const q = new URL(imageLink(m.en)).searchParams;
      expect(q.get("tbm")).toBe("isch");
      expect(q.get("q")).toContain(m.en);
    }
    expect(clean("Đẩy ngực")).toBe("daynguc");
  });
  it("keeps the level 3 weekly volume and alternatives", () => {
    expect(
      plans.map((_, d) => init(d, []).flatMap((e) => e.sets).length),
    ).toEqual([19, 13, 16]);
    for (const day of plans)
      for (const s of day)
        for (const id of s.ids) expect(moves[id]).toBeTruthy();
    expect(target(plans[2][0], "XO02", 5, 2).count).toBe(2);
    expect(target(plans[1][0], "XO02", 4, 1).hi).toBe(7);
  });
  it("only advances the qualified slot on different main days", () => {
    const entries = init(0, []);
    const e = entries[0];
    e.sets = ["12", "12"];
    e.ok = true;
    const h = ["12", "05"].map((date) => ({ date, day: 0, entries }));
    expect(ready(h, 0, 0, e)).toBe(true);
    expect(ready(h, 0, 1, entries[1])).toBe(false);
    expect(ready([h[0], h[0]], 0, 0, e)).toBe(false);
    expect(ready(h, 2, 0, e)).toBe(false);
    expect(upgrade(plans[0][0], e, 0).id).toBe("NG04");
    e.ok = false;
    expect(ready(h, 0, 0, e)).toBe(false);
  });
});
import { completed, clockSeconds } from "../core/park";
it("counts complete exercises independently of level targets", () => {
  const e = init(0, [])[0];
  e.sets = ["10", "", "9"];
  expect(completed(e)).toBe(false);
  e.sets = ["10", "10", "9"];
  expect(completed(e)).toBe(true);
});
it("distinguishes timed holds and bench repetitions", () => {
  expect(clockSeconds(30400)).toBe(30);
  for (const d of [0, 2]) {
    const s = plans[d].find((s) => s.ids.includes("BU15"))!;
    expect(target(s, "BU15", 3, d).unit).toBe("lần");
  }
  expect(target(plans[2][4], "BU11", 3, 2).unit).toBe("giây");
});
import { current, empty, shared, bandFor } from "../core/park";
it("syncs levels, protects started sets, and preserves two sets at minimum", () => {
  const p = empty();
  p.levels = { "1:XO02": 4, "2:XO02": 3 };
  expect(shared(p, "XO02")).toBe(3);
  p.drafts[2] = current(p, 2);
  p.levels.XO02 = 4;
  expect(current(p, 2)[0].level).toBe(4);
  p.drafts[2][0].sets = ["3"];
  expect(current(p, 2)[0].sets).toEqual(["3", ""]);
  expect(current(p, 2)[0].level).toBe(3);
  expect(current(p, 1)[0].level).toBe(4);
  expect(bandFor(current(p, 0)[3])).toBe("Trung bình");
  plans.forEach((day, d) =>
    day.forEach((s) =>
      s.ids.forEach((id) => {
        for (let l = 1; l <= 10; l++) {
          const t = target(s, id, l, d);
          expect(t.count).toBeGreaterThanOrEqual(2);
          expect(t.hi).toBeGreaterThan(t.lo);
        }
      }),
    ),
  );
});
