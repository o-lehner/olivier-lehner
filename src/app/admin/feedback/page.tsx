import type { Metadata } from "next";
import FeedbackAdmin from "@/components/FeedbackAdmin";

export const metadata: Metadata = {
  title: "Feedback — admin",
  robots: { index: false, follow: false },
};

export default function FeedbackAdminPage() {
  return <FeedbackAdmin />;
}
