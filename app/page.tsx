/*
 * Home. The Swiss Kinetic design (components/v2) in the Ember Ivory palette.
 * The other design variants stay at /v for comparison.
 */
import type { Viewport } from "next";
import { SwissHome } from "@/components/v2/SwissHome";
import "./v/palettes.css";

export const viewport: Viewport = { themeColor: "#f7f2ea" };

export default function Home() {
  return (
    <div data-palette="ember" className="palette-root">
      <SwissHome />
    </div>
  );
}
