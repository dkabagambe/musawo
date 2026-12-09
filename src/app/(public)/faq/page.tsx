/**
 * FAQ page - server component wrapper so we can fetch contact info
 * and pass the WhatsApp URL down to the client accordion.
 */
import PageHero from "@/components/public/PageHero";

export const revalidate = 3600; // static content - cache 1 hour
import { getContactInfo } from "@/lib/contact";
import FaqContent from "./FaqContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ)",
  description:
    "Frequently asked questions about Musawo Training Center healthcare courses, fees, payment options, certificates, admissions process, and more. Get answers to common questions about our hybrid training programs.",
  keywords:
    "Musawo FAQ, healthcare training questions Uganda, course fees questions, payment options Uganda, certificate questions, caregiver training FAQ",
  openGraph: {
    title: "FAQ - Musawo Training Center",
    description:
      "Frequently asked questions about our healthcare training courses, fees, payments and certificates.",
    url: "https://www.musawo.ug/faq",
    images: [
      {
        url: "/assets/community-outreach.webp",
        width: 1200,
        height: 630,
        alt: "Musawo Training Center FAQ",
      },
    ],
  },
  alternates: {
    canonical: "/faq",
  },
};

export default async function FaqPage() {
  const contact = await getContactInfo();
  return (
    <div className="bg-surface">
      <PageHero
        image="/assets/community-outreach.webp"
        imageAlt="ADFA community outreach event in Uganda"
        title="Frequently Asked Questions"
        description="Everything you need to know about our courses, payments, and certificates."
        breadcrumbs={[{ label: "FAQ" }]}
        boxSide="right"
        objectPosition="left center"
      />
      <FaqContent whatsappUrl={contact.whatsappUrl} />
    </div>
  );
}
