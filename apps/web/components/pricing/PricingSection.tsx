import Link from "next/link";
import { PRICING_PLANS, OCR_TOP_UP } from "@/lib/pricing";

export default function PricingSection({ inApp = false }: { inApp?: boolean }) {
  return (
    <section id="pricing" aria-labelledby="pricing-title" dir="rtl" className="scroll-mt-16 border-t border-gray-100 bg-white text-gray-900">
      <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
        <h2 id="pricing-title" className="text-center text-2xl font-extrabold sm:text-3xl">ابدأ مجانًا اليوم</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-7 text-gray-600">الفواتير والمصاريف والوصفات والمخزون وتقارير الربح متاحة مجانًا حاليًا، بلا بطاقة ائتمانية.</p>
        <div className="mx-auto mt-6 max-w-2xl text-center">
          <Link href={inApp ? "/dashboard" : "/login"} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-700 px-6 py-3 font-bold text-white hover:bg-brand-800">{inApp ? "العودة إلى حساباتك" : "ابدأ مجانًا"}</Link>
          <p className="mt-3 text-sm leading-7 text-gray-700">لا نحصّل منك مبلغًا الآن. سنعلن موعد الاشتراكات وحدودها وسياسة الانتقال قبل تطبيقها.</p>
        </div>
        <details className="mt-8 rounded-2xl border border-gray-200 p-5">
          <summary className="min-h-11 cursor-pointer py-3 font-bold text-brand-700">اطّلع على الباقات المقترحة</summary>
          <p role="note" className="mt-3 text-sm leading-7 text-gray-700">هذه أسعار وحدود مقترحة لم تُفعّل بعد. قراءة الفواتير الآلية غير متاحة حاليًا.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PRICING_PLANS.map(plan => (
            <article key={plan.id} aria-label={`باقة ${plan.name}`} className={`flex flex-col rounded-2xl border p-6 ${plan.id === "basic" ? "border-brand-600 bg-brand-50/40" : "border-gray-200"}`}>
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <p className="mt-4"><span className="text-4xl font-extrabold">{plan.monthly}</span><span className="mr-2 text-sm text-gray-600">ريال / شهر</span></p>
              <p className="mt-2 min-h-7 text-sm text-gray-600">{plan.annual ? `${plan.annual} ريال سنويًا، تُدفع مقدمًا عند تفعيل الاشتراكات` : "بلا بطاقة ائتمانية"}</p>
              <p className="mt-3 text-xs text-amber-800">حدود مقترحة — غير مطبقة حاليًا</p>
              <ul className="mt-6 space-y-3 text-sm leading-6">
                <li>{plan.invoices} {plan.invoices <= 10 ? "فواتير" : "فاتورة"} في الشهر</li>
                <li>عدد المنتجات والوصفات النشطة: {plan.products}</li>
                <li>{plan.ocrPages} {plan.ocrPages <= 10 ? "صفحات" : "صفحة"} قراءة آلية {plan.id === "free" ? "للتجربة مرة واحدة" : "شهريًا"} — قريبًا</li>
                <li>حساب تكلفة الوصفات وتسجيل المصاريف والمشتريات</li>
                <li>متابعة المخزون والمبالغ غير المدفوعة</li>
                <li>ملخص المبيعات والتكاليف وفواتير PDF</li>
                <li>نشاط واحد ومستخدم واحد</li>
              </ul>
              <div className="mt-auto pt-6">
                {plan.id === "free" ? <Link href={inApp ? "/dashboard" : "/login"} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand-700 px-4 py-3 font-bold text-white">ابدأ بباقة البداية مجانًا</Link> : <p className="flex min-h-11 w-full items-center justify-center rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-semibold text-gray-700">غير مفعّلة بعد — لا يتم تحصيل أي مبلغ</p>}
              </div>
            </article>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-gray-200 p-5">
          <h3 className="font-bold">رصيد قراءة إضافي — قريبًا</h3>
          <p className="mt-2 text-sm leading-7">{OCR_TOP_UP.pages} صفحة مقابل {OCR_TOP_UP.price} ريالًا، صالحة {OCR_TOP_UP.validityMonths} شهرًا من الشراء. الإعداد الفردي وإدخال البيانات خدمة منفصلة عن الاشتراك.</p>
        </div>
        <ul className="mt-5 space-y-2 text-xs leading-6 text-gray-600">
          <li>الأسعار المقترحة قبل إضافة الضريبة المستحقة؛ سيظهر الإجمالي شاملًا الضريبة قبل الدفع عند تفعيله.</li>
          <li>الصورة صفحة واحدة، وPDF يُحسب بعدد صفحاته. يظهر الرصيد المطلوب قبل القراءة، وإعادة المحاولة بسبب خلل النظام لا تخصم رصيدًا إضافيًا.</li>
          <li>الرصيد الشهري لا يتراكم، ويتجدد شهريًا حتى مع الاشتراك السنوي. القراءة تجهّز مسودة للمراجعة؛ تُحدّث كميات المخزون بعد اعتمادك المسودة.</li>
          <li>إذا طُبّقت الحدود ونفد رصيد القراءة، ظلّ الإدخال اليدوي متاحًا. بلوغ حد الفواتير لا يمنع قراءة السجلات أو تحصيل الفواتير القائمة.</li>
          <li>سنعلن موعد تفعيل الاشتراكات وسياسة الانتقال للمستخدمين الحاليين قبل تطبيق الحدود.</li>
        </ul>
        </details>
      </div>
    </section>
  );
}
