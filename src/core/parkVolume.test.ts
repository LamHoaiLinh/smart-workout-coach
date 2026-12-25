import { expect, it } from "vitest";
import { plans, target, current, empty } from "./park";
it("progresses each variant while keeping every Saturday slot at two sets", () => {
  const totals: number[] = [];
  for (let level = 3; level <= 10; level++) {
    const days = plans.map((day, d) =>
      day.reduce((sum, s) => {
        const n = target(s, s.ids[0], level, d).count;
        for (const id of s.ids) {
          const t = target(s, id, level, d);
          expect(t.count).toBe(n);
          expect(t.hi).toBeGreaterThan(t.lo);
          const diff = n - target(s, id, level - 1, d).count;
          expect([0, 1]).toContain(diff);
        }
        return sum + n;
      }, 0),
    );
    if (level === 10) expect(days).toEqual([24, 21, 16]);
    totals.push(days.reduce((a, b) => a + b, 0));
    for(const slot of plans[2]) for(const id of slot.ids) expect(target(slot,id,level,2).count).toBe(2);
  }
  expect(totals).toEqual([48, 50, 53, 54, 56, 58, 59, 61]);
});
it("scales unstarted slots only, preserving logged sets and maintenance", () => {
  const p = empty();
  p.drafts[1] = current(p, 1);
  p.drafts[1][0].sets = ["4", ""];
  p.levels = { XO02: 10, LU01: 10, MS03: 5 };
  expect(current(p, 1).map((e) => e.sets.length)).toEqual([2, 5, 2, 2, 2, 3]);
  p.maintain = true;
  expect(current(p, 1).every((e) => e.sets.length === 2)).toBe(true);
});
