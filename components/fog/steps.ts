/* The five steps of "how it works", shared by the pinned window and the phone cards. */
import { Copy, MessageSquareText, ScanSearch, Scissors, Send } from "lucide-react";

export const STEPS = [
  {
    icon: MessageSquareText,
    verb: "Paste",
    title: "Paste the message.",
    line: "WhatsApp or email, English or Hinglish, emoji and all.",
  },
  {
    icon: Scissors,
    verb: "See",
    title: "See what they said.",
    line: "Every fact is a quote, cut from their own message and checked character by character.",
  },
  {
    icon: ScanSearch,
    verb: "Spot",
    title: "Spot what’s vague or missing.",
    line: "Vague words blur. Anything nobody said is marked Missing, never guessed.",
  },
  {
    icon: Send,
    verb: "Ask",
    title: "Ask about the gaps.",
    line: "The questions come ranked, the most important first.",
  },
  {
    icon: Copy,
    verb: "Copy",
    title: "Copy the reply.",
    line: "Your questions, threaded into the client’s own words. Paste it back in the chat.",
  },
] as const;
