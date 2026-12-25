import ParkSkills from "./ParkSkills";
import {reserve, logs,summary,display} from "./Rir";
import { reminder } from "./DataTools";
import {
  Wheel,
  Rest,
  Goals,
  Rain,
  Insights,
  Elapsed,
  enable,
  bell,
  useScreen,
  type Plus,
} from "./Studio";
import { Gear, Stats } from "./ParkStats";
import { Technique, Levels } from "./Technique";
import { useState, useEffect, useLayoutEffect, useRef, type ReactNode, type Dispatch, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import {
  completed,
  clockSeconds,
  days,
  titles,
  moves,
  availableMove,
  plans,
  scheduled,
  difficulty,
  empty,
  ready,
  fresh,
  current,
  shared,
  bandFor,
  loadText,
  target,
  clean,
  imageLink,
  type ParkState,
  type Entry,
} from "../core/park";
const groups = [...new Set(Object.values(moves).map((x) => x.group))];
function Link({ id }: { id: string }) {
  const m = moves[id];
  return (
    <a
      className="pImages"
      href={imageLink(m.en + (id === "NG04" ? " incline bench" : /Band/i.test(m.en) && !["VS03", "XO01"].includes(id) && availableMove(id) ? " anchored to bar" : ""))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={"Xem động tác " + m.vi + " trên Google Hình ảnh"}
    >
      Google Hình ảnh ↗
    </a>
  );
}
// The timer dock is a sibling of the scrolling page, not a floating overlay.
function TimerDock({ children }: { children: ReactNode }) {
  const [dock, setDock] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => { setDock(document.getElementById("park-timer-dock")); }, []);
  return dock ? createPortal(children, dock) : null;
}
function Hold({
  entry,
  quiet,
  goal,
  record,
  clearRest,
  holdId,
  owner,
  setOwner,
}: {
  entry: Entry;
  quiet?: boolean;
  goal: number;
  record: (i: number, n: number) => void;
  clearRest: () => void;
  holdId: string;
  owner: string | null;
  setOwner: Dispatch<SetStateAction<string | null>>;
}) {
  const [start, run] = useState<number | null>(null),
    [bank, keep] = useState(0),
    [now, tick] = useState(Date.now);
  const [index, choose] = useState(() =>
    Math.max(
      0,
      entry.sets.findIndex((n) => !Number(n)),
    ),
  );
  const busy = owner !== null && owner !== holdId;
  const notified = useRef(false);
  useEffect(() => () => setOwner(prev => prev === holdId ? null : prev), [holdId, setOwner]);
  useEffect(() => {
    if (start === null) return;
    const refresh = () => tick(Date.now());
    const timer = setInterval(refresh, 150);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [start]);
  const seconds = clockSeconds(bank + (start === null ? 0 : now - start));
  useEffect(() => {
    if (start !== null && seconds >= goal && !notified.current) {
      notified.current = true;
      if (!quiet) bell();
    }
  }, [seconds, start, goal, quiet]);
  function reset() {
    run(null);
    keep(0);
    notified.current = false;
    setOwner(prev => prev === holdId ? null : prev);
  }
  function toggle() {
    const t = Date.now();
    if (start === null) {
      if (busy) return;
      setOwner(holdId);
      enable();
      clearRest();
      tick(t);
      run(t);
    } else {
      keep(bank + t - start);
      tick(t);
      run(null);
    }
  }
  function commit() {
    const result = clockSeconds(
      bank + (start === null ? 0 : Date.now() - start),
    );
    if (!result) return;
    if (Number(entry.sets[index]) && !confirm("Thay kết quả hiệp này?")) return;
    record(index, result);
    reset();
    const next = entry.sets.findIndex((n, k) => k !== index && !Number(n));
    if (next >= 0) choose(next);
  }
  const clock = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  const holding = start !== null || bank > 0;
  return (
    <div className="pHold">
      <div className="pFlex">
        <select
          aria-label="Chọn hiệp bấm giờ"
          disabled={start !== null || bank > 0}
          value={index}
          onChange={(v) => choose(+v.target.value)}
        >
          {entry.sets.map((_, i) => (
            <option key={i} value={i}>
              Hiệp {i + 1}
            </option>
          ))}
        </select>
        <strong role="timer">
          {clock}
        </strong>
      </div>
      <progress max={goal} value={Math.min(seconds, goal)} />
      <small>
        {seconds >= goal ? "Đã đạt mốc" : "Mục tiêu"} {goal} giây
      </small>
      <div className="pFlex">
        <button disabled={busy} onClick={toggle}>
          {start !== null ? "Tạm dừng" : bank ? "Tiếp tục" : "Bắt đầu"}
        </button>
        <button disabled={!seconds} onClick={commit}>
          Ghi hiệp
        </button>
        <button onClick={reset}>Đặt lại</button>
      </div>
      {busy && <small>Hoàn thành hoặc đặt lại bài đang bấm giờ trước.</small>}
      {holding && owner === holdId && (
        <TimerDock>
          <section className="hold-dock" aria-label="Đồng hồ giữ tư thế">
            <div className="hold-dock-top">
              <div>
                <small>{moves[entry.id].vi} · Hiệp {index + 1}{start === null ? " · Tạm dừng" : ""}</small>
                <strong role="timer" aria-label="Thời gian giữ tư thế">{clock}</strong>
              </div>
              <small>{seconds >= goal ? "Đã đạt mốc" : "Mục tiêu"} {goal}s</small>
            </div>
            <progress max={goal} value={Math.min(seconds, goal)} />
            <div className="hold-dock-actions">
              <button onClick={toggle}>{start !== null ? "Tạm dừng" : "Tiếp tục"}</button>
              <button onClick={reset}>Đặt lại</button>
              <button className="confirm-hold" disabled={!seconds} onClick={commit}>Ghi hiệp</button>
            </div>
          </section>
        </TimerDock>
      )}
    </div>
  );
}
export default function Calisthenic({
  value,
  save,
}: {
  value?: ParkState;
  save: (p: ParkState) => void;
}) {
  const p: Plus = value ?? empty(),
    d = p.day,
    h = p.history,
    rows = current(p, d),
    slots = plans[d];
  const [page, show] = useState(p.rainDraft?.end ? 3 : 0),
    [query, search] = useState(""),
    [group, filter] = useState("");
  const [startLevel, chooseStart] = useState(
    p.initial ?? (p.history.length || Object.keys(p.drafts).length ? 3 : 1),
  );
  const [intro, toggleIntro] = useState(!p.guided);
  const patch = (a: Partial<Plus>) => save({ ...p, ...a });
  const [pick, wheel] = useState<[number, number] | null>(null);
  const [fatigue, rate] = useState(0);
  const [holdOwner, setHoldOwner] = useState<string | null>(null);
  const focus = p.focus;
  const active = focus !== undefined;
  useScreen(page === 0 && (active || !!holdOwner || !!p.until));
  useEffect(() => {
    if (p.mode === "light" && p.untilLight && p.untilLight <= Date.now())
      patch({
        mode: (p as Plus & { prior?: string }).prior ?? "grow",
        maintain: (p as Plus & { prior?: string }).prior === "keep",
        untilLight: undefined,
      });
  }, [p.untilLight, p.day, page]);
  function jump(i: number) {
    patch({ focus: i, began: p.began ?? Date.now() });
    document.getElementById("app-content")?.scrollTo(0, 0);
  }
  function edit(i: number, e: Entry, record = false) {
    const next = rows.map((r, j) => (i === j ? e : r));
    const delta: Partial<Plus> = { drafts: { ...p.drafts, [d]: next } };
    // A load, band, RIR or correction is not a new set and must not start rest.
    if (record && e.sets.some((n, k) => Number(n) > 0 && !Number(rows[i].sets[k]))) {
      enable();
      const j = next.findIndex((r, k) => k > i && !completed(r));
      const dest = j < 0 ? next.findIndex((r) => !completed(r)) : j;
      if (active && completed(e) && dest >= 0) {
        delta.focus = dest;
        document.getElementById("app-content")?.scrollTo(0, 0);
      }
      delta.until =
        dest < 0
          ? undefined
          : Date.now() + target(slots[i], e.id, e.level, d).rest * 1000;
    }
    patch(delta);
  }
  const total = rows.flatMap((x) => x.sets),
    done = total.filter((x) => Number(x) > 0).length;
  const count = rows.filter(completed).length;
  const list = Object.entries(moves).filter(
    ([id, m]) =>
      availableMove(id) &&
      (!group || m.group === group) &&
      clean([id, m.vi, m.en, m.group].join(" ")).includes(clean(query)),
  );
  function finish() {
    if (
      done < total.length &&
      !confirm("Lưu buổi chưa đủ hiệp? Những hiệp trống sẽ được ghi là bỏ qua.")
    )
      return;
    const date = new Date().toLocaleDateString("vi-VN");
    const history = [
      { date, day: d, entries: rows.map((e) => ({ ...e, band: bandFor(e) })) },
      ...h,
    ];
    patch({
      history,
      focus: undefined,
      began: undefined,
      fatigue: [fatigue, ...(p.fatigue ?? [])],
      drafts: { ...p.drafts, [d]: scheduled({ ...p, history }, d) },
      until: undefined,
    });
    rate(0);
    show(2);
    document.getElementById("app-content")?.scrollTo(0, 0);
  }
  return (
    <main className={"page park " + (p.large ? "big6" : "")}>
      <header>
        <p className="eyebrow">TẬP CÔNG VIÊN</p>
        <h1>Calisthenic</h1>
        <Update />
      </header>
      {!active && (
        <details
          className="coachIntro"
          open={intro}
          onToggle={(ev) => {
            toggleIntro(ev.currentTarget.open);
            if (!ev.currentTarget.open && !p.guided) patch({ guided: true });
          }}
        >
          <summary>Chọn Level phù hợp</summary>
          <p>
            <b>1–2</b> · Mới tập hoặc cần trợ lực.
            <br />
            <b>3–5</b> · Đã quen động tác cơ bản.
            <br />
            <b>6–10</b> · Đã kiểm soát tốt, tăng lực cản hoặc thời gian giữ.
          </p>
          <p>
            Thử một hiệp nhẹ. Nếu chưa đạt mốc dưới hoặc mất tư thế, bấm{" "}
            <b>−</b>. Nếu đạt mốc trên ở mọi hiệp, đạt RIR theo lịch trong hai
            buổi chính, thử <b>+</b>. Với bài giữ, dừng trước khi mất tư thế.
            Không cần mỏi rát mới tập đúng.
          </p>
          <label>
            Cấp khởi điểm cho buổi chưa tập
            <select
              value={startLevel}
              onChange={(ev) => chooseStart(+ev.target.value)}
            >
              {Array.from({ length: 10 }, (_, i) => (
                <option value={i + 1} key={i}>
                  Level {i + 1}
                </option>
              ))}
            </select>
          </label>
          <small>
            Giữ nguyên các buổi đã lưu và bài đã chỉnh. Cấp từng bài được lưu
            chung giữa các ngày cho cùng động tác. Nếu cấp cũ khác nhau, bắt đầu
            ở mức thấp hơn.
          </small>
          <button
            className="startLevel"
            onClick={() => {
              patch({ initial: startLevel, guided: true });
              toggleIntro(false);
            }}
          >
            Áp dụng Level {startLevel}
          </button>
        </details>
      )}
      <div className="pTabs">
        {["Lịch tập", "Thư viện", "Nhật ký", "Cardio"].map((t, i) => (
          <button
            key={i}
            aria-pressed={page === i}
            onClick={() => {
              show(i);
              document.getElementById("app-content")?.scrollTo(0,0);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {page === 0 && (
        <>
          {!active && (
            <>
              <div className="pDays">
                {days.map((t, i) => (
                  <button
                    key={i}
                    aria-pressed={i === d}
                    onClick={() =>
                      patch({ day: i, began: undefined, until: undefined })
                    }
                  >
                    {t}
                  </button>
                ))}
              </div>
              <Gear rows={rows} />
              <button className="skill-entry" onClick={() => { show(4); document.getElementById("app-content")?.scrollTo(0,0); }}>
                <span><b>Kỹ năng Calisthenic</b><small>L-sit · Human Flag · Planche · Front Lever · Handstand · Muscle-up</small></span><b>↗</b>
              </button>
            </>
          )}
          <section className="pHero">
            <div className="pFlex">
              <h2>{titles[d]}</h2>
              <b>
                {done}/{total.length} hiệp
              </b>
            </div>
            {active && <Elapsed p={p} rows={rows} />}
            <progress max={total.length} value={done} />
            <small>
              {p.mode === "light"
                ? "Phục hồi · Còn sức 3–4 lần"
                : p.mode === "recomp"
                  ? "Giữ kỹ thuật · Còn sức 2–3 lần"
                  : p.maintain
                    ? "Duy trì · 2 hiệp mỗi bài, còn sức 2–3 lần"
                    : d === 2
                      ? "Còn sức 2–3 lần · Tối đa 2 hiệp mỗi bài"
                      : "Còn sức 1–2 lần · Tăng cấp riêng từng bài"}
            </small>
          </section>
          {active ? (
            <div className="pFlex">
              <button disabled={!focus} onClick={() => jump(focus! - 1)}>
                ← Trước
              </button>
              <button onClick={() => patch({ focus: undefined })}>
                Tất cả bài
              </button>
              <button
                disabled={focus === rows.length - 1}
                onClick={() => jump(focus! + 1)}
              >
                Sau →
              </button>
            </div>
          ) : (
            <button
              className="go6"
              onClick={() => {
                enable();
                jump(
                  Math.max(
                    0,
                    rows.findIndex((e) => !completed(e)),
                  ),
                );
              }}
            >
              {done ? "Tiếp tục" : "Bắt đầu"} từng bài
            </button>
          )}
          <div className="pStrip">
            <div className="pFlex" aria-live="polite">
              <b>
                Đã xong {count}/{rows.length} bài
              </b>
              <span>
                {count === rows.length
                  ? "Hoàn thành"
                  : "Còn " + (rows.length - count) + " bài"}
              </span>
            </div>
            <div className="pNumbers">
              {rows.map((row, k) => (
                <button
                  key={k}
                  aria-label={"Bài " + (k + 1) + " " + moves[row.id].vi}
                  className={
                    completed(row)
                      ? "finished"
                      : row.sets.some((n) => Number(n) > 0)
                        ? "partial"
                        : ""
                  }
                  onClick={() =>
                    active
                      ? jump(k)
                      : document.getElementById("move-" + k)?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        })
                  }
                >
                  {completed(row) ? "✓" : k + 1}
                </button>
              ))}
            </div>
          </div>
          {!active && (
            <>
              <Goals p={p} patch={patch} /> <Stats p={p} patch={patch} />
              <details className="card">
                <summary>Tổng quan lộ trình Level 1–10</summary>
                <p>Level từng bài tăng riêng. Đây là số hiệp theo lịch nếu tất cả bài cùng cấp; không cần cố đạt đủ tổng số khi mệt.</p>
                <div className="skill-audit">
                  <table><thead><tr><th>Level</th><th>Thứ 3</th><th>Thứ 5</th><th>Thứ 7</th><th>Tuần</th></tr></thead>
                  <tbody>{Array.from({length:10},(_,i)=>i+1).map(l=>{
                    const counts=plans.map((day,d)=>day.reduce((n,s)=>n+target(s,s.ids[0],l,d).count,0));
                    return <tr key={l}><td>Level {l}</td>{counts.map((n,i)=><td key={i}>{n}</td>)}<td><b>{counts.reduce((a,b)=>a+b,0)}</b></td></tr>;
                  })}</tbody></table>
                </div>
                <p><b>L1–2:</b> nền tảng/trợ lực; <b>L3–5:</b> tăng số lần, kiểm soát tốc độ hoặc một hiệp; <b>L6–8:</b> tăng độ khó vừa sức, quay về mốc dưới rồi tích lũy; <b>L9–10:</b> thêm một nấc độ khó hoặc một hiệp, sau đó duy trì.</p>
                <p><b>Thứ 5:</b> bài nâng hông bước gót (đùi sau) và Hip Thrust (mông) giúp cân bằng hai nhóm cơ, không cần gập hông một chân. Nếu đã lưu biến thể nâng hông một chân, ứng dụng giữ nguyên; bạn có thể chọn bước gót ở bài 5.</p>
                <small>Thứ 7 luôn 2 hiệp/bài, không thêm tải chỉ vì Level cao. Kỹ năng tập 2 hiệp thay một phần bổ trợ, không tự cộng vào tổng hiệp. Nếu mệt kéo dài, giảm khối lượng, ưu tiên hồi phục.</small>
              </details>
              <details className="card">
                <summary>Ghi hiệp và lên cấp</summary>
                <p>
                  Nhập số lần thực hiện đúng hoặc số giây giữ. Bài một bên ghi
                  kết quả bên yếu hơn. Với cùng mức tải, đạt mốc trên ở mọi hiệp
                  và đánh dấu kỹ thuật trong hai buổi chính liên tiếp khác ngày
                  để nhận gợi ý tăng cấp. Thứ 7 dùng chung cấp nhưng không tính
                  vào hai buổi xét tăng.
                </p>
                <p>
                  Khi giữ nguyên bài ở cấp mới, tăng nhẹ lực cản, giảm trợ lực
                  hoặc giữ lâu hơn ở điểm khó. Ghi thay đổi vào ô tải. Chọn dây
                  vừa sức; neo vào xà cố định hoặc giữ ngang ngực/lưng, không
                  đạp dây dưới đất. Dừng bài gây đau.
                </p>
                <p>
                  Thứ 2, 4, 6 tập Vovinam. Chủ nhật nghỉ. Lịch này lưu riêng với
                  giáo án tự động.
                </p>
              </details>
            </>
          )}{" "}
          {rows.map((e, i) => {
            if (active && focus !== i) return null;
            const s = slots[i],
              m = moves[e.id],
              retired = !availableMove(e.id),
              a = target(s, e.id, e.level, d),
              previous = h.find((x) => x.day === d && x.entries[i]?.id === e.id)
                ?.entries[i];
            const can = ready(h, d, i, e) && !e.sets.some(Boolean);
            const selected = shared(p, e.id);
            const pending = selected !== e.level;
            function changeLevel(n: number) {
              if (n >= 1 && n <= 10)
                patch({ levels: { ...p.levels, [e.id]: n } });
            }
            function replace(next: Entry) {
              if (
                e.sets.some(Boolean) &&
                !confirm(
                  "Đổi bài hoặc cấp sẽ xóa các hiệp đang nhập của bài này. Tiếp tục?",
                )
              )
                return;
              patch({
                levels: { ...p.levels, [next.id]: next.level },
                drafts: {
                  ...p.drafts,
                  [d]: rows.map((row, k) => (k === i ? next : row)),
                },
              });
            }
            return (
              <section
                id={"move-" + i}
                className="card pMove"
                key={d + "-" + i}
              >
                <div className="pFlex">
                  <span className="pill">
                    Bài {i + 1} · {m.group}
                  </span>
                  <div className="coachLevel">
                    <button
                      aria-label={"Giảm cấp " + m.vi}
                      disabled={selected <= 1}
                      onClick={() => changeLevel(selected - 1)}
                    >
                      −
                    </button>
                    <select
                      className="pLevel"
                      aria-label={"Cấp " + m.vi}
                      value={selected}
                      onChange={(v) => changeLevel(+v.target.value)}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((l) => (
                        <option key={l} value={l}>
                          Level {l}
                        </option>
                      ))}
                    </select>
                    <button
                      aria-label={"Tăng cấp " + m.vi}
                      disabled={selected >= 10}
                      onClick={() => changeLevel(selected + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                {pending && (
                  <p role="status">
                    Đang tập Level {e.level} · Buổi sau Level {selected}.{" "}
                    <button onClick={() => changeLevel(e.level)}>
                      Hoàn tác
                    </button>
                  </p>
                )}
                <h3>{m.vi}</h3>
                <div className="pFlex">
                  <small>{m.en}</small>
                  <Link id={e.id} />
                </div>
                {retired && <p role="status" className="coachWarn">Bài cũ đã được bỏ khỏi lịch mới. Các hiệp đã nhập vẫn giữ nguyên để lưu nhật ký. Không tập tiếp bài này; hãy lưu buổi hoặc đổi sang bài mới.</p>}
                {s.ids.length > 1 && (
                  <select
                    aria-label={"Biến thể " + m.vi}
                    value={e.id}
                    onChange={(v) => {
                      const id=v.target.value;
                      if (["NG12","NG13"].includes(id) && !confirm(
                        "Biến thể nâng cao: chỉ thử khi hít đất thường 2 × 12 đúng tư thế, còn sức, vai và cổ tay không đau. Bắt đầu với tay kê cao/trợ lực. Bạn đã đủ nền tảng?"
                      )) return;
                      replace(fresh(s, id, shared(p,id), d));
                    }}
                  >
                    {retired && <option value={e.id} disabled>{m.vi} (đã ngừng)</option>}
                    {s.ids.map((id) => (
                      <option value={id} key={id}>
                        {moves[id].vi}
                      </option>
                    ))}
                  </select>
                )}
                {pick?.[0] === i && (
                  <Wheel
                    label={"Hiệp " + (pick[1] + 1)}
                    unit={a.unit}
                    value={
                      Number(e.sets[pick[1]]) ||
                      Number(previous?.sets[pick[1]]) ||
                      a.lo
                    }
                    close={() => wheel(null)}
                    min={logs(e)[pick[1]]?.min??reserve(p.mode,d,!!p.maintain)}
                    hi={a.hi}
                    initial={logs(e)[pick[1]]?.value}
                    save={(v,r) => {
                      const j = pick[1];
                      wheel(null);
                      edit(
                        i,
                        {
                          ...e,
                          ...{rir:e.sets.map((_,k)=>k!==j?logs(e)[k]??null:!v||r==null?null:{value:r,min:logs(e)[k]?.min??reserve(p.mode,d,!!p.maintain),mode:logs(e)[k]?.mode??p.mode??"grow"})},
                          ok: false,
                          sets: e.sets.map((x, k) => (j === k ? v : x)),
                        },
                        !!v && !e.sets[j],
                      );
                    }}
                  />
                )}
                <Technique key={e.id} id={e.id} />
                {previous && !p.maintain && (
                  <p className="coachNow">
                    {can
                      ? "Hai buổi đạt mốc trên cùng tải và đúng kỹ thuật. Bạn có thể thử cấp mới."
                      : previous.sets.some((x) => +x > 0 && +x < a.lo)
                        ? "Nếu vẫn hụt mốc sau khi nghỉ đủ, bạn có thể giảm tải hoặc giảm một cấp."
                        : "Giữ tải, tăng từng lần hoặc vài giây trong khoảng mục tiêu."}
                  </p>
                )}
                {can && !p.maintain && (
                  <small>
                    Cấp tiếp · {target(s, e.id, e.level + 1, d).count} hiệp ·{" "}
                    {difficulty(e.id, e.level + 1, s, d)}
                  </small>
                )}
                <small className="coachNow">
                  <b>L{e.level}</b> ·{" "}
                  {p.mode === "light"
                    ? "Giảm tải, còn sức 3–4 lần."
                    : e.maintain
                      ? "Giữ mức tải kiểm soát tốt, còn sức 2–3 lần."
                      : difficulty(e.id, e.level, s, d)}
                </small>
                <Levels id={e.id} d={d} i={i} level={e.level} />
                {can && !pending && !p.maintain && (
                  <button
                    className="pUp"
                    onClick={() => changeLevel(e.level + 1)}
                  >
                    Thử Level {e.level + 1} · {m.vi} ↗
                  </button>
                )}
                <div className="pFlex pGoal">
                  <b>
                    {e.sets.length} × {a.lo}–{a.hi} {a.unit}
                  </b>
                  <button
                    disabled={!!holdOwner}
                    onClick={() => {
                      enable();
                      patch({ until: Date.now() + a.rest * 1000 });
                    }}
                  >
                    Nghỉ {a.rest}s ▶
                  </button>
                </div>
                {previous && (
                  <small>
                    Lần trước · {previous.sets.map((n) => n || "–").join(" / ")}{summary(previous)}{" "}
                    {a.unit} · L{previous.level} {loadText(previous, true)}{" "}
                    {previous.note}
                  </small>
                )}
                {a.unit === "giây" && (
                  <Hold
                    key={d + "-" + i + "-" + e.id + "-" + e.level}
                    entry={e}
                    holdId={d + "-" + i + "-" + e.id + "-" + e.level}
                    owner={holdOwner}
                    setOwner={setHoldOwner}
                    quiet={p.quiet}
                    goal={a.hi}
                    clearRest={() => patch({ until: undefined })}
                    record={(j, n) =>
                      edit(
                        i,
                        {
                          ...e,
                          sets: e.sets.map((x, k) => (j === k ? String(n) : x)),
                        },
                        !Number(e.sets[j]),
                      )
                    }
                  />
                )}
                <div className="pSets">
                  {e.sets.map((n, j) => (
                    <label key={j}>
                      Hiệp {j + 1}
                      <button
                        aria-label={m.vi + " hiệp " + (j + 1)}
                        disabled={retired}
                        onClick={() => wheel([i, j])}
                      >
                        {n || "–"}
                      </button>
                      {n && a.unit!=="giây" && <small>{logs(e)[j]?"RIR "+display(logs(e)[j]!.value):"Chưa ghi RIR"}</small>}
                    </label>
                  ))}
                </div>
                <details open={!!bandFor(e)} className="coachRoad">
                  <summary>
                    Tải & dây · {loadText(e) || "Trọng lượng cơ thể"}
                  </summary>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                    }}
                  >
                    {(["kg", "pack"] as const).map((k) => (
                      <label key={k}>
                        {k === "kg" ? "Tạ kg/tay" : "Ba lô kg"}
                        <input
                          inputMode="decimal"
                          placeholder="0"
                          value={e[k] ?? ""}
                          onChange={(v) => {
                            const n = v.target.value.replace(",", ".");
                            if (/^\d{0,3}(\.\d{0,2})?$/.test(n))
                              edit(i, { ...e, [k]: n });
                          }}
                        />
                      </label>
                    ))}
                  </div>
                  <label>
                    Dây kháng lực
                    <select
                      aria-label="Dây kháng lực"
                      value={bandFor(e)}
                      onChange={(v) => edit(i, { ...e, band: v.target.value })}
                    >
                      {!/Band/i.test(m.en) && (
                        <option value="">Không dùng</option>
                      )}
                      <option>Trung bình</option>
                      <option>Nặng</option>
                    </select>
                  </label>
                  <small>
                    Chỉnh tải hoặc dây không bắt đầu nghỉ; giờ nghỉ chỉ chạy khi ghi xong hiệp mới hoặc bấm nút Nghỉ.{" "}
                    {e.id === "XO01"
                      ? "Dây nặng trợ lực nhiều hơn. Giảm trợ lực từ từ."
                      : "Chọn mức vừa sức. Chỉ tăng một yếu tố khi đạt mốc và giữ đúng tư thế."}
                  </small>
                </details>
                <input
                  aria-label="Tải hoặc trợ lực"
                  placeholder="Ghi chú kỹ thuật hoặc mức tải"
                  value={e.note}
                  onChange={(v) => edit(i, { ...e, note: v.target.value })}
                />
                <label className="pCheck">
                  <input
                    type="checkbox"
                    checked={e.ok}
                    onChange={(v) => edit(i, { ...e, ok: v.target.checked })}
                  />
                  {a.unit === "giây"
                    ? "Giữ đúng tư thế và vẫn thở đều"
                    : "Đúng kỹ thuật, còn sức " +
                      (p.mode === "light"
                        ? "3–4"
                        : d === 2 || e.maintain || p.mode === "recomp"
                          ? "2–3"
                          : "1–2") +
                      " lần"}
                </label>
              </section>
            );
          })}
          {active && (
            <details className="card">
              <summary>
                Xác nhận kỹ thuật · {rows.filter((e) => e.ok).length}/
                {rows.length}
              </summary>
              {rows.map((e, i) => (
                <label key={i} className="pCheck">
                  <input
                    type="checkbox"
                    disabled={!completed(e)}
                    checked={e.ok}
                    onChange={(v) => edit(i, { ...e, ok: v.target.checked })}
                  />
                  {moves[e.id].vi} · Đúng kỹ thuật, còn sức
                </label>
              ))}
            </details>
          )}
          {done > 0 && (
            <label>
              Mức mệt cuối buổi
              <select value={fatigue} onChange={(e) => rate(+e.target.value)}>
                {[
                  "Bỏ qua",
                  "1 · Rất nhẹ",
                  "2 · Nhẹ",
                  "3 · Vừa",
                  "4 · Mệt",
                  "5 · Rất mệt",
                ].map((x, k) => (
                  <option key={k} value={k}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button disabled={!done} className="pSave" onClick={finish}>
            Lưu buổi tập · {done}/{total.length} hiệp
          </button>
        </>
      )}
      {page === 1 && (
        <>
          <input
            type="search"
            placeholder="Tên tiếng Việt, tiếng Anh hoặc mã bài"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <select value={group} onChange={(e) => filter(e.target.value)}>
            <option value="">Tất cả nhóm cơ</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <p>{list.length} bài tập</p>
          {list.map(([id, m]) => (
            <section key={id} className="card">
              <div className="pFlex">
                <small>
                  {id} · {m.group}
                </small>
                <Link id={id} />
              </div>
              <h3>{m.vi}</h3>
              <small>{m.en}</small>
              <Technique id={id} />
            </section>
          ))}
        </>
      )}
      {page === 4 && <ParkSkills value={p.skills} save={skills=>patch({skills})} day={d} quiet={p.quiet}
        recovery={p.mode==="light"}
        changeDay={day=>patch({day,focus:undefined,began:undefined,until:undefined})}
        back={()=>{show(0);document.getElementById("app-content")?.scrollTo(0,0);}}/>}
      {page === 3 && <Rain p={p} patch={patch} />}
      {page === 2 && (
        <>
          <Insights p={p} />
          {reminder() && h.length > 0 && (
            <p>Bạn nên sao lưu tại Thêm → Cài đặt → Xuất Backup JSON.</p>
          )}
          <Stats p={p} patch={patch} />
          {!h.length && <p className="muted">Buổi tập đã lưu sẽ hiện ở đây.</p>}
          {h.map((x, index) => (
            <details key={index} open={index === 0} className="card">
              <summary>
                {x.date} · {titles[x.day]} ·{" "}
                {x.entries.filter(completed).length}/{x.entries.length} bài
              </summary>
              {x.entries.map((e, j) => (
                <div key={j} className="pLog">
                  <Technique id={e.id} />
                  <b>
                    {moves[e.id].vi} · L{e.level}
                  </b>
                  <small>{moves[e.id].en}</small>
                  {e.sets.map((n) => n || "–").join(" / ")}{summary(e)}{" "}
                  {target(plans[x.day][j], e.id, e.level, x.day).unit}{" "}
                  {loadText(e, true)} {e.note} {e.ok ? "✓" : ""}
                  <br />
                  <Link id={e.id} />
                </div>
              ))}
            </details>
          ))}
        </>
      )}
      {page === 0 && !!p.until && !holdOwner && <TimerDock><Rest p={p} patch={patch} /></TimerDock>}
    </main>
  );
}

function Update() {
  const [available, set] = useState(false);
  useEffect(() => {
    if (!navigator.serviceWorker) return;
    const f = () => set(true);
    navigator.serviceWorker.addEventListener("controllerchange", f);
    navigator.serviceWorker.ready.then((r) => {
      if (r.waiting) set(true);
      r.update().catch(() => {});
    });
    return () =>
      navigator.serviceWorker.removeEventListener("controllerchange", f);
  }, []);
  return available ? (
    <button onClick={() => location.reload()}>
      Đã cập nhật · Tải lại sau buổi tập
    </button>
  ) : null;
}
