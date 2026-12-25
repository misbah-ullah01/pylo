import type { Metadata } from "next";
import { LookUp } from "@/components/lookup/LookUp";

export const metadata: Metadata = {
  title: "Look it up",
  description: "Every Python word in the course, with what it does and a short example.",
};

export default function LookUpPage() {
  return <LookUp />;
}
