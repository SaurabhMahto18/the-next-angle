
import type { Metadata } from "next";
import NewsletterAdminClient from "./NewsletterAdminClient";

export const metadata: Metadata = {
  title: "Newsletter Subscribers | The Next Angle Admin",
  description:
    "Manage newsletter subscribers, monitor subscription activity and maintain reader communication for The Next Angle.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function NewsletterAdminPage() {
  return <NewsletterAdminClient />;
}
