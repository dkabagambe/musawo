import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { getSetting } from "@/lib/settings";

// Cache the homepage for 5 minutes on Render - avoids a cold DB hit on every visit
export const revalidate = 300;
import {
  BookOpen,
  Video,
  Award,
  Banknote,
  Users,
  ArrowRight,
  Briefcase,
} from "lucide-react";
import AnimateIn from "@/components/public/AnimateIn";
import StaggerGrid from "@/components/public/StaggerGrid";
import HomeHero from "@/components/public/HomeHero";
import HomeFaq from "./HomeFaq";
import { OrganizationSchema } from "@/components/seo/StructuredData";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Musawo Training Center - Healthcare Training in Uganda",
  },
  description:
    "Hybrid healthcare training with 70% hands-on practicals. Courses in nursing care, childcare, mental health, life support and more. November 2026 intake now open. Licensed instructors, flexible payments with MTN MoMo.",
  keywords:
    "healthcare training Uganda, nursing care certificate, caregiver course Kampala, Musawo Training Center, medical home care, childcare training, mental health support, basic life support, first aid training",
  openGraph: {
    title: "Musawo Training Center - Healthcare Training in Uganda",
    description:
      "Hybrid healthcare training with 70% hands-on practicals. Courses in nursing care, childcare, mental health, and life support. November 2026 intake now open.",
    url: "https://www.musawo.ug",
    siteName: "Musawo Training Center",
    images: [
      {
        url: "/assets/images/hero-training-classroom-1.jpg",
        width: 1200,
        height: 630,
        alt: "Healthcare training at Musawo Training Center skills lab",
      },
    ],
    locale: "en_UG",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Musawo Training Center - Healthcare Training in Uganda",
    description:
      "Hybrid healthcare training with 70% hands-on practicals. November 2026 intake now open.",
    images: ["/assets/images/hero-training-classroom-1.jpg"],
  },
  alternates: {
    canonical: "/",
  },
};

/* ─── Static fallback courses (shown when DB is unavailable at build time) ── */

type PublicCourse = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  thumbnailUrl: string | null;
  fullFeeUgx: number | null;
  internationalFeeUgx: number | null;
  feeContactOnly: boolean;
  durationMonths: number | null;
  instalmentCount: number;
  category: string;
};

