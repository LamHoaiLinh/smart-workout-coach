import type { SkillState } from "./parkSkills";
import catalog from "../data/park.json";
export const moves: Record<string, { en: string; vi: string; group: string }> =
  catalog;
// Retain old IDs for journal/backup compatibility, but never recommend them again.
export const retiredMoves = new Set(["VG01", "LU06", "DT08", "MS05", "MS06"]);
export const availableMove = (id: string) => !!moves[id] && !retiredMoves.has(id);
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
  kg?: string;
  pack?: string;
  band?: string;
  maintain?: boolean;
  rir?: ({value: number; min: number; mode: string} | null)[];
};
export type RecordDay = { date: string; day: number; entries: Entry[] };
export type ParkState = {
  day: number;
  drafts: Record<number, Entry[]>;
  history: RecordDay[];
  until?: number;
  initial?: number;
  levels?: Record<string, number>;
  guided?: boolean;
  maintain?: boolean;
  measurements?: Record<string, Record<string, string>>;
  skills?: SkillState;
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
  addAt?: number[];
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
const pull = slot("XO02 XO03 XO01 XO07 XO08", 2, 3, 4, 180);
const lateral = slot("VG02 VG03", 3, 10, 15);
const rear = slot("VS01 VS02 VS03", 2, 10, 15);
const bridge = slot("MS02 MS01", 2, 8, 12, 90, "lần/bên");
const hamstrings = slot("MS08 MS07 MS02 MS01", 2, 6, 10, 90);
const legs = slot("DT03 DT04 DT01 DT02 DT05", 3, 8, 12, 150, "lần/bên");
// Each milestone adds one working set to this slot, including its alternatives.
function grow(s: Slot, ...addAt: number[]): Slot {
  return { ...s, addAt };
}
export const plans = [
  [
    grow(slot("NG02 NG04 NG01 NG06 NG11 NG14", 2, 8, 12, 150), 5),
    grow(slot("NG03 NG09 NG10 NG07 NG08 NG02 NG01 NG12 NG13", 3, 6, 10, 150), 8),
    slot("VT02 VT03 VT01 VT04 VT05", 2, 6, 10, 120),
    grow(lateral, 4),
    slot("TS01 TS02 TS03 TS05 TS06 NG11 TS04", 2, 6, 10, 150),
    grow(legs, 10),
    grow(slot("BU02 BU15 BU01 BU03 BU05 BU07 BU12 BU14", 2, 10, 15), 7),
    slot("BU08 BU11", 2, 30, 45, 75, "giây"),
  ],
  [
    grow(pull, 5, 8),
    grow(slot("LU01 LU03 LU02 LU04 LU05", 3, 8, 12, 150), 4, 10),
    grow(rear, 6),
    grow(slot("TT01 TT02 TT03 TT04", 2, 10, 15), 9),
    hamstrings,
    grow(slot("MS03 MS08 MS07", 2, 8, 12, 120), 5, 7),
  ],
  [
    pull,
    slot("NG03 NG02 NG09 NG10 TS02 NG06 NG07 NG01 NG11 NG14", 2, 8, 12, 120),
    { ...legs, count: 2, hi: 10 },
    bridge,
    slot("BU03 BU15 BU02 BU05 BU06 BU11 BU01 BU07 BU12", 2, 10, 15),
    slot("BC02 BC01", 2, 10, 15, 75, "lần/bên"),
    { ...lateral, count: 2 },
    rear,
  ],
];
export function target(s: Slot, id: string, level: number, day: number) {
  const tier = Math.min(10, Math.max(1, level));
  level = Math.min(tier, 5);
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
  if (["XO07", "XO08", "NG09", "NG10", "TS05", "MS05", "XO01"].includes(id))
    [lo, hi] = [8, 12];
  if (["VG02", "LU05", "TT03", "MS02", "MS06", "MS07", "NG12", "NG14", "BU12"].includes(id)) unit = "lần/bên";
  if (["MS01", "MS05", "BC01", "DT01", "DT02"].includes(id)) unit = "lần";
  if (["MS01","MS02","MS07"].includes(id)) [lo, hi] = [8, 12];
  if (id === "MS08") [lo, hi] = [6, 10];
  if (["BU05","BU06","BU07"].includes(id)) {
    lo = 6;
    hi = 10;
    rest = 120;
  }
  if (id === "BU12") { [lo, hi] = [8, 12]; rest = 90; }
  if (id === "BU14") [lo, hi] = [6, 10];
  if (id === "NG03" && day === 2) [lo, hi] = [6, 10];
  if (id === "NG03" && day === 0 && level > 3) [lo, hi] = [8, 12];
  if (id === "TS02") {
    lo = 6;
    hi = 10;
    rest = 180;
  }
  if (id === "NG11" || id === "NG14") [lo, hi] = [6, 10];
  if (id === "NG12") { [lo, hi] = [3, 6]; rest = 150; }
  if (id === "NG13") { [lo, hi] = [4, 8]; rest = 150; }
  // Keep the movement-specific base (not the slot's generic numbers).
  const baseLo = lo, baseHi = hi;
  if (unit === "giây") {
    if (tier > 5) {
      const base = id === "BU08" ? 45 : 30;
      lo = base + (tier - 6) * 5;
      hi = lo + 10;
    }
  } else if (id === "XO02") {
    if (tier <= 2) [lo, hi] = tier === 1 ? [1, 2] : [2, 3];
    if (tier > 5) [lo, hi] = day === 2 ? [5, 6] : [6, 8];
  } else if (id === "XO03") {
    [lo, hi] = [
      [1, 2],
      [2, 4],
      [4, 5],
      [5, 6],
      [6, 8],
      [6, 8],
      [7, 9],
      [7, 9],
      [8, 10],
      [8, 10],
    ][tier - 1];
    if (day === 2 && tier > 3) [lo, hi] = [5, 6];
  } else if (id !== "BU15") {
    if (tier === 1) {
      lo = Math.ceil(lo / 2);
      hi = Math.max(lo + 1, Math.ceil(hi * 0.6));
    }
    if (tier === 2) {
      lo = Math.ceil(lo * 0.75);
      hi = Math.ceil(hi * 0.8);
    }
    if (tier === 4 || tier === 5) lo = Math.min(hi - 1, lo + tier - 3);
  }
  if (tier >= 6 && unit !== "giây") {
    // Two load cycles. Restart at lower reps after increasing resistance.
    const step = [0, 1, 2, 0, 1][tier - 6];
    const vertical = id === "XO02" || id === "XO03";
    const base = vertical ? (day === 2 ? 3 : 5) : id === "BU15" ? 8 : baseLo;
    lo = base + step;
    hi = lo + (vertical ? 2 : Math.max(2, Math.min(4, baseHi - baseLo)));
  }
  const count =
    day === 2 || tier <= 2 ? 2 : s.count + (s.addAt?.filter((n) => tier >= n).length ?? 0);
  // Start at the low end of the previous range when adding a set.
  if (day !== 2 && s.addAt?.includes(tier)) {
    const previous = target(s, id, tier - 1, day);
    lo = Math.min(lo, previous.lo);
    hi = Math.max(lo + 1, Math.min(hi, previous.hi));
  }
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
    const valid = old && s.ids.includes(old.id) && availableMove(old.id);
    const e = fresh(s, valid ? old.id : s.ids[0], valid ? old.level : 3, d);
    return { ...e, note: valid ? old.note : "" };
  });
}
export function ready(h: RecordDay[], d: number, i: number, e: Entry) {
  if (d === 2 || e.level >= 10) return false;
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
        !x.maintain &&
        loadText(x) === loadText(e) &&
        x.ok &&
        x.sets.length === count &&
        x.sets.every((n) => Number(n) >= hi) &&
        // Legacy logs had only a technique/reserve checkbox. When RIR is
        // recorded, a below-target result or a recovery session cannot qualify.
        (x.rir ?? []).every(r => !r || (r.value >= r.min && r.mode !== "light"))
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
  return fresh(
    s,
    e.level === 3 && s.ids.includes(next[e.id]) ? next[e.id] : e.id,
    Math.min(10, e.level + 1),
    d,
  );
}

