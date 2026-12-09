/**
 * Structured Data (JSON-LD) components for SEO
 * Helps search engines understand the content better
 */

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Musawo Training Center",
    alternateName: "MTC",
    url: "https://www.musawo.ug",
    logo: "https://www.musawo.ug/icon.png",
    description:
      "Healthcare training institution in Uganda offering hybrid courses with hands-on practicals in nursing care, childcare, mental health support, and life support.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Lungujja",
      addressLocality: "Kampala",
      addressCountry: "UG",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+256-700-000-000",
      contactType: "Admissions",
      areaServed: "UG",
      availableLanguage: ["English"],
    },
    sameAs: [
      // Add social media profiles when available
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface CourseSchemaProps {
  name: string;
  description: string;
  provider: string;
  price: number;
  currency: string;
  duration: string;
  category: string;
  url: string;
  imageUrl?: string;
}

export function CourseSchema({
  name,
  description,
  provider,
  price,
  currency,
  duration,
  category,
  url,
  imageUrl,
}: CourseSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name,
    description,
    provider: {
      "@type": "Organization",
      name: provider,
      url: "https://www.musawo.ug",
    },
    offers: {
      "@type": "Offer",
      price,
      priceCurrency: currency,
      availability: "https://schema.org/InStock",
    },
    ...(imageUrl && { image: imageUrl }),
    educationalLevel: category,
    timeRequired: duration,
    url,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface FAQSchemaProps {
  questions: Array<{ question: string; answer: string }>;
}

export function FAQSchema({ questions }: FAQSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface BreadcrumbSchemaProps {
  items: Array<{ name: string; url: string }>;
}

export function BreadcrumbSchema({ items }: BreadcrumbSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
