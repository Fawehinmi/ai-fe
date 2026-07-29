import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Features from "@/components/landing/Features";
import CoursesPreview from "@/components/landing/CoursesPreview";
import Testimonials from "@/components/landing/Testimonials";
import FAQ from "@/components/landing/FAQ";
import CTABanner from "@/components/landing/CTABanner";
import Footer from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <>
      <Navbar />

      <main>
        {/* 1 — Hero */}
        <Hero />

        {/* 2 — How it works */}
        <HowItWorks />

        {/* 3 — Features */}
        <Features />

        {/* 4 — Courses preview */}
        <CoursesPreview />

        {/* 5 — Testimonials */}
        <Testimonials />

        {/* 6 — FAQ */}
        <FAQ />

        {/* 7 — CTA Banner */}
        <CTABanner />
      </main>

      <Footer />
    </>
  );
}
