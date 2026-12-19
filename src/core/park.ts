import catalog from "../data/park.json";
export const moves: Record<string, { en: string; vi: string; group: string }> =
  catalog;
export const days = ["Thứ 3", "Thứ 5", "Thứ 7"];
export const titles = ["Đẩy & đùi trước", "Kéo & đùi sau", "Toàn thân nhẹ"];
export const imageLink = (name: string) =>
  "https://www.google.com/search?tbm=isch&hl=vi&q=" +
  encodeURIComponent(name + " exercise proper form");
export const clean = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/[- ]/g, "");
export type Entry = {
  id: string;
  sets: string[];
  level: number;
  note: string;
  ok: boolean;
};
export type RecordDay = { date: string; day: number; entries: Entry[] };
export type ParkState = {
  day: number;
  drafts: Record<number, Entry[]>;
  history: RecordDay[];
  until?: number;
};
export function empty(): ParkState {
  const today = new Date().getDay();
  return {
    day: today === 3 || today === 4 ? 1 : today === 5 || today === 6 ? 2 : 0,
    drafts: {},
    history: [],
  };
}
export type Slot = {
  ids: string[];
  count: number;
  lo: number;
  hi: number;
  rest: number;
  unit: string;
};
function slot(
  ids: string,
  count: number,
  lo: number,
  hi: number,
  rest = 90,
  unit = "lần",
): Slot {
  return { ids: ids.split(" "), count, lo, hi, rest, unit };
}
const pull = slot("XO02 XO03 XO01 XO07", 2, 3, 4, 180);
const lateral = slot("VG01 VG03", 2, 10, 15);
const rear = slot("VS01 VS02 VS03", 2, 10, 15);
const bridge = slot("MS02", 2, 8, 12, 90, "lần/bên");
const legs = slot("DT03 DT04", 3, 8, 12, 150, "lần/bên");
export const plans = [
  [
    slot("NG02 NG04 NG01", 3, 8, 12, 150),
    slot("NG03 NG09 NG10", 2, 6, 10, 150),
    slot("VT02 VT03 VT01", 2, 6, 10, 120),
    lateral,
    slot("TS01 TS02 TS03 TS05", 2, 6, 10, 150),
    legs,
    slot("BU02 BU15 BU01 BU03", 2, 10, 15),
    slot("BU08 BU11", 2, 30, 45, 75, "giây"),
  ],
  [
    pull,
    slot("LU01 LU03 LU02", 3, 8, 12, 150),
    rear,
    slot("TT01 TT02", 2, 10, 15),
    bridge,
    slot("MS06 MS05", 2, 8, 12, 120, "lần/bên"),
  ],
  [
    pull,
    slot("NG02 NG03 NG09 NG10 TS02", 2, 8, 12, 120),
    { ...legs, count: 2, hi: 10 },
    { ...bridge, count: 1 },
    slot("BU03 BU15 BU02 BU05 BU06 BU11", 1, 10, 15),
    slot("BC02", 1, 10, 15, 75, "lần/bên"),
    { ...lateral, count: 1 },
    { ...rear, count: 1 },
  ],
];
export function target(s: Slot, id: string, level: number, day: number) {
  let { lo, hi, unit, rest } = s;
  if (id === "BU15")
    [lo, hi] = [
      [6, 8],
      [8, 10],
      [8, 12],
      [10, 15],
      [12, 15],
    ][level - 1];
  if (id === "BU08" || id === "BU11") {
    unit = "giây";
    [lo, hi] = (
      id === "BU08"
        ? [
            [15, 25],
            [25, 40],
            [30, 45],
            [40, 55],
            [45, 60],
          ]
        : [
            [10, 15],
            [15, 20],
            [20, 30],
            [25, 35],
            [30, 45],
          ]
    )[level - 1];
  }
  if (id === "XO02") {
    if (level === 4) [lo, hi] = day === 2 ? [4, 5] : [5, 7];
    if (level === 5) [lo, hi] = day === 2 ? [5, 6] : [5, 8];
  }
  if (id === "XO03") [lo, hi] = [4, 5];
  if (["XO07", "NG09", "NG10", "TS05", "MS05", "XO01"].includes(id))
    [lo, hi] = [8, 12];
  if (id === "MS05") unit = "lần";
  if (id === "BU05" || id === "BU06") {
    lo = 6;
    hi = 10;
    rest = 120;
  }
  if (id === "NG03" && day === 2) [lo, hi] = [6, 10];
  if (id === "NG03" && day === 0 && level > 3) [lo, hi] = [8, 12];
  if (id === "TS02") {
    lo = 6;
    hi = 10;
    rest = 180;
  }
  const count = id === "XO02" && level === 5 && day === 1 ? 3 : s.count;
  return { lo, hi, rest, unit, count };
}
export function fresh(s: Slot, id: string, level: number, d: number): Entry {
  return {
    id,
    level,
    sets: Array(target(s, id, level, d).count).fill(""),
    note: "",
    ok: false,
  };
}
export function init(d: number, history: RecordDay[]) {
  const last = history.find((h) => h.day === d);
  return plans[d].map((s, i) => {
    const old = last?.entries[i];
    const e = fresh(s, old?.id ?? s.ids[0], old?.level ?? 3, d);
    return { ...e, note: old?.note ?? "" };
  });
}
export function ready(h: RecordDay[], d: number, i: number, e: Entry) {
  if (d === 2 || e.level >= 5) return false;
  const last = h.filter((a) => a.day === d).slice(0, 2);
  const { hi, count } = target(plans[d][i], e.id, e.level, d);
  return (
    last.length === 2 &&
    last[0].date !== last[1].date &&
    last.every((a) => {
      const x = a.entries[i];
      return (
        x?.id === e.id &&
        x.level === e.level &&
        x.note.trim() === e.note.trim() &&
        x.ok &&
        x.sets.length === count &&
        x.sets.every((n) => Number(n) >= hi)
      );
    })
  );
}
export function upgrade(s: Slot, e: Entry, d: number) {
  const next: Record<string, string> = {
    NG02: "NG04",
    TS01: "TS02",
    VT02: "VT03",
    DT03: "DT04",
    NG01: "NG02",
    VT01: "VT02",
  };
  return fresh(s, next[e.id] ?? e.id, e.level + 1, d);
}

export function completed(e: Entry) {
  return e.sets.length > 0 && e.sets.every((x) => Number(x) > 0);
}
export function clockSeconds(ms: number) {
  return Math.min(999, Math.max(0, Math.floor(ms / 1000)));
}
