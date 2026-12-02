"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownLeft } from "lucide-react";

export function LandingMotion() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
        document.querySelector(".landing-header")?.classList.toggle("is-scrolled", window.scrollY > 24);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return <div className="landing-reading-progress" style={{ transform: `scaleX(${progress / 100})` }} aria-hidden="true" />;
}

export function Reveal({ children, className = "", stagger = false }: { children: React.ReactNode; className?: string; stagger?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("is-visible");
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.classList.add("is-visible");
      observer.disconnect();
    }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`landing-reveal ${stagger ? "landing-stagger" : ""} ${className}`}>{children}</div>;
}

export function HeroHeadline() {
  return (
    <h1 className="landing-hero-title mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl">
      <span className="landing-hero-line"><span>اعرف</span> <span>ربحك</span></span>
      <span className="landing-hero-line text-brand-700"><span>من</span> <span>جوالك.</span></span>
    </h1>
  );
}

export function TypewriterCaption() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = window.setTimeout(() => setReady(true), 850);
      return () => window.clearTimeout(timer);
    }
    setReady(true);
  }, []);
  return <p className={`landing-typewriter ${ready ? "is-typing" : ""} mt-4 max-w-xl text-base leading-relaxed text-gray-700 sm:text-lg`}>
    سجّل مبيعاتك ومصاريفك وتكلفة منتجاتك، واعرف ربح مشروعك من مكان واحد — بدون خبرة محاسبية.
  </p>;
}

const productTools = ["الفواتير", "المصاريف", "الوصفات", "المخزون", "تقارير الربح"];
export function ProductMarquee() {
  return <div className="landing-marquee border-y border-gray-100 bg-white py-5" aria-label="أدوات دفتر">
    <div className="landing-marquee-track" aria-hidden="true">
      {[0, 1].map((copy) => <div className="landing-marquee-group" key={copy}>
        {productTools.map((tool) => <span className="landing-marquee-item" key={tool}><span className="landing-marquee-mark">د</span>{tool}</span>)}
      </div>)}
    </div>
    <span className="sr-only">الفواتير، المصاريف، الوصفات، المخزون، تقارير الربح</span>
  </div>;
}

export function ProfitArrow() {
  return <div className="profit-arrow-wrap" aria-hidden="true"><svg className="profit-arrow" viewBox="0 0 220 80" fill="none">
    <path d="M8 64 C52 58 55 25 96 42 S151 64 188 20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <path d="M169 18 L190 18 L190 39" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg><ArrowDownLeft className="absolute -bottom-1 start-1 h-5 w-5 text-brand-700" /></div>;
}
