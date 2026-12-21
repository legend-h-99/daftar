import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "تسجيل الدخول — دفتر | Sign in — Daftar",
  description:
    "سجّل دخولك إلى دفتر لإدارة حسابات مشروعك الصغير. تتبع المبيعات والمصاريف والفواتير بسهولة.",
  alternates: { canonical: "/login" },
  openGraph: {
    title: "تسجيل الدخول — دفتر",
    description: "سجّل دخولك لإدارة حسابات مشروعك الصغير.",
    url: "/login",
  },
  robots: { index: false, follow: true },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
