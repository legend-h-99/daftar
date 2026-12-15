import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, Calculator } from "lucide-react";

export const metadata: Metadata = {
  title: "دليل أصحاب المشاريع الصغيرة | دفتر",
  description:
    "مقالات ونصائح عملية لأصحاب المشاريع الصغيرة والأسر المنتجة في السعودية. تعلّم كيف تحسب التكاليف وتسعّر منتجاتك وتدير حساباتك.",
  alternates: { canonical: "/guides" },
  openGraph: {
    title: "دليل أصحاب المشاريع الصغيرة | دفتر",
    description:
      "مقالات ونصائح عملية لأصحاب المشاريع الصغيرة والأسر المنتجة في السعودية.",
    url: "/guides",
    type: "website",
  },
};

const guides = [
  {
    slug: "cake-cost-calculator",
    icon: Calculator,
    title: "كيف أحسب تكلفة الكيك؟",
    description:
      "دليل عملي خطوة بخطوة لحساب تكلفة الكيك والحلويات وتحديد السعر المناسب لتحقيق الربح.",
    category: "حلويات",
  },
];

export default function GuidesPage() {
  return (
    <main className="min-h-screen bg-[#f7f8f7] text-[#101914]" dir="rtl" lang="ar">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white">
        <nav className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-brand-700 text-lg font-extrabold text-white">
              د
            </span>
            <span className="text-lg font-extrabold">دفتر</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-brand-700"
          >
            <ArrowLeft className="h-4 w-4" />
            العودة للرئيسية
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="border-b border-gray-100 bg-white py-12">
        <div className="mx-auto max-w-4xl px-5">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <BookOpen className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold sm:text-3xl">
                دليل أصحاب المشاريع
              </h1>
              <p className="mt-1 text-gray-600">
                مقالات ونصائح عملية لنجاح مشروعك
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Guides List */}
      <section className="mx-auto max-w-4xl px-5 py-12">
        <div className="grid gap-6 sm:grid-cols-2">
          {guides.map(({ slug, icon: Icon, title, description, category }) => (
            <Link
              key={slug}
              href={`/guides/${slug}`}
              className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:border-brand-200 hover:shadow-md"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-100">
                  <Icon className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                    {category}
                  </span>
                  <h2 className="mt-2 text-lg font-bold group-hover:text-brand-700">
                    {title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">
                    {description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Coming Soon */}
        <div className="mt-12 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-8 text-center">
          <p className="text-gray-500">المزيد من المقالات قريبًا...</p>
          <p className="mt-2 text-sm text-gray-400">
            نعمل على إضافة أدلة لشرائح أخرى: المطاعم، البقالات، الخدمات المنزلية
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white py-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-5 text-center text-sm text-gray-600">
          <p>دفتر — تطبيق محاسبة للمشاريع الصغيرة والأسر المنتجة</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-brand-700">
              إشعار الخصوصية
            </Link>
            <Link href="/" className="hover:text-brand-700">
              الصفحة الرئيسية
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
