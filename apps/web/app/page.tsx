import type { Metadata } from "next";
import LandingContent from "./landing/_content";
import AuthRedirect from "./_auth-redirect";
import { FAQPageJsonLd, SoftwareApplicationJsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "دفتر — تطبيق محاسبة للمشاريع الصغيرة | Daftar",
  description:
    "تطبيق محاسبة عربي مبسّط للأسر المنتجة والمشاريع الصغيرة في السعودية. تابع مبيعاتك ومصاريفك وفواتيرك وأرباحك من مكان واحد — بدون مصطلحات محاسبية. جرّب مجانًا.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "دفتر — تطبيق محاسبة للمشاريع الصغيرة",
    description: "تابع مبيعاتك ومصاريفك وفواتيرك وأرباحك من مكان واحد — بدون مصطلحات محاسبية.",
    url: "/",
  },
};

export default function RootPage() {
  return (
    <>
      <FAQPageJsonLd />
      <SoftwareApplicationJsonLd />
      <AuthRedirect />
      <LandingContent />
    </>
  );
}
