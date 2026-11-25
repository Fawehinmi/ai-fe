import { auth } from "@/auth";
import CoursesPreview from "@/components/landing/CoursesPreview";
import CTABanner from "@/components/landing/CTABanner";
import FAQ from "@/components/landing/FAQ";
import Features from "@/components/landing/Features";
import Footer from "@/components/landing/Footer";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Navbar from "@/components/landing/Navbar";
import Testimonials from "@/components/landing/Testimonials";
import { homePathFor } from "@/lib/routes";

export default async function LandingPage() {
  const session = await auth();
  const signedIn = Boolean(session);
  const homeHref = homePathFor(session);

  return (
    <>
      <Navbar signedIn={signedIn} homeHref={homeHref} />
      <main id="main-content">
        <Hero signedIn={signedIn} homeHref={homeHref} />
        <HowItWorks />
        <Features />
        <CoursesPreview signedIn={signedIn} />
        <Testimonials />
        <FAQ />
        <CTABanner signedIn={signedIn} homeHref={homeHref} />
      </main>
      <Footer />
    </>
  );
}
