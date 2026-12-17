import type { Metadata } from "next";
import { AboutCompany } from "@/components/about-company";
import { CaseStudies } from "@/components/case-studies";
import { CtaSection } from "@/components/cta-section";
import { FloatingWhatsapp } from "@/components/floating-whatsapp";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { HowWeWork } from "@/components/how-we-work";
import { Navbar } from "@/components/navbar";
import { OfferPackages } from "@/components/offer-packages";
import { Products } from "@/components/products";
import { ServiceListJsonLd } from "@/components/service-list-json-ld";
import { TrustBar } from "@/components/trust-bar";
import { WhyChooseUs } from "@/components/why-choose-us";
import { DEFAULT_LOCALE, getMessages } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/page-metadata";

const messages = getMessages(DEFAULT_LOCALE);

export const metadata: Metadata = createPageMetadata({
  title: messages.metadata.title,
  description: messages.metadata.description,
  locale: DEFAULT_LOCALE,
  path: "/",
  languages: { id: "/", en: "/en" },
});

export default function Home() {
  return (
    <>
      <Navbar messages={messages} locale={DEFAULT_LOCALE} />
      <main
        className="min-h-screen bg-[#FAF8F5] text-[#1A1A2E] outline-none"
        id="main-content"
        tabIndex={-1}
      >
        <Hero messages={messages} />
        <TrustBar messages={messages} />
        <AboutCompany messages={messages} />
        <OfferPackages messages={messages} />
        <Products messages={messages} />
        <WhyChooseUs messages={messages} />
        <HowWeWork messages={messages} />
        <CaseStudies messages={messages} />
        <CtaSection messages={messages} />
      </main>
      <Footer messages={messages} locale={DEFAULT_LOCALE} />
      <FloatingWhatsapp messages={messages} />
      <ServiceListJsonLd locale={DEFAULT_LOCALE} />
    </>
  );
}