const STATIC_COURSES: PublicCourse[] = [
  {
    id: "static-mhc",
    title: "Certificate in Medical Home Care",
    slug: "medical-home-caregiver",
    shortDescription: "For registered health professionals. Equips nurses, midwives, clinical officers and other healthcare providers with the medical knowledge and practical skills to deliver competent, safe and compassionate home-based care. Open to international students.",
    thumbnailUrl: "/assets/images/hero-medical-home-care-1.jpg",
    fullFeeUgx: 1800000,
    internationalFeeUgx: 638,
    feeContactOnly: false,
    durationMonths: 3,
    instalmentCount: 3,
    category: "PROFESSIONAL",
  },
  {
    id: "static-bhc",
    title: "Certificate in Basic Home Care",
    slug: "basic-home-caregiver",
    shortDescription: "For non-health professionals aged 18 and above. Equips participants with the basic knowledge and practical skills to provide safe, competent and compassionate home care to patients in their homes and communities.",
    thumbnailUrl: "/assets/images/hero-basic-home-care-1.jpg",
    fullFeeUgx: 1800000,
    internationalFeeUgx: 638,
    feeContactOnly: false,
    durationMonths: 3,
    instalmentCount: 3,
    category: "OPEN",
  },
  {
    id: "static-bcs",
    title: "Basic Certificate in Babysitting, childcare, and Safety management",
    slug: "babysitting-childcare-safety",
    shortDescription: "Equips participants with the basic knowledge and practical skills to provide childcare in homes, childcare settings or as professional babysitters. Promotes responsible caregiving, child protection and safety awareness.",
    thumbnailUrl: "/assets/images/hero-childcare-1.jpg",
    fullFeeUgx: 500000,
    internationalFeeUgx: 166,
    feeContactOnly: false,
    durationMonths: 2,
    instalmentCount: 2,
    category: "OPEN",
  },
  {
    id: "static-mha",
    title: "Certificate in Mental Health Support and Advocacy",
    slug: "mental-health-support-advocacy",
    shortDescription: "Equips learners with the knowledge, practical skills and professional attitudes to promote mental health, recognise psychological distress, and advocate for people living with mental health conditions in Uganda.",
    thumbnailUrl: "/assets/images/hero-mental-health-1.jpg",
    fullFeeUgx: 1800000,
    internationalFeeUgx: 638,
    feeContactOnly: false,
    durationMonths: 3,
    instalmentCount: 3,
    category: "OPEN",
  },
  {
    id: "static-cop",
    title: "Basic Certificate in care of Older persons and persons with Disability (Geriatric)",
    slug: "care-older-persons-disability",
    shortDescription: "Equips participants with the basic knowledge and practical skills to provide safe, dignified and skilled care to older persons and adults with disabilities in homes, care homes, day centres and communities.",
    thumbnailUrl: "/assets/images/hero-geriatric-care-1.jpg",
    fullFeeUgx: 1800000,
    internationalFeeUgx: 638,
    feeContactOnly: false,
    durationMonths: 3,
    instalmentCount: 3,
    category: "OPEN",
  },
  {
    id: "static-bls",
    title: "Certificate in Basic Life Support",
    slug: "basic-life-support-first-aid",
    shortDescription: "For health professionals. Develops the knowledge, practical skills and professional behaviours required to recognise cardiac arrest and other immediate life-threatening emergencies and provide high-quality care.",
    thumbnailUrl: "/assets/images/hero-life-support-1.jpg",
    fullFeeUgx: 350000,
    internationalFeeUgx: 138,
    feeContactOnly: false,
    durationMonths: 1,
    instalmentCount: 1,
    category: "PROFESSIONAL",
  },
  {
    id: "static-als",
    title: "Certificate in Advanced Life Support",
    slug: "advanced-life-support",
    shortDescription: "Strengthens the ability of eligible healthcare professionals to recognise and manage adult cardiac arrest and other time-critical cardiopulmonary emergencies. Builds on BLS competence with ACLS and post-resuscitation care.",
    thumbnailUrl: "/assets/images/hero-life-support-2.jpg",
    fullFeeUgx: 600000,
    internationalFeeUgx: 138,
    feeContactOnly: false,
    durationMonths: 1,
    instalmentCount: 1,
    category: "PROFESSIONAL",
  },
  {
    id: "static-afa",
    title: "Certificate in First Aid",
    slug: "advanced-first-aid",
    shortDescription: "Equips non-health professionals with essential first aid knowledge and practical skills to recognize emergencies, provide immediate assistance, and respond appropriately before professional medical help arrives.",
    thumbnailUrl: "/assets/images/hero-first-aid-1.jpg",
    fullFeeUgx: 350000,
    internationalFeeUgx: 138,
    feeContactOnly: false,
    durationMonths: 1,
    instalmentCount: 1,
    category: "OPEN",
  },
];

/* ─── Data ────────────────────────────────────────────────────── */

async function getPublicCourses(): Promise<PublicCourse[]> {
  try {
    const rows = await db.course.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        title: true,
        slug: true,
        shortDescription: true,
        thumbnailUrl: true,
        fullFeeUgx: true,
        internationalFeeUgx: true,
        feeContactOnly: true,
        durationMonths: true,
        instalmentCount: true,
        category: true,
      },
      orderBy: { createdAt: "asc" },
      take: 8,
    });
    // Fall back to static list if DB returned nothing (build-time, cold start)
    if (rows.length > 0) {
      // Ensure only first course has international fee
      return rows.map((course, idx) => ({
        ...course,
        internationalFeeUgx: idx === 0 ? course.internationalFeeUgx : null,
      }));
    }
    return STATIC_COURSES;
  } catch {
    return STATIC_COURSES;
  }
}

