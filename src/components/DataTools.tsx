import { useState } from "react";
import { moves, plans, loadText, type Entry } from "../core/park";
import type { AppState } from "../types";
import type { Plus } from "./Studio";
import { parseBackup } from "../storage/backup";
function excel(s: AppState) {
  const p = s.park as Plus | undefined;
  function sheet(name: string, rows: unknown[][]) {
    return (
      '<Worksheet ss:Name="' +
      name +
      '"><Table>' +
      rows
        .map(
          (row) =>
            "<Row>" +
            row
              .map(
                (x) =>
                  '<Cell><Data ss:Type="' +
                  (typeof x === "number" ? "Number" : "String") +
                  '">' +
                  String(x ?? "")
                    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
                    .replaceAll("&", "&amp;")
                    .replaceAll("<", "&lt;")
                    .replaceAll(">", "&gt;") +
                  "</Data></Cell>",
              )
              .join("") +
            "</Row>",
        )
        .join("") +
      "</Table></Worksheet>"
    );
  }
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
    sheet("Công viên", [
      [
        "Ngày",
        "Bài",
        "Level",
        "Hiệp",
        "Kết quả",
        "Đơn vị",
        "Tải",
        "Ghi chú",
        "Mệt",
      ],
      ...(p?.history.flatMap((x, i) =>
        x.entries.flatMap((e) =>
          e.sets.map((v, j) => [
            x.date,
            moves[e.id].vi,
            e.level,
            j + 1,
            v ? +v : "",
            ["BU08", "BU11"].includes(e.id) ? "giây" : "lần",
            loadText(e, true),
            e.note,
            p.fatigue?.[i] || "",
          ]),
        ),
      ) ?? []),
    ]) +
    sheet("Số đo", [
      ["Tháng", "Vị trí", "cm"],
      ...Object.entries(p?.measurements ?? {}).flatMap(([m, v]) =>
        Object.entries(v).map(([k, n]) => [m, k, +n || ""]),
      ),
    ]) +
    sheet("Cardio", [
      ["Ngày", "Bài", "Phút"],
      ...(p?.rain?.map((x) => [x.date, x.name, x.minutes]) ?? []),
      ...s.activities.map((x) => [x.startedAt, x.mode, x.durationSeconds / 60]),
    ]) +
    sheet("Sức mạnh", [
      ["Ngày", "Buổi", "Hoàn thành %"],
      ...s.sessions.map((x) => [x.startedAt, x.title, x.completionPct]),
    ]) +
    "</Workbook>";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([xml], { type: "application/vnd.ms-excel" }),
  );
  a.download = "Workout-Coach.xml";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function reminder() {
  return (
    Date.now() - Number(localStorage.getItem("backup6") || 0) > 14 * 86400000
  );
}
export default function DataTools({
  s,
  backup,
  restore,
}: {
  s: AppState;
  backup: () => void;
  restore: (f: File) => void;
}) {
  const [note, set] = useState(
    reminder() ? "Bạn nên sao lưu mỗi 14 ngày và trước khi chuyển máy." : "",
  );
  async function check(f: File) {
    try {
      const x = await parseBackup(f),
        p = x.park as Plus | undefined;
      function valid(list: Entry[], d: number) {
        return (
          Array.isArray(list) &&
          list.length === plans[d].length &&
          list.every(
            (e, i) =>
              plans[d][i].ids.includes(e.id) &&
              Number.isInteger(e.level) &&
              e.level >= 1 &&
              e.level <= 10 &&
              Array.isArray(e.sets) &&
              e.sets.every((v) => typeof v === "string") &&
              typeof e.note === "string",
          )
        );
      }
      if (
        !x.profile ||
        !Array.isArray(x.profile.equipment) ||
        !x.program ||
        !Array.isArray(x.profile.trainingDays) ||
        (p &&
          (!plans[p.day] ||
            !Array.isArray(p.history) ||
            !p.history.every(
              (h) => typeof h.date === "string" && valid(h.entries, h.day),
            ) ||
            !Object.entries(p.drafts).every(([d, l]) => valid(l, +d)) ||
            (p.rain && !Array.isArray(p.rain)) ||
            (p.rainDraft &&
              (![0, 1, 2, 3].includes(p.rainDraft.kind) ||
                ![10, 15, 20, 30].includes(p.rainDraft.min) ||
                !Number.isFinite(p.rainDraft.bank) ||
                !Number.isFinite(p.rainDraft.end))) ||
            (p.focus != null && !plans[p.day][p.focus])))
      )
        throw Error("Dữ liệu tập không hợp lệ.");
      set("Đã kiểm tra cấu trúc tệp.");
      if (
        confirm(
          "Hồ sơ " +
            x.profile.name +
            " · " +
            (p?.history.length ?? 0) +
            " buổi công viên · " +
            x.sessions.length +
            " buổi khác. Tiếp tục kiểm tra khôi phục?",
        )
      )
        restore(f);
    } catch {
      set(
        "Không thể khôi phục. Bạn hãy chọn bản JSON hợp lệ. Dữ liệu đang dùng vẫn còn nguyên.",
      );
    }
  }
  return (
    <section className="card">
      <h3>Sao lưu và chuyển máy</h3>
      <p role="status">{note}</p>
      <button
        className="btn secondary full"
        onClick={() => {
          backup();
          localStorage.setItem("backup6", String(Date.now()));
          set("Bạn hãy kiểm tra tệp JSON trong thư mục tải xuống.");
        }}
      >
        Xuất Backup JSON
      </button>
      <button className="btn secondary full" onClick={() => excel(s)}>
        Xuất Excel (.xml)
      </button>
      <label className="btn secondary full file-btn">
        Kiểm tra và nhập JSON
        <input
          type="file"
          accept=".json"
          onChange={(v) => {
            const f = v.target.files?.[0];
            if (f) void check(f);
            v.target.value = "";
          }}
        />
      </label>
      <small>
        JSON chứa toàn bộ hồ sơ và lịch sử. Giữ tệp riêng tư. Excel chỉ dùng để
        phân tích.
      </small>
    </section>
  );
}
