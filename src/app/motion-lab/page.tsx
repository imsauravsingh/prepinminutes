import { notFound } from "next/navigation";
import MotionLab from "@/components/motion/lab/MotionLab";

export const metadata = { title: "PrepMotion lab", robots: { index: false } };

/** Dev-only playground for the PrepMotion engine. */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <MotionLab />;
}
