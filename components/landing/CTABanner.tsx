import Link from "next/link";

export default function CTABanner() {
  return (
    <section className="py-24 bg-brand-600">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
          Ready to start learning?
        </h2>
        <p className="text-brand-100 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
          Join 12,000+ students already building real skills on AI-BBI.
          Your first lessons are completely free.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            id="cta-create-account"
            href="/signup"
            className="px-8 py-3.5 bg-white hover:bg-brand-50 text-brand-700 font-semibold rounded-xl transition-colors duration-150 text-sm"
          >
            Create free account
          </Link>
          <Link
            id="cta-browse-courses"
            href="/courses"
            className="px-8 py-3.5 border border-brand-400 hover:border-white text-white font-semibold rounded-xl transition-colors duration-150 text-sm"
          >
            Browse courses
          </Link>
        </div>
      </div>
    </section>
  );
}
