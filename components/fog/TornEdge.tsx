/*
 * The one drawn piece left on the home page: a torn paper edge, used where the
 * photographs meet the paper surfaces (design.md §4, Scenes 4 and 9).
 * Decorative and hidden from assistive tech.
 */
import { tornEdge } from "./paper";

export function TornEdge({ className, seed = 1 }: { className?: string; seed?: number }) {
  return (
    <svg
      viewBox="0 0 100 14"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={tornEdge(seed)} fill="currentColor" />
    </svg>
  );
}
