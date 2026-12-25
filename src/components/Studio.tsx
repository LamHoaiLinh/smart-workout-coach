import {Guide,tip,display,reserve} from "./Rir";
import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import {
  moves,
  plans,
  target,
  completed,
  loadText,
  type ParkState,
  type Entry,
} from "../core/park";
import "./studio.css";
export type Plus = ParkState & {
  rainDraft?: {
    min: number;
    kind: number;
    end: number;
    bank: number;
    paused: boolean;
  };
  prior?: string;
  focus?: number;
  began?: number;
  mode?: string;
  untilLight?: number;
  fatigue?: number[];
  rain?: { date: string; minutes: number; name: string }[];
  quiet?: boolean;
  large?: boolean;
};
export type Patch = (x: Partial<Plus>) => void;
let audio: AudioContext | undefined;
export function enable() {
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
  } catch {}
}
export function bell() {
  try {
    navigator.vibrate?.([450, 180, 450, 180, 450, 180, 450]);
    if (audio && audio.state === "running") {
      // Repeat the existing notification tone four times at the same pitch.
      const start = audio.currentTime;
      for (let i = 0; i < 4; i++) {
        const o = audio.createOscillator(), g = audio.createGain();
        const at = start + i * 0.65;
        g.gain.value = 0.12;
        o.frequency.value = 740;
        o.connect(g).connect(audio.destination);
        o.start(at);
        o.stop(at + 0.45);
        o.onended = () => { o.disconnect(); g.disconnect(); };
      }
    }
  } catch {}
}
export function useScreen(active: boolean) {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined,
      off = false;
    async function get() {
      if (active && !document.hidden && navigator.wakeLock)
        try {
          const l = await navigator.wakeLock.request("screen");
          if (off) void l.release();
          else lock = l;
        } catch {}
    }
    void get();
    document.addEventListener("visibilitychange", get);
    return () => {
      off = true;
      document.removeEventListener("visibilitychange", get);
      void lock?.release();
    };
  }, [active]);
}
export function time(n: number) {
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}
export function Rest({ p, patch }: { p: Plus; patch: Patch }) {
  const [now, set] = useState(Date.now),
    until = p.until!,
    left = Math.max(0, Math.ceil((until - now) / 1000));
  const sounded = useRef<number | null>(null);
  useEffect(() => {
    const refresh = () => set(Date.now());
    const t = setInterval(refresh, 250);
    document.addEventListener("visibilitychange", refresh);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  useEffect(() => {
    if (!left && sounded.current !== until) {
      sounded.current = until;
      if (!p.quiet && Date.now() - until < 3000) bell();
    }
  }, [left, until, p.quiet]);
  return (
    <div className="pTimer rest6">
      <strong role="timer">
        {left ? "Nghỉ " + time(left) : "Hết giờ nghỉ"}
      </strong>
      <div className="pFlex">
        {[-15, 15].map((x) => (
          <button
            key={x}
            disabled={x < 0 && !left}
            onClick={() => {
              enable();
              const t = Date.now();
              patch({ until: Math.max(t, Math.max(t, until) + x * 1000) });
            }}
          >
            {x > 0 ? "+" : ""}
            {x}s
          </button>
        ))}
        <button className="rest-next6" onClick={() => patch({ until: undefined })}>Tập tiếp</button>
      </div>
    </div>
  );
}
export function Wheel({
  value,
  label,
  unit,
  close,
  save, min, hi, initial,
}: {
  value: number;
  label: string;
  unit: string;
  close: () => void;
  min:number; hi:number; initial?:number; save: (v: string,r?:number) => void;
}) {
  const [r,setR]=useState(initial);
  const el = useRef<HTMLDivElement>(null),
    closeButton = useRef<HTMLButtonElement>(null),
    [n, set] = useState(value);
  useLayoutEffect(() => {
    el.current!.scrollTop = (value - 1) * 44;
    // The dialog is portaled outside the scroll frame, so neither the timer
    // dock nor bottom navigation can cover it (including iOS Safari).
    const frame = document.querySelector<HTMLElement>(".app-frame");
    const previousFocus = document.activeElement as HTMLElement | null;
    const wasInert = frame?.inert ?? false;
    if (frame) frame.inert = true;
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      if (frame) frame.inert = wasInert;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);
  function read() {
    return Math.min(
      999,
      Math.max(1, Math.round(el.current!.scrollTop / 44) + 1),
    );
  }
  return createPortal(
    <div className="park shade6" onClick={close} onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="sheet6"
        onClick={(v) => v.stopPropagation()}
      >
        <div className="pFlex">
          <button ref={closeButton} onClick={close}>Hủy</button>
          <b>{label}</b>
          <button onClick={() => save("")}>Xóa</button>
        </div>
        <div className="sheet6-body">
        <div className="drum6">
          <div
            ref={el}
            tabIndex={0}
            role="spinbutton"
            aria-label={unit}
            aria-valuenow={n}
            aria-valuemin={1}
            aria-valuemax={999}
            onScroll={() => set(read())}
            onKeyDown={(v) => {
              if (["ArrowUp", "ArrowDown"].includes(v.key)) {
                v.preventDefault();
                el.current!.scrollTop += v.key === "ArrowUp" ? -44 : 44;
              }
            }}
          >
            {Array.from({ length: 999 }, (_, i) => (
              <div
                key={i}
                onClick={() => {
                  el.current!.scrollTop = i * 44;
                  set(i + 1);
                }}
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>
        {unit!=="giây" && <div style={{marginBlock:10}}>
<b>Còn làm được mấy lần đúng kỹ thuật?</b>
<p>RIR mục tiêu {min}–{min+1}</p>
<div style={{display:"flex",gap:4}}>{[0,1,2,3,4,5].map(x=><button key={x} aria-pressed={x===r} style={{flex:1,padding:6,background:x===r?"#145b48":undefined,color:x===r?"white":undefined}} onClick={()=>setR(x===r?undefined:x)}>{display(x)}</button>)}</div>
<small aria-live="polite">{r==null?"Chưa chắc? Bạn có thể bỏ qua và ghi sau.":tip(r,min,n,hi)}</small></div>}
        </div>
        <footer className="sheet6-footer">
          <button className="go6" onClick={() => { enable(); save(String(read()),r); }}>
            Ghi {n} {unit}
          </button>
        </footer>
      </section>
    </div>,
    document.querySelector(".app") ?? document.body,
  );
}
export function Elapsed({ p, rows }: { p: Plus; rows: Entry[] }) {
  const [now, t] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => t(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const rem = rows.reduce((a, e, i) => {
    const s = plans[p.day][i],
      x = target(s, e.id, e.level, p.day),
      n = e.sets.filter((v) => !+v).length;
    return (
      a +
      n *
        (x.unit === "giây"
          ? x.hi
          : 3 * x.hi * (x.unit.includes("bên") ? 2 : 1)) +
      Math.max(0, n - 1) * x.rest
    );
  }, 0);
  return (
    <small>
      Đã tập {time(Math.max(0, Math.floor((now - (p.began || now)) / 1000)))} ·
      Còn khoảng{" "}
      {Math.ceil((rem + Math.max(0, ((p.until || 0) - now) / 1000)) / 60)} phút
    </small>
  );
}
const drills = [
  ["Đi tại chỗ", "Bước nhẹ, vung tay tự nhiên."],
  ["Bước ngang chạm chân", "Bước sang bên, khép chân rồi đổi hướng."],
  ["Chạm gót trước", "Đưa từng gót ra trước, giữ gối trụ mềm."],
  ["Bước chữ V", "Bước mở về trước rồi lùi khép chân."],
  ["Nâng gối thấp", "Nâng từng gối tới tầm thoải mái."],
  ["Co gót sau", "Co gối đưa gót ra sau luân phiên."],
  ["Đấm gió", "Đấm chậm ngang ngực, không khóa khuỷu."],
  ["Chạm mũi chân sang bên", "Chạm nhẹ chân sang ngang rồi thu về."],
  ["Bước mở tay chân", "Mở từng chân sang bên, đưa tay lên vừa tầm."],
  ["Bước lùi chạm chân", "Lùi từng chân ngắn, thân thẳng."],
  ["Bước đôi ngang", "Hai bước mỗi phía, không bắt chéo chân."],
  ["Chạm gối đối bên", "Nâng gối chạm tay đối diện, giữ lưng thẳng."],
  ["Đi nhanh tại chỗ", "Bước ngắn, tăng nhẹ nhịp tay."],
  ["Nâng gót", "Bám ghế chắc, nhón gót rồi hạ chậm."],
  ["Bước chéo nhẹ ra trước", "Bước chéo ra ngoài rồi trở về, đổi chân."],
  ["Vươn tay ngang", "Bước ngang, vươn tay cùng bên rồi thu về."],
];
export function Rain({ p, patch }: { p: Plus; patch: Patch }) {
  const { min, kind, end, bank, paused } = p.rainDraft ?? {
    min: 15,
    kind: 0,
    end: 0,
    bank: 0,
    paused: false,
  };
  const [now, tick] = useState(Date.now);
  const m = (min: number) =>
    patch({ rainDraft: { min, kind, end, bank, paused } });
  const k = (kind: number) =>
    patch({ rainDraft: { min, kind, end, bank, paused } });
  const names = [
    "Đi bộ nhẹ",
    "Toàn thân",
    "Đấm gió & bước chân",
    "Chân nhẹ & thăng bằng",
  ];
  const acts = [
    [0, 1, 2, 3, 4, 5, 7, 10],
    [8, 11, 4, 6, 15, 3, 12, 5, 14, 9],
    [6, 1, 6, 3, 6, 9, 6, 10],
    [2, 5, 7, 13, 9, 1, 14, 4],
  ][kind];
  const total = min * 60,
    elapsed = end
      ? Math.min(total, Math.max(0, total - Math.ceil((end - now) / 1000)))
      : bank;
  const done = elapsed >= total,
    i = Math.floor(elapsed / 60),
    easy = i === 0 || i === min - 1 || elapsed % 60 >= 45;
  const index = easy ? 0 : acts[(i - 1) % acts.length];
  useScreen(!!end && !done);
  useEffect(() => {
    if (!end || done) return;
    const id = setInterval(() => tick(Date.now()), 300);
    return () => clearInterval(id);
  }, [end, done]);
  useEffect(() => {
    if (
      end &&
      elapsed > 0 &&
      !p.quiet &&
      (done || elapsed % 60 === 45 || elapsed % 60 === 0)
    )
      bell();
  }, [elapsed]);
  function reset() {
    patch({ rainDraft: undefined });
  }
  return (
    <section className="card">
      <h2>Cardio ngày mưa</h2>
      <p>
        Không bật nhảy · Dọn khoảng trống, giữ nhịp còn nói chuyện được. Dừng
        nếu đau hoặc chóng mặt.
      </p>
      <select
        aria-label="Chương trình cardio"
        disabled={!!end || paused}
        value={kind}
        onChange={(e) => k(+e.target.value)}
      >
        {names.map((x, i) => (
          <option key={x} value={i}>
            {x}
          </option>
        ))}
      </select>
      <div className="pFlex">
        {[10, 15, 20, 30].map((x) => (
          <button
            key={x}
            aria-pressed={x === min}
            disabled={!!end || paused}
            onClick={() => m(x)}
          >
            {x}′
          </button>
        ))}
      </div>
      <p>
        Phút đầu và cuối đi nhẹ. Xen kẽ 45 giây vận động và 15 giây đi chậm.
      </p>
      <section className="pHero">
        <small>
          {done
            ? "Hoàn thành"
            : "Còn " + time(total - elapsed) + " · Phút " + (i + 1) + "/" + min}
        </small>
        <h2>{done ? "Bạn đã hoàn thành" : drills[index][0]}</h2>
        {!done && (
          <>
            <strong style={{ fontSize: 38 }}>
              {time(
                (i === 0 || i === min - 1 || easy ? 60 : 45) - (elapsed % 60),
              )}
            </strong>
            <p>{drills[index][1]}</p>
            {i < min - 1 && (
              <small>
                Tiếp theo ·{" "}
                {i === min - 2 || !easy
                  ? "Đi nhẹ"
                  : drills[acts[i % acts.length]][0]}
              </small>
            )}
          </>
        )}
      </section>
      <button
        className="go6"
        onClick={() => {
          enable();
          if (done) {
            patch({
              rainDraft: undefined,
              rain: [
                {
                  name: names[kind],
                  minutes: min,
                  date: new Date().toLocaleDateString("vi-VN"),
                },
                ...(p.rain ?? []),
              ],
            });
          } else if (end) {
            patch({
              rainDraft: { min, kind, end: 0, bank: elapsed, paused: true },
            });
          } else {
            tick(Date.now());
            patch({
              rainDraft: {
                min,
                kind,
                end: Date.now() + (total - bank) * 1000,
                bank,
                paused: false,
              },
            });
          }
        }}
      >
        {done
          ? "Lưu cardio"
          : end
            ? "Tạm dừng"
            : paused
              ? "Tiếp tục"
              : "Bắt đầu cardio"}
      </button>
      {(paused || !!end) && (
        <button onClick={() => confirm("Đặt lại đồng hồ cardio?") && reset()}>
          Đặt lại
        </button>
      )}
      <details>
        <summary>16 động tác tại nhà</summary>
        {drills.map(([a, b]) => (
          <p key={a}>
            <b>{a}</b> · {b}
          </p>
        ))}
      </details>
      {p.rain?.map((x, i) => (
        <p key={i}>
          {x.date} · {x.name} · {x.minutes} phút
        </p>
      ))}
    </section>
  );
}
export function Goals({ p, patch }: { p: Plus; patch: Patch }) {
  const recent = p.history.slice(0, 3),
    low =
      recent.filter(
        (x) => x.entries.filter(completed).length < x.entries.length * 0.8,
      ).length >= 2;
  const tired = (p.fatigue ?? []).slice(0, 3).filter((x) => x >= 4).length >= 2;
  const falling = recent.some((x) => {
    const h = p.history.filter((y) => y.day === x.day).slice(0, 3);
    return (
      h.length === 3 &&
      x.entries.some((e, i) => {
        const a = h.map((y) => y.entries[i]);
        if (
          !a.every(
            (v) =>
              v.id === e.id &&
              v.level === e.level &&
              v.sets.length === e.sets.length &&
              completed(v) &&
              loadText(v) === loadText(e),
          )
        )
          return false;
        const scores = a.map((v) => v.sets.reduce((n, x) => n + Number(x), 0));
        return scores[0] < scores[1] && scores[1] < scores[2];
      })
    );
  });
  const msg = [
    low ? "Hai buổi chưa đủ 80% số bài" : "",
    tired ? "Bạn báo mệt nhiều lần" : "",
    falling ? "Số lần hoặc thời gian giữ giảm qua ba buổi cùng tải" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const mode = p.mode ?? (p.maintain ? "keep" : "grow");
  const [pending,setPending]=useState("")
  const [pct,setPct]=useState(-1)
  const [week,setWeek]=useState<number[]>([])
  function change(v: string) {
    setPending(v)
    setPct(0)
    setWeek([])
  }
  useEffect(()=>{
    if(!pending)return
    if(pct===75 && mode===pending){setPct(100);setPending("");return}
    const frame=requestAnimationFrame(()=>{
      if(week.length<3){
        setWeek([...week,reserve(pending,week.length,pending==="keep")])
        setPct((week.length+1)*25)
      }else if(pct!==75 || mode!==pending)apply(pending)
    })
    return ()=>cancelAnimationFrame(frame)
  },[pending,pct,mode,week])
  function apply(v:string){
    patch({
      prior: v === "light" ? mode : undefined,
      mode: v,
      maintain: v === "keep" || v === "light",
      untilLight: v === "light" ? Date.now() + 7 * 86400000 : undefined,
    });
  }
  return (
    <section className="card">
      <label>
        Mục tiêu của bạn
        <select disabled={!!pending} value={pending||mode} onChange={(e) => change(e.target.value)}>
          <option value="grow">Tăng cơ</option>
          <option value="recomp">Cải thiện thành phần cơ thể</option>
          <option value="keep">Duy trì</option>
          <option value="light">Phục hồi 7 ngày</option>
        </select>
      </label>
      {pct>=0 && <div role="status"><progress value={pct} max={100}/>{pct}% · {pending?"Đang cập nhật lịch trên máy…":"Đã áp dụng cho cả tuần"}</div>}
      <p>{[0,1,2].map(d=>{const m=(pending?week[d]:undefined)??reserve(mode,d,!!p.maintain);return "T"+[3,5,7][d]+" · RIR "+m+"–"+(m+1)}).join("  /  ")}</p>
      <Guide/>
      <small>
        {mode === "light"
          ? "Đến " +
            new Date(p.untilLight!).toLocaleDateString("vi-VN") +
            " · 2 hiệp mỗi bài, giảm tải, còn sức 3–4 lần. Bạn có thể nghỉ hẳn nếu cần."
          : mode === "keep"
            ? "2 hiệp mỗi bài, giữ tải vừa sức."
            : mode === "recomp"
              ? "Giữ lịch sức mạnh, 2–3 lần dự trữ. Theo dõi vòng bụng và sức mạnh mỗi tháng."
              : "Ưu tiên vai giữa, ngực trên và xô. Tăng từng bài khi đạt mục tiêu."}
      </small>
      {msg && mode !== "light" && (
        <p>
          {msg}. Nếu bạn chưa hồi phục, hãy cân nhắc tập nhẹ.{" "}
          <button onClick={() => change("light")}>Giảm tải 7 ngày</button>
        </p>
      )}
      <details>
        <summary>Hiển thị và âm báo</summary>
        {(["large", "quiet"] as const).map((k, i) => (
          <label className="pCheck" key={k}>
            <input
              type="checkbox"
              checked={!!p[k]}
              onChange={(v) => patch({ [k]: v.target.checked })}
            />
            {i ? "Tắt âm và rung" : "Chữ lớn ngoài trời"}
          </label>
        ))}
        <p>
          Giữ màn hình sáng khi tập nếu được hỗ trợ. Để app ở phía trước để nhận
          âm báo. Chế độ tối trong Thêm → Cài đặt.
        </p>
      </details>
    </section>
  );
}
const monthKey = (date: string) => {
  const [, m, y] = date.split("/");
  return y + "-" + String(m).padStart(2, "0");
};
export function Insights({ p }: { p: Plus }) {
  const now = monthKey(new Date().toLocaleDateString("vi-VN"));
  const [month, set] = useState(now),
    [id, choose] = useState("XO02");
  const h = p.history.filter((x) => monthKey(x.date) === month);
  const all = h.flatMap((x) => x.entries),
    total = all.flatMap((x) => x.sets);
  const list = p.history
    .flatMap((x) =>
      x.entries
        .filter((e) => e.id === id && e.sets.some(Boolean))
        .map((e) => ({
          e,
          date: x.date,
          best: Math.max(...e.sets.map(Number)),
        })),
    )
    .reverse()
    .slice(-12);
  const max = Math.max(1, ...list.map((x) => x.best));
  const byId = (key: string) => all.filter((x) => x.id === key && completed(x));
  const improved = [...new Set(all.map((x) => x.id))].filter((key) => {
    const a = byId(key);
    return a.length > 1 && a[0].level > a[a.length - 1].level;
  });
  const prev = Object.keys(p.measurements ?? {})
    .sort()
    .reverse()
    .find((k) => k < month);
  return (
    <>
      <section className="card">
        <h2>Tổng kết tháng</h2>
        <input
          type="month"
          value={month}
          onChange={(v) => set(v.target.value)}
        />
        <p>
          {h.length} buổi đã lưu · {total.filter((x) => +x > 0).length}/
          {total.length} hiệp ·{" "}
          {total.length
            ? Math.round(
                (100 * total.filter((x) => +x > 0).length) / total.length,
              )
            : 0}
          % trong các buổi đã lưu
        </p>
        <p>
          Cardio tại nhà ·{" "}
          {p.rain
            ?.filter((x) => monthKey(x.date) === month)
            .reduce((a, x) => a + x.minutes, 0) ?? 0}{" "}
          phút
        </p>
        {improved.length > 0 && (
          <p>Đã lên cấp · {improved.map((k) => moves[k].vi).join(", ")}</p>
        )}
        {Object.entries(p.measurements?.[month] ?? {}).map(([k, v]) => {
          const old = prev && p.measurements?.[prev][k];
          return +v > 0 && old && +old > 0 ? (
            <p key={k}>
              {k} · {(+v - Number(old)).toFixed(1)} cm so với {prev}
            </p>
          ) : null;
        })}
        {h.length > 0 && (
          <>
            <p>
              Buổi báo mệt nhiều ·{" "}
              {
                p.history.filter(
                  (x, i) =>
                    monthKey(x.date) === month && (p.fatigue?.[i] ?? 0) >= 4,
                ).length
              }
            </p>
            <p>
              {total.filter(Boolean).length < total.length * 0.8
                ? "Tháng tới, ưu tiên hoàn thành lịch vừa sức và xem lại khả năng phục hồi."
                : "Tháng tới, giữ lịch đều và tăng từng bài đủ điều kiện."}
            </p>
            <small>
              Ít hiệp chính trong tháng ·{" "}
              {[...new Set(Object.values(moves).map((m) => m.group))]
                .filter((g) =>
                  plans.flat().some((s) => moves[s.ids[0]].group === g),
                )
                .map((g) => ({
                  g,
                  n: all
                    .filter((e) => moves[e.id].group === g)
                    .flatMap((e) => e.sets)
                    .filter(Boolean).length,
                }))
                .sort((a, b) => a.n - b.n)
                .slice(0, 3)
                .map((x) => x.g + " " + x.n)
                .join(", ")}
            </small>
          </>
        )}
      </section>
      <section className="card">
        <h2>Tiến bộ từng bài</h2>
        <select
          aria-label="Biểu đồ bài tập"
          value={id}
          onChange={(e) => choose(e.target.value)}
        >
          {Object.keys(moves).map((k) => (
            <option key={k} value={k}>
              {moves[k].vi}
            </option>
          ))}
        </select>
        <p>
          Hiệp cao nhất · {["BU08", "BU11"].includes(id) ? "giây" : "lần"} · 12
          lượt gần nhất
        </p>
        {!list.length && <small>Chưa có kết quả cho bài này.</small>}
        {list.map(({ date, e, best }, i) => (
          <div key={i} style={{ marginBottom: 14 }}>
            <div className="pFlex">
              <small>
                {date} · L{e.level}
              </small>
              <b>{best}</b>
            </div>
            <div
              style={{
                background: "#349778",
                width: (best / max) * 100 + "%",
                height: 9,
                borderRadius: 5,
              }}
            />
            <small>
              {e.sets.join(" / ")} · {loadText(e, true) || "Không ghi tải"}
            </small>
          </div>
        ))}
        <small>So sánh khi cùng tải, biến thể và kỹ thuật.</small>
      </section>
    </>
  );
}
export function muscles(e: Entry) {
  if (e.id === "NG11") return ["Tay sau", "Ngực", "Vai trước"];
  if (e.id === "NG13") return ["Vai trước", "Ngực", "Tay sau"];
  const main =
    moves[e.id].group === "Mông và đùi sau"
      ? ["MS01", "MS02", "MS03", "MS09"].includes(e.id)
        ? "Mông"
        : "Đùi sau"
      : moves[e.id].group;
  const help: Record<string, string[]> = {
    NG: ["Vai trước", "Tay sau"],
    XO: ["Tay trước", "Lưng trên và giữa"],
    LU: ["Xô", "Vai sau", "Tay trước"],
    VT: ["Tay sau"],
    DT: ["Mông"],
    TS: ["Ngực", "Vai trước"],
    MS: [main === "Mông" ? "Đùi sau" : "Mông"],
  };
  return [
    main,
    ...(["TS03", "TS05"].includes(e.id) ? [] : (help[e.id.slice(0, 2)] ?? [])),
  ];
}
