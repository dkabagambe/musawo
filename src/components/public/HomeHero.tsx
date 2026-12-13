"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useCallback } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";

/* ─── Slide data ────────────────────────────────────────────── */
const SLIDES = [
  {
    id: 1,
    src: "/assets/images/hero-practical-training-1.jpg",
    alt: "Hands-on care skills practice at Musawo Training Center",
    pos: "center 50%",
  },
  {
    id: 2,
    src: "/assets/images/hero-classroom-session-1.jpg",
    alt: "Instructor leading a practical healthcare training session",
    pos: "center 30%",
  },
  {
    id: 3,
    src: "/assets/images/hero-training-session-3.jpg",
    alt: "Learner practising a blood pressure check during healthcare training",
    pos: "center 25%",
  },
];

const HOLD_MS = 5000; // 5 seconds per slide
const FADE_MS = 500;  // 0.5s fade transition

/* ─── Hero card ─────────────────────────────────────────────── */
function HeroCard({ intakeLabel }: { intakeLabel?: string }) {
  const label = intakeLabel ?? "November 2026 intake";
  return (
    <div
      className="rounded-2xl px-7 py-8 sm:px-9 sm:py-10"
      style={{
        background: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
        border: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      <p
        className="font-bold uppercase tracking-widest mb-5"
        style={{ fontSize: "12px", color: "#FFB200", letterSpacing: "0.13em" }}
      >
        Now enrolling: {label}
      </p>

      <h1
        className="font-extrabold text-white text-balance mb-4"
        style={{
          fontSize: "clamp(1.5rem, 2.4vw, 2rem)",
          lineHeight: 1.15,
          textShadow: "0 2px 12px rgba(0,0,0,0.3)",
        }}
      >
        Train to become a{" "}
        <span style={{ color: "#FFB200" }}>certified healthcare professional</span>
      </h1>

      <p
        className="mb-6"
        style={{
          fontSize: "clamp(0.9375rem, 1.1vw, 1.0625rem)",
          color: "rgba(255,255,255,0.85)",
          lineHeight: 1.6,
        }}
      >
        Hybrid classes with 70% hands-on practicals in our skills lab.
        Taught by licensed doctors, nurses, midwives and other healthcare professionals.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/apply"
          className="inline-flex items-center justify-center gap-2 font-bold
                     text-white no-underline active:scale-[0.97] transition-all whitespace-nowrap"
          style={{ backgroundColor: "#FF9F1C", borderRadius: "10px", padding: "12px 20px", fontSize: "16px" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#e8900a"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#FF9F1C"; }}
        >
          Apply now <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
        </Link>

        <Link
          href="/courses"
          className="inline-flex items-center justify-center gap-2 font-semibold
                     text-white no-underline active:scale-[0.97] transition-all whitespace-nowrap"
          style={{ backgroundColor: "transparent", border: "1.5px solid rgba(255,255,255,0.65)", borderRadius: "10px", padding: "12px 20px", fontSize: "16px" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.12)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
        >
          <BookOpen className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
          Browse courses
        </Link>
      </div>

      <p
        className="mt-5"
        style={{
          fontSize: "12px",
          color: "rgba(255,255,255,0.72)",
          borderTop: "1px solid rgba(255,255,255,0.12)",
          paddingTop: "12px",
        }}
      >
        Certificate issued on successful completion
      </p>
    </div>
  );
}

interface HomeHeroProps {
  intakeLabel?: string;
}

export default function HomeHero({ intakeLabel }: HomeHeroProps) {
  const [idx, setIdx] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const reduced = hasMounted && prefersReducedMotion === true;
  const timerRef      = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const advance = useCallback(() => {
    setIdx((p) => (p + 1) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (reduced) return;
    timerRef.current = setInterval(advance, HOLD_MS + FADE_MS);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [reduced, advance]);

  const slide = SLIDES[idx];

  return (
    <section
      className="relative overflow-hidden w-full"
      aria-label="Welcome to Musawo Training Center"
      style={{ backgroundColor: "#0c2c3a", minHeight: "clamp(400px, 80vh, 700px)" }}
    >
      {SLIDES.map((s, i) => (
        <div
          key={s.id}
          className="absolute inset-0"
          style={{
            opacity: i === idx ? 1 : 0,
            transition: reduced ? "none" : `opacity ${FADE_MS}ms ease-in-out`,
            zIndex: i === idx ? 1 : 0,
          }}
          aria-hidden="true"
        >
          {/* Ken-Burns zoom wrapper */}
          <div
            className="absolute inset-0"
            style={{
              transform: i === idx && !reduced ? "scale(1.05)" : "scale(1)",
              transition: reduced ? "none" : `transform ${HOLD_MS + FADE_MS}ms linear`,
            }}
          >
            {/*
             * Use next/image for slide 1 (LCP, priority preload).
             * Use plain <img> for slides 2 & 3:
             *   - next/image adds loading="lazy" on hidden fill images,
             *     so the browser never fires the lazy load for opacity:0 slides.
             *   - Plain <img> with fetchPriority="low" loads eagerly in the
             *     background without blocking the LCP image.
             * Both approaches: no opacity gate on the image itself so the
             * image is always visible once the parent container fades in.
             */}
            {i === 0 ? (
              <Image
                src={s.src}
                alt={s.alt}
                fill
                priority
                quality={80}
                sizes="100vw"
                className="object-cover"
                style={{ objectPosition: s.pos }}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.src}
                alt={s.alt}
                fetchPriority="low"
                decoding="async"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: s.pos,
                }}
              />
            )}
          </div>

          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 90% 80% at 50% 60%, rgba(0,0,0,0.60) 0%, rgba(0,0,0,0.28) 70%, rgba(0,0,0,0.08) 100%)",
            }}
          />
        </div>
      ))}

      {/* Mobile + tablet: centred */}
      <div
        className="absolute inset-0 flex items-center justify-center px-5 sm:px-10 lg:hidden"
        style={{ zIndex: 10 }}
      >
        <AnimatePresence mode="wait">
          <m.div
            key={`card-sm-${slide.id}`}
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduced ? 0 : 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ maxWidth: "440px", width: "100%" }}
          >
            <HeroCard intakeLabel={intakeLabel} />
          </m.div>
        </AnimatePresence>
      </div>

      {/* Desktop: 20% from left */}
      <div
        className="absolute inset-0 hidden lg:flex items-center"
        style={{ paddingLeft: "clamp(48px, 20vw, 360px)", zIndex: 10 }}
      >
        <AnimatePresence mode="wait">
          <m.div
            key={`card-lg-${slide.id}`}
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{
              duration: reduced ? 0 : 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ maxWidth: "440px", width: "100%" }}
          >
            <HeroCard intakeLabel={intakeLabel} />
          </m.div>
        </AnimatePresence>
      </div>

      {/* Slide indicator dots */}
      <div
        className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2"
        style={{ zIndex: 10 }}
        role="tablist"
        aria-label="Slide indicators"
      >
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === idx}
            aria-label={`Slide ${i + 1}`}
            onClick={() => setIdx(i)}
            className={`${reduced ? "transition-none" : "transition-all duration-300"} rounded-full focus-visible:outline-2
                       focus-visible:outline-offset-2 focus-visible:outline-white`}
            style={{
              width: i === idx ? 28 : 8,
              height: 8,
              backgroundColor: i === idx ? "#FFB200" : "rgba(255,255,255,0.45)",
            }}
          />
        ))}
      </div>
    </section>
  );
}