/* ─── Constants ───────────────────────────────────────────────── */

const FACTS = [
  { icon: Video, label: "Hybrid classes with hands-on practicals" },
  { icon: Banknote, label: "Pay with MTN MoMo or Airtel Money" },
  { icon: Users, label: "Taught by licensed doctors, nurses, midwives and other healthcare professionals" },
  { icon: Briefcase, label: "Job placement support included" },
];

const HOW_STEPS = [
  {
    n: "01",
    icon: BookOpen,
    title: "Choose your course",
    body: "Browse our healthcare programmes covering nursing care, childcare, mental health, geriatric care and life support. Pick the one that fits your goals and background.",
  },
  {
    n: "02",
    icon: Banknote,
    title: "Apply and pay",
    body: "Submit your application. The Registrar creates your account and sends you a secure login link. Pay with MTN MoMo or Airtel Money, in full or in instalments.",
  },
  {
    n: "03",
    icon: Video,
    title: "Attend in-person practicals",
    body: "Build practical confidence through hands-on sessions in our Lungujja skills lab.",
  },
  {
    n: "04",
    icon: Award,
    title: "Pass and certify",
    body: "Complete assessments and log book. Receive your certificate on successful completion, shareable with any employer.",
  },
];

const CATEGORY_BADGE: Record<string, { label: string; cls: string }> = {
  PROFESSIONAL: {
    label: "Professionals only",
    cls: "bg-primary/10 text-primary",
  },
  OPEN: { label: "Open to all", cls: "bg-success/10 text-success" },
};

const COURSE_IMAGES: Record<string, string> = {
  // DB slugs (certificate-* prefix)
  "certificate-medical-home-care": "/assets/images/hero-medical-home-care-2.jpg?v=2",
  "certificate-basic-home-care": "/assets/images/hero-basic-home-care-2.jpg?v=2",
  // Legacy / static slugs
  "medical-home-caregiver": "/assets/images/hero-medical-home-care-1.jpg?v=2",
  "basic-home-caregiver": "/assets/images/hero-basic-home-care-1.jpg?v=2",
  "babysitting-childcare-safety": "/assets/images/hero-childcare-1.jpg?v=2",
  "mental-health-support-advocacy": "/assets/images/hero-mental-health-1.jpg?v=2",
  "care-older-persons-disability": "/assets/images/hero-geriatric-care-1.jpg?v=2",
  "basic-life-support-first-aid": "/assets/images/hero-life-support-1.jpg?v=2",
  "advanced-life-support": "/assets/images/hero-life-support-2.jpg?v=2",
  "advanced-first-aid": "/assets/images/hero-first-aid-1.jpg?v=2",
};

/* ─── Page ────────────────────────────────────────────────────── */

