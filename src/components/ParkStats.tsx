import { muscles } from "./Studio";
import { useState } from "react";
import {
  current,
  days,
  moves,
  bandFor,
  type ParkState,
  type Entry,
} from "../core/park";
const fields = ["Vai", "Ngực", "Bắp tay", "Vòng bụng", "Đùi"];
function iso(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function Gear({ rows }: { rows: Entry[] }) {
  const bands = [...new Set(rows.map(bandFor).filter(Boolean))];
  if (!bands.length) return null;
  return (
    <aside
      style={{
        background: "#fff1c9",
        color: "#694200",
        padding: "14px 16px",
        borderRadius: 16,
        border: "1px solid #e5be62",
        marginBlock: 12,
      }}
      aria-live="polite"
    >
      <strong>
        Mang theo {bands.map((b) => "dây " + b.toLowerCase()).join(" và ")}
      </strong>
      {bands.map((b) => (
        <div key={b} style={{ fontSize: 14, marginTop: 5 }}>
          {b} ·{" "}
          {rows
            .filter((e) => bandFor(e) === b)
            .map((e) => moves[e.id].vi)
            .join(", ")}
        </div>
      ))}
    </aside>
  );
}
export function Stats({
  p,
  patch,
}: {
  p: ParkState;
  patch: (a: Partial<ParkState>) => void;
}) {
  const today = new Date(),
    monday = new Date();
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const [offset, shift] = useState(0);
  monday.setDate(monday.getDate() + offset * 7);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const month = iso(today).slice(0, 7);
  const [key, select] = useState(month);
  const data = p.measurements ?? {},
    values = data[key] ?? {};
  const months = Object.keys(data)
    .filter((k) => fields.some((f) => Number(data[k][f]) > 0))
    .sort()
    .reverse();
  const indirect: Record<string, number> = {};
  const goal: Record<string, number> = {},
    actual: Record<string, number> = {};
  function tally(e: Entry, planned: boolean) {
    const [g, ...support] = muscles(e);
    if (!planned)
      for (const k of support)
        indirect[k] = (indirect[k] || 0) + e.sets.filter((x) => +x > 0).length;
    const map = planned ? goal : actual;
    map[g] =
      (map[g] || 0) +
      (planned ? e.sets.length : e.sets.filter((x) => +x > 0).length);
  }
  days.forEach((_, i) => current(p, i).forEach((e) => tally(e, true)));
  for (const x of p.history) {
    const [d, m, y] = x.date.split("/").map(Number);
    const date = iso(new Date(y, m - 1, d));
    if (date >= iso(monday) && date <= iso(sunday))
      x.entries.forEach((e) => tally(e, false));
  }
  return (
    <>
      <details className="card">
        <summary>
          Hiệp theo nhóm cơ · {offset ? "Tuần trước" : "Tuần này"}
        </summary>
        <div className="pFlex">
          <button disabled={offset === -52} onClick={() => shift(offset - 1)}>
            ←
          </button>
          {monday.toLocaleDateString("vi-VN")} –{" "}
          {sunday.toLocaleDateString("vi-VN")}
          <button disabled={!offset} onClick={() => shift(offset + 1)}>
            →
          </button>
        </div>
        <small>
          Hiệp đã lưu / lịch hiện tại · Hiệp hỗ trợ tính gần đúng ½ hiệp. Mốc là
          lịch hiện tại, không cần tập bù.
        </small>
        {Object.keys({ ...goal, ...actual, ...indirect }).map((g) => (
          <div key={g} style={{ marginTop: 10 }}>
            <div className="pFlex">
              <b>{g}</b>
              <span>
                {actual[g] || 0} / {goal[g] || 0}
              </span>
            </div>
            <progress
              style={{ width: "100%", accentColor: "#216853" }}
              max={Math.max(goal[g] || 0, actual[g] || 0, 1)}
              value={actual[g] || 0}
            />
            <small>
              Hỗ trợ {indirect[g] || 0} · Ước tính{" "}
              {(actual[g] || 0) + (indirect[g] || 0) / 2} hiệp quy đổi
            </small>
            {goal[g] > 0 && (actual[g] || 0) < goal[g] && (
              <small>
                {" "}
                · Còn {goal[g] - (actual[g] || 0)} hiệp chính theo lịch
              </small>
            )}
          </div>
        ))}
      </details>
      <details className="card">
        <summary>Số đo hằng tháng · cm</summary>
        <label>
          Tháng đo
          <input
            type="month"
            value={key}
            max={month}
            onChange={(v) => {
              if (v.target.value && v.target.value <= month)
                select(v.target.value);
            }}
          />
        </label>
        <small>
          Tự lưu trên thiết bị. Đo cùng vị trí và thời điểm mỗi tháng.
        </small>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
        >
          {fields.map((f) => {
            const last = months.find((m) => m < key && +data[m][f] > 0);
            const diff =
              last && +values[f] > 0
                ? +(+values[f] - Number(data[last][f])).toFixed(1)
                : null;
            return (
              <label key={f}>
                {f}
                <input
                  inputMode="decimal"
                  placeholder="cm"
                  value={values[f] ?? ""}
                  onChange={(v) => {
                    const n = v.target.value.replace(",", ".");
                    if (/^\d{0,3}(\.\d{0,1})?$/.test(n))
                      patch({
                        measurements: { ...data, [key]: { ...values, [f]: n } },
                      });
                  }}
                />
                {diff !== null && (
                  <small>
                    {diff > 0 ? "+" : ""}
                    {diff} cm so với {last}
                  </small>
                )}
              </label>
            );
          })}
        </div>
        {months.map((k) => (
          <p key={k}>
            <button onClick={() => select(k)}>{k}</button>{" "}
            {fields
              .filter((f) => +data[k][f] > 0)
              .map((f) => f + " " + data[k][f])
              .join(" · ")}
          </p>
        ))}
      </details>
    </>
  );
}
