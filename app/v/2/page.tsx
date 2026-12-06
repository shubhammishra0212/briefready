/* Variant 2, "Swiss Kinetic", in any palette. The live home page at / uses it too. */
import type { Metadata } from "next";
import { SwissHome } from "@/components/v2/SwissHome";

export const metadata: Metadata = {
  title: "BriefReady — know what your client actually asked for",
};

export default function SwissKinetic() {
  return <SwissHome />;
}
