import Link from "next/link";
import BrandLogo from "@/components/landing/BrandLogo";

const FOOTER_LINKS = [
  {
    heading: "Platform",
    links: [
      { label: "Browse Courses", href: "/courses" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "My Profile", href: "/profile" },
      { label: "Payments", href: "/payments" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "mailto:hello@ai-bbi.com" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
      { label: "Cookie Policy", href: "#" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 pt-16 pb-10">
      <div className="max-w-6xl mx-auto px-6">
        {/* Top grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-12">
          {/* Brand column */}
          <div className="col-span-2">
            <BrandLogo className="mb-4" />
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
              The AI-powered learning platform for students who want to build real, lasting skills.
            </p>
          </div>

          {/* Link columns */}
          {FOOTER_LINKS.map((col) => (
            <div key={col.heading}>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-5">
                {col.heading}
              </h4>
              <ul className="space-y-3">
                {col.links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm text-slate-500 hover:text-slate-900 transition-colors duration-150"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} AI-BBI. All rights reserved.
          </p>
          <p className="text-xs text-slate-400">
            Built for students who mean business.
          </p>
        </div>
      </div>
    </footer>
  );
}
