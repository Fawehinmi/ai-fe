"use client";
import { useState } from "react";
import SectionReveal from "@/components/landing/SectionReveal";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: "How does AI-BBI work?",
    answer:
      "AI-BBI combines structured video lessons with an AI tutor that's always available. After enrolling in a course, you work through bite-size modules at your own pace. The AI tutor can answer questions, explain concepts differently, and give feedback on exercises — all in plain conversational language.",
  },
  {
    question: "Is there a free plan?",
    answer:
      "Yes. You can create a free account and access a selection of introductory lessons across all subject areas with no credit card required. Paid plans unlock the full course library, the AI tutor, live Q&A sessions, and verified certificates.",
  },
  {
    question: "Can I learn at my own pace?",
    answer:
      "Absolutely. All courses are self-paced with no deadlines. You can pause, rewind, and revisit any lesson at any time. Your progress is saved automatically so you can pick up exactly where you left off, from any device.",
  },
  {
    question: "What subjects are available?",
    answer:
      "AI-BBI currently covers programming (Python, JavaScript, React), web development, data science, UI/UX design, business fundamentals, and mathematics. New courses are added each month based on student demand and instructor applications.",
  },
  {
    question: "How do I receive my certificate?",
    answer:
      "After completing all lessons in a course and passing the final assessment with a minimum score of 70%, your certificate is automatically generated. You can download it as a PDF, share it directly to LinkedIn, or embed a verification link in your portfolio.",
  },
];

/* Chevron icon */
function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`w-4 h-4 flex-shrink-0 text-slate-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function FAQItem({ item, isOpen, onToggle, index }: {
  item: FAQItem;
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}) {
  return (
    <div className="border-b border-slate-200 last:border-0">
      <button
        id={`faq-btn-${index}`}
        aria-expanded={isOpen}
        aria-controls={`faq-body-${index}`}
        className="flex items-center justify-between w-full py-5 text-left gap-4 group"
        onClick={onToggle}
      >
        <span className="text-sm font-semibold text-slate-900 group-hover:text-brand-600 transition-colors duration-150">
          {item.question}
        </span>
        <ChevronIcon open={isOpen} />
      </button>

      {/* Animated body — CSS grid-rows trick from globals.css */}
      <div
        id={`faq-body-${index}`}
        role="region"
        aria-labelledby={`faq-btn-${index}`}
        className={`faq-body ${isOpen ? "open" : ""}`}
      >
        <div className="faq-body-inner">
          <p className="text-sm text-slate-500 leading-relaxed pb-5 pr-8">{item.answer}</p>
        </div>
      </div>
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

  return (
    <section id="faq" className="py-24 bg-slate-50">
      <div className="max-w-3xl mx-auto px-6">
        {/* Heading */}
        <SectionReveal>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Frequently asked questions</h2>
            <p className="text-slate-500">
              Can&apos;t find an answer? Reach out at{" "}
              <a href="mailto:hello@ai-bbi.com" className="text-brand-600 hover:underline">
                hello@ai-bbi.com
              </a>
            </p>
          </div>
        </SectionReveal>

        {/* Accordion */}
        <SectionReveal delay={100}>
          <div className="bg-white border border-slate-200 rounded-2xl px-6 divide-y-0">
            {FAQS.map((item, i) => (
              <FAQItem
                key={item.question}
                item={item}
                index={i}
                isOpen={openIndex === i}
                onToggle={() => toggle(i)}
              />
            ))}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
