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
  availableMove,
  scheduled,
  retiredMoves,
} from "../core/park";
describe("Calisthenic", () => {
  it("links every move to an image search", () => {
    expect(Object.keys(moves)).toHaveLength(95);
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
    e.rir = [{value:0,min:1,mode:"grow"},{value:2,min:1,mode:"grow"}];
    expect(ready(h, 0, 0, e)).toBe(false);
    e.rir = [{value:2,min:1,mode:"grow"},{value:2,min:1,mode:"grow"}];
    expect(ready(h, 0, 0, e)).toBe(true);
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


it("replaces retired moves for future sessions while preserving historical and started sets", () => {
  const p = empty();
  const old = { ...init(1, [])[5], id: "MS06", level: 7, kg: "5", note: "old", sets: ["10", ""] };
  p.history = [{ date: "20/12/2026", day: 1, entries: init(1, []) }];
  p.history[0].entries[5] = old;
  p.drafts[1] = init(1, []);
  p.drafts[1][5] = { ...old, sets: ["", ""] };
  expect(scheduled(p, 1)[5]).toMatchObject({ id: "MS03", level: 3, sets: ["", ""], note: "" });
  expect(scheduled(p, 1)[5].kg).toBeUndefined();
  expect(current(p, 1)[5]).toMatchObject({ id: "MS03", level: 3 });
  p.drafts[1][5] = old;
  expect(current(p, 1)[5]).toMatchObject({ id: "MS06", level: 7, sets: ["10", ""] });
  expect(p.history[0].entries[5]).toBe(old);
  expect(moves.MS06.en).toBe("Single-leg Romanian Deadlift");
  expect(availableMove("MS06")).toBe(false);
  expect(availableMove("MS03")).toBe(true);
  expect(plans.flatMap(day => day.flatMap(slot => slot.ids)).every(availableMove)).toBe(true);
  expect([...retiredMoves].every(id => !!moves[id])).toBe(true);
  expect(target(plans[1][5], "MS03", 3, 1).unit).toBe("lần");
  expect(target(plans[1][5], "MS07", 3, 1).unit).toBe("lần/bên");
  expect(target(plans[0][3], "VG02", 3, 0).unit).toBe("lần/bên");
});

import cues from "../core/technique.json";
it("keeps all selectable band instructions off the ground", () => {
  const techniques: Record<string, string[]> = cues;
  for (const [id, move] of Object.entries(moves)) {
    expect(techniques[id]).toHaveLength(4);
    if (availableMove(id) && /band/i.test(move.en)) {
      expect(techniques[id][1]).not.toMatch(/đạp dây|ghim dây|chân ghim dây|đứng giữa dây|dưới chân/i);
    }
  }
});

it("uses manageable foundation alternatives and keeps replacement movements across all ten levels", () => {
  for(const level of [1,2]) {
    const p = empty(); p.initial=level;
    const t = scheduled(p,0), u=scheduled(p,1), v=scheduled(p,2);
    expect(t[0].id).toBe("NG01"); expect(t[1].id).toBe("NG02");
    expect(t[2].id).toBe("VT01"); expect(t[4].id).toBe("TS03"); expect(t[5].id).toBe("DT01");
    expect(u[0].id).toBe("XO01"); expect(u[4].id).toBe("MS01");
    expect(v[5].id).toBe("BC01");
  }
  for(let l=1;l<=10;l++){
    const p=empty(); p.initial=l;
    const rows=scheduled(p,1); expect(rows[5].id).toBe("MS03");
    expect(rows[4].id).toBe(l<=2?"MS01":"MS08");
    expect(rows[5].level).toBe(l);
    expect(target(plans[1][5],"MS03",l,1).rest).toBe(120);
    expect(target(plans[1][5],"MS07",l,1).unit).toBe("lần/bên");
    expect(target(plans[0][3],"VG02",l,0).unit).toBe("lần/bên");
    expect(plans.flatMap(day=>day.flatMap(s=>s.ids)).every(availableMove)).toBe(true);
  }
  for(const id of ["NG11","NG12","NG13","NG14"]) expect(moves[id]).toBeTruthy();
  expect(target(plans[0][1],"NG12",3,0)).toMatchObject({lo:3,hi:6,unit:"lần/bên"});
  expect(target(plans[0][1],"NG12",6,0)).toMatchObject({lo:3,hi:6,unit:"lần/bên"});
  expect(target(plans[0][6],"BU12",3,0).unit).toBe("lần/bên");
});