export default async function HomePage() {
  const [courses, intakeLabel] = await Promise.all([
    getPublicCourses(),
    getSetting("site.intakeEyebrow", "Now enrolling: November 2026 intake").then(
      (v) => v.replace(/^Now enrolling:\s*/i, "").trim() || "November 2026 intake"
    ),
  ]);

  return (
    <div>
      {/* Structured data for search engines */}
      <OrganizationSchema />

      {/* Hero slideshow */}
      <HomeHero intakeLabel={intakeLabel} />

      {/* ── Facts strip ─────────────────────────────────────── */}
      <div className="bg-[#F1F7F5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <ul
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y divide-border sm:divide-x lg:divide-y-0 list-none"
            aria-label="Key facts"
          >
            {FACTS.map((f, i) => (
              <li
                key={f.label}
                className="flex items-start gap-3 px-4 py-5 sm:px-6 sm:py-6"
                style={{
                  animation: `fadeUp 0.4s ${0.08 + i * 0.08}s ease-out both`,
                }}
                suppressHydrationWarning
              >
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                  <f.icon className="w-5 h-5 text-primary" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-primary leading-snug">
                  {f.label}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Courses ─────────────────────────────────────────── */}
      <section
        className="py-14 sm:py-20 lg:py-24 px-4 sm:px-6 bg-surface"
        id="courses"
        aria-label="Featured courses"
      >
        <div className="max-w-[1200px] mx-auto">
          <AnimateIn className="mb-12">
            <p className="section-eyebrow">What we offer</p>
            <h2
              className="mt-3 mb-4"
              style={{ fontSize: "clamp(1.75rem,3vw,2.5rem)" }}
            >
              Healthcare training courses
            </h2>
            <p className="text-gray-500 text-lg leading-relaxed max-w-xl">
              Hybrid classes with hands-on practicals in our
              skills lab. Taught by licensed doctors, nurses, midwives and
              other healthcare professionals. Courses
              across nursing, childcare, mental health and life
              support.
            </p>
          </AnimateIn>

          <StaggerGrid className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((c, idx) => {
              const badge = CATEGORY_BADGE[c.category] ?? CATEGORY_BADGE.OPEN;
              const img =
                COURSE_IMAGES[c.slug] ??
                c.thumbnailUrl ??
                "/assets/training-session.webp";
              const duration = c.durationMonths
                ? `${c.durationMonths} month${c.durationMonths > 1 ? "s" : ""}`
                : null;

              return (
                <article
                  key={c.slug}
                  className="bg-white rounded-2xl overflow-hidden shadow-card border border-border
                             flex flex-col group hover:shadow-card-hover hover:-translate-y-1
                             transition-all duration-200"
                >
                  <div className="relative h-52 overflow-hidden flex-shrink-0">
                    <Image
                      src={img}
                      alt={c.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(min-width:1024px) 33vw,(min-width:640px) 50vw,100vw"
                      priority={idx < 3}
                      placeholder="blur"
                      blurDataURL="data:image/webp;base64,UklGRjQAAABXRUJQVlA4ICgAAACwAQCdASoIAAUABUB8JZQCsADGJcsAAP7DbSG4Fr5/Xb0yrh0swAAA"
                    />
                    {duration && (
                      <span
                        className="absolute top-3 right-3 bg-white/95 text-primary
                                       text-xs font-bold px-2.5 py-1 rounded-full shadow-sm"
                      >
                        {duration}
                      </span>
                    )}
                  </div>
                  <div className="p-5 sm:p-6 flex flex-col flex-1">
                    <span
                      className={`self-start text-xs font-semibold px-2.5 py-0.5 rounded-full mb-3 ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                    <h3 className="text-base font-bold text-primary mb-2 leading-snug">
                      {c.title}
                    </h3>
                    <p className="text-sm text-gray-500 flex-1 leading-relaxed line-clamp-2 mb-6">
                      {c.shortDescription ?? ""}
                    </p>
                    <div className="pt-6 border-t border-border flex items-center justify-between gap-4">
                      <div>
                        {c.feeContactOnly || !c.fullFeeUgx ? (
                          <p className="text-sm font-semibold text-gray-500">
                            Fee: contact admissions
                          </p>
                        ) : (
                          <>
                            <p className="text-accent font-extrabold text-lg leading-none">
                              UGX {c.fullFeeUgx.toLocaleString()}
                            </p>
                            {c.internationalFeeUgx && (
                              <p className="text-xs text-gray-400 mt-1">
                                International students: USD {c.internationalFeeUgx.toLocaleString()}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                      <Link
                        href={`/apply?course=${c.slug}`}
                        className="inline-flex items-center gap-1.5 bg-accent hover:bg-accent-600
                                   text-white text-xs font-bold px-4 py-2.5 rounded-xl
                                   no-underline transition-colors flex-shrink-0"
                      >
                        Apply{" "}
                        <ArrowRight
                          className="w-3.5 h-3.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </StaggerGrid>

          <AnimateIn className="mt-10">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 text-primary font-semibold
                         text-sm hover:text-accent no-underline transition-colors"
            >
              View all courses{" "}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </AnimateIn>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section
        className="py-14 sm:py-20 lg:py-24 px-4 sm:px-6"
        id="how"
        aria-label="How it works"
      >
        <div className="max-w-[1200px] mx-auto">
          <AnimateIn className="mb-12">
            <p className="section-eyebrow">Simple process</p>
            <h2
              className="mt-3"
              style={{ fontSize: "clamp(1.75rem,3vw,2.5rem)" }}
            >
              Start learning in 4 steps
            </h2>
          </AnimateIn>
          <StaggerGrid className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_STEPS.map(({ n, icon: Icon, title, body }) => (
              <div
                key={n}
                className="bg-surface rounded-2xl p-5 sm:p-6 border border-border
                           hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-xs font-extrabold text-accent/70 tracking-widest">
                    {n}
                  </span>
                  <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary" aria-hidden="true" />
                  </div>
                </div>
                <h3 className="font-bold text-primary mb-2 text-base">
                  {title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">{body}</p>
              </div>
            ))}
          </StaggerGrid>
        </div>
      </section>


      {/* ── Graduates and testimonials ───────────────────────── */}
      <section
        className="py-14 sm:py-20 lg:py-24 px-4 sm:px-6"
        aria-label="Our graduates"
      >
        <div className="max-w-[1200px] mx-auto">
          <AnimateIn className="mb-12">
            <p className="section-eyebrow">Our graduates</p>
            <h2
              className="mt-3"
              style={{ fontSize: "clamp(1.75rem,3vw,2.5rem)" }}
            >
              What our students say
            </h2>
          </AnimateIn>
            <StaggerGrid className="home-testimonials-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                quote:
                  "Musawo Training Center gave me the skills and confidence to work as a caregiver. The hybrid format meant I could study and still attend the skills lab.",
                name: "Grace Namutebi",
                role: "Graduate, Basic Home Caregiver Course",
                img: "/assets/images/graduates-field.webp",
                initial: "G",
              },
              {
                quote:
                  "I was a community teacher and had no medical background. The Mental Health Support course gave me practical tools I use every day with my students.",
                name: "Samuel Okello",
                role: "Graduate, Mental Health Support and Advocacy Certificate",
                img: "/assets/images/mobile-care.webp",
                initial: "S",
              },
              {
                quote:
                  "The skills lab practicals made all the difference. I now work as a certified caregiver and am looking at opportunities abroad through the recruitment agency the centre connected me with.",
                name: "Amara Birungi",
                role: "Graduate, Medical Home Caregiver Course",
                img: "/assets/images/graduates-field.webp",
                initial: "A",
              },
            ].map((t) => (
              <blockquote
                key={t.name}
                className="bg-white rounded-2xl border border-border p-8 flex flex-col
                           hover:shadow-card-hover transition-shadow duration-200"
              >
                <div
                  className="text-5xl text-accent/20 font-serif leading-none select-none mb-4"
                  aria-hidden="true"
                >
                  &ldquo;
                </div>
                <p className="text-gray-600 text-base italic leading-[1.65] flex-1 mb-8">
                  {t.quote}
                </p>
                <footer className="flex items-center gap-4">
                  <div className="relative w-11 h-11 rounded-full overflow-hidden flex-shrink-0 bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">
                      {t.initial}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-primary text-sm">{t.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{t.role}</p>
                  </div>
                </footer>
              </blockquote>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <section
        className="py-14 sm:py-20 lg:py-24 px-4 sm:px-6 bg-surface"
        id="faq"
        aria-label="Frequently asked questions"
      >
        <div className="max-w-[760px] mx-auto">
          <AnimateIn className="mb-12">
            <p className="section-eyebrow">FAQ</p>
            <h2
              className="mt-3"
              style={{ fontSize: "clamp(1.75rem,3vw,2.5rem)" }}
            >
              Frequently asked questions
            </h2>
          </AnimateIn>
          <HomeFaq />
          <AnimateIn className="mt-10">
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 text-accent font-semibold text-sm
                         hover:text-accent-600 no-underline transition-colors"
            >
              See all frequently asked questions{" "}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </AnimateIn>
        </div>
      </section>

    </div>
  );
}
