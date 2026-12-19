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
    ).toEqual([18, 13, 11]);
    for (const day of plans)
      for (const s of day)
        for (const id of s.ids) expect(moves[id]).toBeTruthy();
    expect(target(plans[2][0], "XO02", 5, 2).count).toBe(2);
    expect(target(plans[1][0], "XO02", 4, 1).hi).toBe(7);
  });
  it("only advances the qualified slot on different main days", () => {
    const entries = init(0, []);
    const e = entries[0];
    e.sets = ["12", "12", "12"];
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
