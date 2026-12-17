import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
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
import {
  DEFAULT_LOCALE,
  getMessages,
  isLocale,
  type Locale,
} from "@/lib/i18n";
import { createPageMetadata } from "@/lib/page-metadata";

type LocalePageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({
  params,
}: LocalePageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;

  if (!isLocale(localeParam)) {
    return {};
  }

  const messages = getMessages(localeParam);

  return createPageMetadata({
    title: messages.metadata.title,
    description: messages.metadata.description,
    locale: localeParam,
    path: `/${localeParam}`,
    languages: { id: "/", [localeParam]: `/${localeParam}` },
  });
}

export default async function LocalePage({ params }: LocalePageProps) {
  const { locale: localeParam } = await params;

  if (!isLocale(localeParam)) {
    notFound();
  }

  if (localeParam === DEFAULT_LOCALE) {
    redirect("/");
  }

  return <MarketingPage locale={localeParam} />;
}

function MarketingPage({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);

  return (
    <>
      <Navbar messages={messages} locale={locale} />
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
      <Footer messages={messages} locale={locale} />
      <FloatingWhatsapp messages={messages} />
      <ServiceListJsonLd locale={locale} />
    </>
  );
}
