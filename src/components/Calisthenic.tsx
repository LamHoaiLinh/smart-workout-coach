import { Gear, Stats } from "./ParkStats";
import { Technique, Levels } from "./Technique";
import { useState, useEffect } from "react";
import {
  completed,
  clockSeconds,
  days,
  titles,
  moves,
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
      href={imageLink(m.en)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={"Xem động tác " + m.vi + " trên Google Hình ảnh"}
    >
      Google Hình ảnh ↗
    </a>
  );
}
function Timer({ until, stop }: { until: number; stop: () => void }) {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  const n = Math.max(0, Math.ceil((until - now) / 1000));
  return (
    <div className="pTimer">
      <b>
        {n
          ? "Nghỉ " + Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0")
          : "Hết giờ nghỉ"}
      </b>
      <button onClick={stop}>{n ? "Bỏ qua" : "Đóng"}</button>
    </div>
  );
}
function Hold({
  entry,
  goal,
  record,
  clearRest,
}: {
  entry: Entry;
  goal: number;
  record: (i: number, n: number) => void;
  clearRest: () => void;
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
  useEffect(() => {
    if (start === null) return;
    const timer = setInterval(() => tick(Date.now()), 150);
    return () => clearInterval(timer);
  }, [start]);
  const seconds = clockSeconds(bank + (start === null ? 0 : now - start));
  function reset() {
    run(null);
    keep(0);
  }
  function toggle() {
    const t = Date.now();
    if (start === null) {
      clearRest();
      tick(t);
      run(t);
    } else {
      keep(bank + t - start);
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
          {String(Math.floor(seconds / 60)).padStart(2, "0")}:
          {String(seconds % 60).padStart(2, "0")}
        </strong>
      </div>
      <progress max={goal} value={Math.min(seconds, goal)} />
      <small>
        {seconds >= goal ? "Đã đạt mốc" : "Mục tiêu"} {goal} giây
      </small>
      <div className="pFlex">
        <button onClick={toggle}>
          {start !== null ? "Tạm dừng" : bank ? "Tiếp tục" : "Bắt đầu"}
        </button>
        <button disabled={!seconds} onClick={commit}>
          Ghi hiệp
        </button>
        <button onClick={reset}>Đặt lại</button>
      </div>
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
  const p = value ?? empty(),
    d = p.day,
    h = p.history,
    rows = current(p, d),
    slots = plans[d];
  const [page, show] = useState(0),
    [query, search] = useState(""),
    [group, filter] = useState("");
  const [startLevel, chooseStart] = useState(
    p.initial ?? (p.history.length || Object.keys(p.drafts).length ? 3 : 1),
  );
  const [intro, toggleIntro] = useState(!p.guided);
  const patch = (a: Partial<ParkState>) => save({ ...p, ...a });
  const edit = (i: number, e: Entry) =>
    patch({
      drafts: { ...p.drafts, [d]: rows.map((r, j) => (i === j ? e : r)) },
    });
  const total = rows.flatMap((x) => x.sets),
    done = total.filter((x) => Number(x) > 0).length;
  const count = rows.filter(completed).length;
  const list = Object.entries(moves).filter(
    ([id, m]) =>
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
      drafts: { ...p.drafts, [d]: scheduled({ ...p, history }, d) },
      until: undefined,
    });
    show(2);
    window.scrollTo(0, 0);
  }
  return (
    <main className="page park">
      <header>
        <p className="eyebrow">TẬP CÔNG VIÊN</p>
        <h1>Calisthenic</h1>
      </header>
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
          Thử một hiệp nhẹ. Nếu chưa đạt mốc dưới hoặc mất tư thế, bấm <b>−</b>.
          Nếu đạt mốc trên ở mọi hiệp, còn sức 1–2 lần trong hai buổi chính, thử{" "}
          <b>+</b>. Với bài giữ, dừng trước khi mất tư thế. Không cần mỏi rát
          mới tập đúng.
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
          chung giữa các ngày cho cùng động tác. Nếu cấp cũ khác nhau, bắt đầu ở
          mức thấp hơn.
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
      <div className="pTabs">
        {["Lịch tập", "Thư viện", "Nhật ký"].map((t, i) => (
          <button key={i} aria-pressed={page === i} onClick={() => show(i)}>
            {t}
          </button>
        ))}
      </div>
      {page === 0 && (
        <>
          <div className="pDays">
            {days.map((t, i) => (
              <button
                key={i}
                aria-pressed={i === d}
                onClick={() => patch({ day: i })}
              >
                {t}
              </button>
            ))}
          </div>
          <Gear rows={rows} />
          <section className="pHero">
            <div className="pFlex">
              <h2>{titles[d]}</h2>
              <b>
                {done}/{total.length} hiệp
              </b>
            </div>
            <progress max={total.length} value={done} />
            <small>
              {p.maintain
                ? "Duy trì · 2 hiệp mỗi bài, còn sức 2–3 lần"
                : d === 2
                  ? "Còn sức 2–3 lần · Giữ tối đa 2 hiệp kéo xà"
                  : "Còn sức 1–2 lần · Tăng cấp riêng từng bài"}
            </small>
          </section>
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
                    document
                      .getElementById("move-" + k)
                      ?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                >
                  {completed(row) ? "✓" : k + 1}
                </button>
              ))}
            </div>
          </div>
          <section className="card">
            <div className="pFlex">
              <b>Mục tiêu</b>
              <select
                style={{ width: "auto" }}
                aria-label="Mục tiêu"
                value={p.maintain ? "keep" : "grow"}
                onChange={(v) => patch({ maintain: v.target.value === "keep" })}
              >
                <option value="grow">Tăng cơ</option>
                <option value="keep">Duy trì</option>
              </select>
            </div>
            <small>
              {p.maintain
                ? "Giữ tải phù hợp, tắt gợi ý tăng cấp. Bài đã ghi hiệp giữ lịch cũ."
                : "Ưu tiên ngực trên, vai giữa và xô. Thứ 7 giữ sức cho cả buổi."}
            </small>
          </section>
          <Stats p={p} patch={patch} />
          <details className="card">
            <summary>Ghi hiệp và lên cấp</summary>
            <p>
              Nhập số lần thực hiện đúng hoặc số giây giữ. Bài một bên ghi kết
              quả bên yếu hơn. Với cùng mức tải, đạt mốc trên ở mọi hiệp và đánh
              dấu kỹ thuật trong hai buổi chính liên tiếp khác ngày để nhận gợi
              ý tăng cấp. Thứ 7 dùng chung cấp nhưng không tính vào hai buổi xét
              tăng.
            </p>
            <p>
              Khi giữ nguyên bài ở cấp mới, tăng nhẹ lực cản, giảm trợ lực hoặc
              giữ lâu hơn ở điểm khó. Ghi thay đổi vào ô tải. Chọn dây vừa sức.
              Dừng nếu đau nhói.
            </p>
            <p>
              Thứ 2, 4, 6 tập Vovinam. Chủ nhật nghỉ. Lịch này lưu riêng với
              giáo án tự động.
            </p>
          </details>
          {rows.map((e, i) => {
            const s = slots[i],
              m = moves[e.id],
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
                {s.ids.length > 1 && (
                  <select
                    aria-label={"Biến thể " + m.vi}
                    value={e.id}
                    onChange={(v) =>
                      replace(
                        fresh(s, v.target.value, shared(p, v.target.value), d),
                      )
                    }
                  >
                    {s.ids.map((id) => (
                      <option value={id} key={id}>
                        {moves[id].vi}
                      </option>
                    ))}
                  </select>
                )}
                <Technique key={e.id} id={e.id} />
                <small className="coachNow">
                  <b>L{e.level}</b> ·{" "}
                  {e.maintain
                    ? "Giữ mức tải kiểm soát tốt, còn sức 2–3 lần."
                    : difficulty(e.id, e.level)}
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
                    onClick={() => patch({ until: Date.now() + a.rest * 1000 })}
                  >
                    Nghỉ {a.rest}s ▶
                  </button>
                </div>
                {previous && (
                  <small>
                    Lần trước · {previous.sets.map((n) => n || "–").join(" / ")}{" "}
                    {a.unit} · L{previous.level} {loadText(previous,true)}{" "}
                    {previous.note}
                  </small>
                )}
                {a.unit === "giây" && (
                  <Hold
                    key={d + "-" + i + "-" + e.id + "-" + e.level}
                    entry={e}
                    goal={a.hi}
                    clearRest={() => patch({ until: undefined })}
                    record={(j, n) =>
                      edit(i, {
                        ...e,
                        sets: e.sets.map((x, k) => (j === k ? String(n) : x)),
                      })
                    }
                  />
                )}
                <div className="pSets">
                  {e.sets.map((n, j) => (
                    <label key={j}>
                      Hiệp {j + 1}
                      <input
                        inputMode="numeric"
                        placeholder="–"
                        value={n}
                        onChange={(v) => {
                          const x = v.target.value;
                          if (/^\d{0,3}$/.test(x))
                            edit(i, {
                              ...e,
                              sets: e.sets.map((t, k) => (j === k ? x : t)),
                            });
                        }}
                      />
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
                      aria-label="Dây kháng lực" value={bandFor(e)}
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
                      (d === 2 || e.maintain ? "2–3" : "1–2") +
                      " lần"}
                </label>
              </section>
            );
          })}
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
      {page === 2 && (
        <>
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
                  {e.sets.map((n) => n || "–").join(" / ")}{" "}
                  {target(plans[x.day][j], e.id, e.level, x.day).unit}{" "}
                  {loadText(e,true)} {e.note} {e.ok ? "✓" : ""}
                  <br />
                  <Link id={e.id} />
                </div>
              ))}
            </details>
          ))}
        </>
      )}
      {!!p.until && (
        <Timer until={p.until} stop={() => patch({ until: undefined })} />
      )}
    </main>
  );
}
