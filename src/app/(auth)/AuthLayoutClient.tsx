"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";

function getHeroPhoto(pathname: string): {
  src: string;
  alt: string;
  objectPosition: string;
} {
  if (pathname.startsWith("/register")) {
    return {
      src: "/assets/images/hero-register.webp",
      alt: "Healthcare training at Musawo Training Center Uganda",
      objectPosition: "center center",
    };
  }
  return {
    src: "/assets/images/hero-classroom-session-2.jpg",
    alt: "Healthcare trainees and their instructor at Musawo Training Center",
    objectPosition: "center center",
  };
}

export default function AuthLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { src: heroSrc, alt: heroAlt, objectPosition } = getHeroPhoto(pathname);

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f172a] flex flex-col lg:flex-row">
      {/* ─── LEFT HALF ─── Desktop only */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden flex-shrink-0">
        <Image
          src={heroSrc}
          alt={heroAlt}
          fill
          className="object-cover"
          style={{ objectPosition }}
          priority
          aria-hidden="true"
        />
        <div
          className="absolute bottom-8 left-8 right-8 bg-primary rounded-2xl px-7 py-6"
          style={{ maxWidth: "420px" }}
        >
          <p className="text-white font-bold text-lg leading-snug text-balance">
            Become a certified health worker from anywhere in Uganda
          </p>
          <p className="text-white/70 text-sm mt-1.5">
            Hybrid classes with hands-on practical skills training in our skills lab.
          </p>
        </div>
      </div>

      {/* ─── RIGHT HALF ─── */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">

        {/* Mobile: slim photo banner */}
        <div className="lg:hidden relative">
          <div className="bg-primary flex items-center justify-between px-4 py-3">
            <Link
              href="/"
              className="flex items-center gap-2 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
              aria-label="Musawo Training Center - back to home"
            >
              <span className="flex items-center justify-center bg-white rounded-full w-9 h-9 flex-shrink-0 shadow-md ring-2 ring-white/30 p-1">
                <Image
                  src="/assets/logo-header.png"
                  alt="Musawo Training Center"
                  width={28}
                  height={28}
                  className="w-full h-full object-contain"
                  priority
                />
              </span>
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-3 text-sm font-semibold text-white no-underline transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              aria-label="Back to home"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>
          <div className="relative h-56 sm:h-72 overflow-hidden">
            <Image
              src={heroSrc}
              alt={heroAlt}
              fill
              className="object-cover object-center"
              priority
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Desktop top bar */}
        <div className="hidden lg:flex items-center justify-between px-8 py-5 border-b border-border/50">
          <Link
            href="/"
            className="flex items-center gap-3 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-lg"
            aria-label="Musawo Training Center - back to home"
          >
            <span className="flex items-center justify-center bg-white rounded-full w-[46px] h-[46px] flex-shrink-0 shadow-md ring-2 ring-primary/20 p-1.5">
              <Image
                src="/assets/logo-header.png"
                alt="Musawo Training Center"
                width={36}
                height={36}
                className="w-full h-full object-contain"
                priority
              />
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-primary/15 bg-primary/5 px-3 text-sm font-semibold text-primary no-underline transition-colors hover:border-primary/30 hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:border-white/20 dark:bg-white/5 dark:text-teal-200 dark:hover:border-white/35 dark:hover:bg-white/10 dark:focus-visible:outline-teal-200"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>

        {/* Form area */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full" style={{ maxWidth: "440px" }}>
            {children}
          </div>

          {/* Footer row */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Your information is protected
            </span>
            <span aria-hidden="true">·</span>
            <a
              href="https://wa.me/256709184468"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-primary no-underline hover:underline transition-colors"
            >
              Need help? WhatsApp us
            </a>
            <span aria-hidden="true">·</span>
            <Link href="/terms" className="text-gray-400 hover:text-primary no-underline hover:underline transition-colors">
              Terms
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/privacy" className="text-gray-400 hover:text-primary no-underline hover:underline transition-colors">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
