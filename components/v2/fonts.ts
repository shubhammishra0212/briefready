/* Display face for the Swiss variant: a tight neo-grotesk with real weight at size. */
import { Inter_Tight } from "next/font/google";

export const displayFace = Inter_Tight({
  subsets: ["latin", "latin-ext"],
  variable: "--font-display-v2",
  display: "swap",
});
