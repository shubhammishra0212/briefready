"use client";
/* Pauses the drifting phrases (anything that moves for more than 5 seconds gets a Pause). */
import { Pause, Play } from "lucide-react";
import { useState } from "react";
import s from "./sky.module.css";

export function DriftPause() {
  const [paused, setPaused] = useState(false);
  return (
    <button
      type="button"
      className={s.pause}
      aria-pressed={paused}
      onClick={(e) => {
        const p = !paused;
        setPaused(p);
        e.currentTarget.closest("section")?.toggleAttribute("data-paused", p);
      }}
    >
      {paused ? (
        <Play size={14} strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <Pause size={14} strokeWidth={2.5} aria-hidden="true" />
      )}
      {paused ? "Play the drift" : "Pause the drift"}
    </button>
  );
}
