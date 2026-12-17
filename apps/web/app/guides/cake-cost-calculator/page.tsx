import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calculator, Package, Receipt, TrendingUp } from "lucide-react";

export const metadata: Metadata = {
  title: "كيف أحسب تكلفة الكيك؟ دليل شامل لتسعير الحلويات المنزلية | دفتر",
  description:
    "تعلّم طريقة حساب تكلفة الكيك والحلويات خطوة بخطوة. دليل عملي لأصحاب مشاريع الحلويات المنزلية في السعودية لتحديد السعر المناسب وتحقيق الربح.",
  alternates: { canonical: "/guides/cake-cost-calculator" },
  keywords: [
    "حساب تكلفة الكيك",
    "تسعير الحلويات",
    "مشروع كيك منزلي",
    "تكلفة المقادير",
    "ربح الحلويات",
    "أسر منتجة حلويات",
  ],
  openGraph: {
    title: "كيف أحسب تكلفة الكيك؟ دليل شامل لتسعير الحلويات",
    description:
      "تعلّم طريقة حساب تكلفة الكيك والحلويات خطوة بخطوة لتحقيق الربح من مشروعك المنزلي.",
    url: "/guides/cake-cost-calculator",
    type: "article",
  },
};

const steps = [
  {
    icon: Package,
    title: "١. احسب تكلفة المقادير",
    content: `ابدأ بتسجيل كل مقدار تستخدمه في الوصفة وسعره. مثال لكيكة إسفنجية:

• دقيق (٥٠٠ جرام) = ٣ ريالات
• سكر (٣٠٠ جرام) = ريالان
• بيض (٦ حبات) = ٥ ريالات
• زبدة (٢٠٠ جرام) = ٨ ريالات
• فانيلا وباكنج باودر = ريالان

**إجمالي المقادير = ٢٠ ريالًا**`,
  },
  {
    icon: Calculator,
    title: "٢. أضف تكاليف التشغيل",
    content: `لا تنسَ التكاليف غير المباشرة:

• الكهرباء (الفرن والخلاط) ≈ ٣ ريالات
• الغاز (إن وُجد) ≈ ريالان
• علب التغليف والأكياس = ٥ ريالات
• التوصيل (إن تحمّلت تكلفته) = ١٠ ريالات

**إجمالي التشغيل ≈ ٢٠ ريالًا**`,
  },
  {
    icon: TrendingUp,
    title: "٣. حدّد الزيادة على التكلفة",
    content: `مثال للتوضيح: أضف إلى التكلفة نسبة تختارها

**التكلفة الكلية = ٢٠ + ٢٠ = ٤٠ ريالًا**

• سعر بزيادة ٥٠٪ = ٦٠ ريالًا
• سعر بزيادة ٧٥٪ = ٧٠ ريالًا
• سعر بزيادة ١٠٠٪ = ٨٠ ريالًا

اختر نسبة الزيادة بحسب جودة منتجك وأسعار السوق. تُحسب هذه النسبة من التكلفة؛ أما هامش الربح فيُحسب من سعر البيع.`,
  },
  {
    icon: Receipt,
    title: "٤. قارن بالسوق",
    content: `قبل تحديد السعر النهائي:

• تفقّد أسعار المنافسين في منطقتك
• راعِ جودة التزيين والمكونات
• فكّر في قيمة وقتك ومهارتك

**نصيحة**: لا تبخس عملك. الكيك المنزلي يستحق سعرًا عادلًا.`,
  },
];

export default function CakeCostCalculatorPage() {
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
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-700">
            دليل لمشاريع الحلويات المنزلية
          </span>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
            كيف أحسب تكلفة الكيك؟
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-gray-600">
            دليل عملي خطوة بخطوة لحساب تكلفة الكيك والحلويات وتحديد السعر
            المناسب لتحقيق الربح من مشروعك المنزلي.
          </p>
        </div>
      </section>

      {/* Content */}
      <article className="mx-auto max-w-4xl px-5 py-12">
        <div className="space-y-8">
          {steps.map(({ icon: Icon, title, content }) => (
            <section
              key={title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold">{title}</h2>
                  <div className="mt-3 whitespace-pre-line text-base leading-8 text-gray-700">
                    {content}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* Summary */}
        <section className="mt-12 rounded-2xl border-2 border-brand-100 bg-brand-50 p-6">
          <h2 className="text-xl font-bold text-brand-800">ملخص سريع</h2>
          <div className="mt-4 space-y-3 text-brand-700">
            <p>
              <strong>معادلة التسعير:</strong>
            </p>
            <p className="rounded-xl bg-white px-4 py-3 text-center text-lg font-bold">
              سعر البيع = (تكلفة المقادير + تكلفة التشغيل) × (١ + نسبة الزيادة على التكلفة)
            </p>
            <p className="mt-4 text-sm">
              مثال: (٢٠ + ٢٠) × ١.٧٥ = <strong>٧٠ ريالًا</strong> (بزيادة ٧٥٪ على التكلفة)
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="mt-12 text-center">
          <h2 className="text-2xl font-bold">سهّل حساباتك مع دفتر</h2>
          <p className="mx-auto mt-3 max-w-xl text-gray-600">
            بدل ما تحسب يدويًا كل مرة، سجّل وصفاتك في دفتر وخلّه يحسب لك تكلفة
            كل منتج تلقائيًا.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-8 py-4 text-base font-bold text-white transition-colors hover:bg-brand-800"
          >
            جرّب دفتر مجانًا
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </section>
      </article>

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