export function completed(e: Entry) {
  return e.sets.length > 0 && e.sets.every((x) => Number(x) > 0);
}
export function clockSeconds(ms: number) {
  return Math.min(999, Math.max(0, Math.floor(ms / 1000)));
}

export function difficulty(id: string, level: number, s?: Slot, day?: number) {
  if (day === 2)
    return "Toàn thân nhẹ: giữ 2 hiệp, còn sức 2–3 lần; dùng tải vừa sức, không thử biến thể khó hay kỹ năng mới.";
  if (s?.addAt?.includes(level))
    return "Thêm một hiệp; giữ tải và nhịp của cấp trước, bắt đầu ở mốc dưới. Không tăng tải cùng lúc.";
  const harder: Record<string, string> = {
    NG02: "Dừng 1 giây ở đáy hoặc dùng ba lô nhẹ cố định chắc.",
    XO02: "Thêm 0,5–1 kg trong ba lô chắc nếu kiểm soát tốt, hoặc dừng 1 giây ở đỉnh.",
    XO03: "Dừng 1 giây ở đỉnh hoặc thêm 0,5 kg trong ba lô chắc.",
    NG01: "Hạ thấp điểm chống tay.",
    NG03: "Tăng nhẹ độ cao kê chân nếu vai thoải mái.",
    NG04: "Tăng nhẹ lực dây.",
    NG11: "Hạ tay xuống điểm tựa thấp hơn hoặc giữ 1 giây ở đáy; không ép cổ tay.",
    NG12: "Giảm rất nhẹ trợ lực của tay phụ; giữ hông cân, không thêm tạ.",
    NG13: "Nghiêng thân thêm rất ít nếu cổ tay và vai khỏe; chân vẫn tì điểm tựa.",
    NG14: "Giữ độ lệch vừa phải, hạ 2–3 giây và đổi bên đều.",
    XO01: "Giảm một nấc trợ lực.",
    TS01: "Dùng ít lực chân hơn.",
    LU01: "Đưa thân gần ngang hơn.",
    BU02: "Giữ đỉnh cuộn bụng thêm một nhịp.",
    BU15: "Hạ chậu chậm hơn, giữ gối co.",
    BU03: "Dừng khi chậu nhấc nhẹ.",
    BU01: "Giữ vai nhấc thêm một nhịp.",
    BU05: "Giữ gối ở đỉnh thêm một nhịp.",
    BU06: "Hạ chân chậm hơn.",
    BU07: "Cuộn chậu chậm, giữ vai vững.",
    BU12: "Tăng nhẹ lực dây neo ngang ngực, giữ thân không xoay.",
    BU14: "Nâng chân chậm hơn qua vật thấp, lưng vẫn ổn định.",
    MS02: "Giữ đỉnh thêm một nhịp.",
    MS03: "Giữ mông siết 1–2 giây ở đỉnh; không ưỡn lưng để nâng cao hơn.",
    MS08: "Tăng nhẹ độ dài bước gót, chỉ trong tầm hông không tụt.",
    MS07: "Tăng nhẹ lực dây khi gập gối vẫn êm.",
    BC02: "Dừng ở đỉnh, hạ gót chậm.",
    DT03: "Thêm tải nhẹ khi vẫn giữ thăng bằng.",
    DT04: "Tăng tải từng nấc nhỏ.",
    VT01: "Hạ nhẹ độ cao kê tay.",
    VT02: "Kê chân trên bục thấp chắc nếu đủ sức.",
    VT03: "Hạ thân chậm hơn.",
  };
  const cue =
    harder[id] ??
    (moves[id].en.includes("Band")
      ? "Tăng nhẹ lực dây."
      : "Tăng tải một nấc nhỏ hoặc hạ chậm hơn nếu tải cố định.");
  if (id === "BU08" || id === "BU11")
    return [
      "Rút ngắn đòn bẩy bằng cách co gối.",
      "Giữ ngắn, kiểm soát nhịp thở.",
      "Giữ tư thế chuẩn, thở đều.",
      "Giữ lâu hơn, dừng khi lưng võng.",
      "Duy trì lực đều trong cả hiệp.",
      "Tăng độ khó nhẹ bằng cách " +
        (id === "BU08" ? "đưa khuỷu ra trước vài cm." : "duỗi chân xa hơn."),
      "Giữ biến thể cấp 6 thêm 5 giây.",
      "Giữ biến thể cấp 6 thêm 10 giây.",
      "Giữ biến thể cấp 6 thêm 15 giây.",
      "Giữ biến thể cấp 6 thêm 20 giây nếu vẫn thở đều.",
    ][level - 1];
  return [
    "Làm quen với trợ lực hoặc mức nhẹ nhất.",
    "Tập đủ tầm thoải mái, có thể dùng trợ lực.",
    "Giữ tải hiện tại, thực hiện đều từng lần.",
    "Hạ có kiểm soát trong 2 giây.",
    "Hạ trong 3 giây, không bật nảy.",
    "Tăng độ khó một bước, ưu tiên giảm trợ lực hoặc cải thiện kỹ thuật. " + cue,
    "Giữ tải cấp 6, thêm một lần mỗi hiệp nếu còn sức.",
    "Giữ tải cấp 6, đạt mốc trên trước khi tăng tải.",
    "Khi đạt cấp 8, tăng thêm một bước nhỏ. " + cue,
    "Giữ tải cấp 9, thêm một lần mỗi hiệp. Đạt mốc thì duy trì.",
  ][level - 1];
}
export function scheduled(p: ParkState, d: number) {
  const history = p.history;
  const last = history.find((x) => x.day === d);
  return init(d, history).map((e, i) => {
    const s = plans[d][i];
    const substitute: Record<string, string> = {
      NG02: "NG01",
      NG03: "NG02",
      XO02: "XO01",
      VT02: "VT01",
      TS01: "TS03",
      DT03: "DT01",
      MS02: "MS01",
      MS08: "MS01",
      BC02: "BC01",
      BU02: "BU01",
      BU03: "BU01",
    };
    const alt = substitute[e.id];
    const id =
      !last && (p.initial ?? 3) < 3 && s.ids.includes(alt) ? alt : e.id;
    const old = last?.entries[i];
    return {
      ...fresh(s, id, shared(p, id), d),
      note: e.note,
      kg: old?.id === id ? old.kg : undefined,
      pack: old?.id === id ? old.pack : undefined,
      band: old?.id === id ? old.band : undefined,
    };
  });
}
export function shared(p: ParkState, id: string) {
  const old = days
    .map((_, d) => p.levels?.[d + ":" + id])
    .filter((x): x is number => !!x);
  return (
    p.levels?.[id] ??
    (old.length
      ? Math.min(...old)
      : (p.history.flatMap((x) => x.entries).find((x) => x.id === id)?.level ??
        p.initial ??
        3))
  );
}
export function current(p: ParkState, d: number) {
  return (p.drafts[d] ?? scheduled(p, d)).map((entry, i) => {
    const s = plans[d][i];
    // An unstarted retired slot switches to the new option. Already entered
    // sets stay in their original exercise until the user saves the session.
    const e = !entry.sets.some(Boolean) && !s.ids.includes(entry.id)
      ? fresh(s, s.ids[0], shared(p, s.ids[0]), d)
      : entry;
    const started = e.sets.some(Boolean);
    const level = started ? e.level : shared(p, e.id);
    const maintain = started ? !!e.maintain : !!p.maintain;
    const n = started
      ? Math.max(2, e.sets.length)
      : maintain
        ? 2
        : target(plans[d][i], e.id, level, d).count;
    return {
      ...e,
      level,
      maintain,
      ok: e.ok && level === e.level,
      sets: Array.from({ length: n }, (_, k) => e.sets[k] ?? ""),
    };
  });
}
export function bandFor(e: Entry) {
  if (!/Band/i.test(moves[e.id].en)) return e.band || "";
  return (
    e.band ||
    (["LU03", "XO07"].includes(e.id) ||
    (e.id === "XO01" && e.level <= 2)
      ? "Nặng"
      : "Trung bình")
  );
}
export function loadText(e: Entry, saved = false) {
  const band = saved ? e.band : bandFor(e);
  return [
    Number(e.kg) ? "Tạ " + e.kg + " kg/tay" : "",
    Number(e.pack) ? "Ba lô " + e.pack + " kg" : "",
    band ? "Dây " + band.toLowerCase() : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
