import { useState, useEffect } from "react";
import "./parkCoach.css";
export type Tab =
  "today" | "program" | "park" | "core" | "progress" | "library" | "settings";
const main = [
  ["today", "Hôm nay", "M3 10 12 3 21 10V21H15V14H9V21H3Z"],
  [
    "park",
    "Calisthenic",
    "M3 4H21M5 4V21M19 4V21M9 4V9L12 12 15 9V4M12 12V17L9 21M12 17L15 21",
  ],
  ["progress", "Tiến độ", "M3 3V21H21M6 16L11 10 15 13 21 6"],
  ["more", "Thêm", "M4 6H20M4 12H20M4 18H20"],
] as const;
const more = [
  ["program", "Giáo án"],
  ["core", "3 vùng"],
  ["library", "Bài tập"],
  ["settings", "Cài đặt"],
] as const;
export default function Nav({
  tab,
  onChange,
}: {
  tab: Tab;
  onChange: (t: Tab) => void;
}) {
  const [open, set] = useState(false);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") set(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  function go(id: Tab) {
    set(false);
    onChange(id);
    document.getElementById("app-content")?.scrollTo(0, 0);
  }
  return (
    <>
      {open && (
        <>
          <button
            aria-label="Đóng menu"
            className="navCurtain"
            onClick={() => set(false)}
          />
          <div className="coachMenu">
            {more.map(([id, label]) => (
              <button key={id} onClick={() => go(id)}>
                {label}
                <span>{id === tab ? "✓" : "›"}</span>
              </button>
            ))}
          </div>
        </>
      )}
      <nav className="bottom-nav four">
        {main.map(([id, label, path]) => (
          <button
            key={id}
            aria-expanded={id === "more" ? open : undefined}
            className={
              (
                id === "more"
                  ? open || more.some((x) => x[0] === tab)
                  : id === tab && !open
              )
                ? "active"
                : ""
            }
            onClick={() => (id === "more" ? set(!open) : go(id))}
          >
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={path} />
            </svg>
            <small>{label}</small>
          </button>
        ))}
      </nav>
    </>
  );
}
