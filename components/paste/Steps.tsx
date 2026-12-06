/* Where you are: Paste → Review → Copy. Done steps carry a tick and the word "done". */
import { Check } from "lucide-react";
import s from "./steps.module.css";

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;

const STEPS = [
  { name: "Paste", text: "Your client’s message, exactly as they sent it." },
  { name: "Review", text: "What they said, what’s unclear and what’s missing." },
  { name: "Copy", text: "Your questions, placed inside their own words." },
];

export function Steps({
  current,
  layout = "bar",
  className = "",
}: {
  current: 0 | 1 | 2;
  layout?: "rail" | "bar";
  className?: string;
}) {
  return (
    <ol className={`${s.steps} ${layout === "rail" ? s.rail : ""} ${className}`} aria-label="Steps">
      {STEPS.map((st, i) => (
        <li
          key={st.name}
          className={`${s.step} ${i < current ? s.done : ""}`}
          aria-current={i === current ? "step" : undefined}
          style={{ "--i": i } as CSSVars}
        >
          <span className={s.stepHead}>
            <span className={s.stepNum}>
              {i < current ? (
                <Check
                  size={16}
                  strokeWidth={3}
                  aria-hidden="true"
                  className="inline -mt-0.5 mr-0.5"
                />
              ) : null}
              0{i + 1}
            </span>
            {st.name}
            {i < current ? <span className="sr-only">(done)</span> : null}
          </span>
          <p className={s.stepText}>{st.text}</p>
        </li>
      ))}
    </ol>
  );
}
