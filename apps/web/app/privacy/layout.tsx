import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "إشعار الخصوصية — دفتر | Privacy Notice — Daftar",
  description:
    "تعرّف على كيفية حماية بياناتك في تطبيق دفتر. سياسة الخصوصية، البيانات المستخدمة، والاحتفاظ والحذف.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "إشعار الخصوصية — دفتر",
    description: "تعرّف على كيفية حماية بياناتك في تطبيق دفتر.",
    url: "/privacy",
  },
};

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
