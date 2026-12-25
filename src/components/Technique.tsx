import { useState } from "react";
import data from "../core/technique.json";
import { moves, clean, target, plans, difficulty, availableMove } from "../core/park";
import type { Exercise } from "../types";
const cues: Record<string, string[]> = data;
export function Technique({ id }: { id: string }) {
  const [hip, set] = useState(false);
  const [muscle, how, feel, avoid] = cues[id];
  const split = id === "DT03" || id === "DT04";
  return (
    <details key={id} className="coachCue">
      <summary>
        <b>Hướng dẫn kỹ thuật</b>
        <span>{muscle}</span>
      </summary>
      <div>
        <b>Cách thực hiện</b>
        <p>{how}</p>
        {split && (
          <>
            <div className="coachChoice">
              {["Ưu tiên đùi trước", "Ưu tiên mông"].map((t, i) => (
                <button
                  type="button"
                  key={t}
                  aria-pressed={hip === !!i}
                  onClick={() => set(!!i)}
                >
                  {t}
                </button>
              ))}
            </div>
            <p>
              {hip
                ? "Bước dài hơn một chút. Đẩy hông ra sau, nghiêng thân từ khớp hông, giữ lưng trung tính. Đạp cả bàn chân trước để đứng lên. Cảm nhận mông chân trước căng lúc hạ và co khi đứng. Không cần ép góc 45°."
                : "Giữ bước vừa phải và thân gần thẳng đứng. Để gối trước tiến tự nhiên theo hướng mũi chân trong khi gót vẫn bám đất. Cảm nhận đùi trước kiểm soát lúc hạ và đẩy lên."}
            </p>
          </>
        )}
        <b>Cảm nhận và tự kiểm tra</b>
        <p>{feel}</p>
        <b className="coachWarn">Lỗi cần tránh</b>
        <p>{avoid}</p>
        {moves[id].en.includes("Band") && availableMove(id) && (
          <small>
            Không đạp dây xuống đất. Kiểm tra dây không nứt, điểm neo cố định,
            không cạnh sắc; tránh hướng dây bật vào mặt và nhả lực từ từ.
          </small>
        )}
      </div>
    </details>
  );
}
export function ExistingGuide({ ex }: { ex: Exercise }) {
  const match = Object.keys(moves).find(
    (id) => clean(moves[id].en) === clean(ex.nameEnglish),
  );
  if (match) return <Technique id={match} />;
  return (
    <p>
      <b>Cảm nhận</b> · Tập trung vào{" "}
      {ex.primaryMuscles.join(", ").toLowerCase()}. Giữ chuyển động êm, trong
      tầm kiểm soát. Dừng nếu có đau nhói ở khớp.
    </p>
  );
}
export function Levels({
  id,
  d,
  i,
  level,
}: {
  id: string;
  d: number;
  i: number;
  level: number;
}) {
  return (
    <details className="coachRoad">
      <summary>Lộ trình 10 cấp</summary>
      {Array.from({ length: 10 }, (_, j) => {
        const a = target(plans[d][i], id, j + 1, d);
        return (
          <div key={j} className={level === j + 1 ? "current" : ""}>
            <b>
              L{j + 1} · {a.count} × {a.lo}–{a.hi} {a.unit}
            </b>
            <small>{difficulty(id, j + 1, plans[d][i], d)}</small>
          </div>
        );
      })}
    </details>
  );
}
