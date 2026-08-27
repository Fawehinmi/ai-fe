import Link from "next/link";
import SectionReveal from "@/components/landing/SectionReveal";

type Level = "Beginner" | "Intermediate" | "Advanced";

interface Course {
  title: string;
  level: Level;
  duration: string;
  lessons: number;
  description: string;
  topics: string[];
}

const LEVEL_STYLES: Record<Level, string> = {
  Beginner: "text-emerald-700 bg-emerald-50 border-emerald-200",
  Intermediate: "text-brand-700 bg-brand-50 border-brand-200",
  Advanced: "text-indigo-700 bg-indigo-50 border-indigo-200",
};

const COURSES: Course[] = [
  {
    title: "AI Fundamentals",
    level: "Beginner",
    duration: "10 hrs",
    lessons: 20,
    description:
      "Demystify artificial intelligence from the ground up. Learn how AI systems think, make decisions, and learn from data — no prior experience required.",
    topics: ["What is AI?", "Neural Networks", "AI Ethics", "Real-world AI"],
  },
  {
    title: "Machine Learning with Python",
    level: "Intermediate",
    duration: "22 hrs",
    lessons: 40,
    description:
      "Build and train machine learning models using scikit-learn and TensorFlow. Go from raw data to production-ready predictions through practical, project-driven lessons.",
    topics: ["Supervised Learning", "Model Evaluation", "Feature Engineering", "Deep Learning"],
  },
  {
    title: "LLMs & Prompt Engineering",
    level: "Advanced",
    duration: "18 hrs",
    lessons: 34,
    description:
      "Master the art of working with large language models. Learn advanced prompting strategies, fine-tuning techniques, and how to build AI-powered applications with GPT and open-source LLMs.",
    topics: ["Prompt Design", "RAG Systems", "Fine-tuning", "AI Agents"],
  },
];

/* Clock icon */
function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

/* List icon */
function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

export default function CoursesPreview() {
  return (
    <section id="courses" className="py-24 bg-slate-50">
      <div className="max-w-6xl mx-auto px-6">
        {/* Heading */}
        <SectionReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-3">Popular courses</h2>
              <p className="text-slate-500 max-w-md">
                A sample of what&apos;s waiting in the full library.
              </p>
            </div>
            <Link
              href="/courses"
              className="text-sm font-semibold text-brand-600 hover:text-brand-700 transition-colors whitespace-nowrap"
            >
              Browse all courses &rarr;
            </Link>
          </div>
        </SectionReveal>

        {/* Course cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {COURSES.map((course, i) => (
            <SectionReveal key={course.title} delay={i * 90}>
              <article className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col h-full hover:border-slate-300 transition-colors duration-200">
                {/* Card header */}
                <div className="p-6 border-b border-slate-100">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${LEVEL_STYLES[course.level]}`}
                    >
                      {course.level}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 leading-snug">
                    {course.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed line-clamp-3">
                    {course.description}
                  </p>
                </div>

                {/* Meta + topics */}
                <div className="p-6 flex flex-col gap-4 flex-1">
                  {/* Duration & lessons */}
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <ClockIcon />
                      {course.duration}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <ListIcon />
                      {course.lessons} lessons
                    </span>
                  </div>

                  {/* Topic tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {course.topics.map((t) => (
                      <span
                        key={t}
                        className="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Enroll CTA */}
                  <div className="mt-auto pt-2">
                    <Link
                      href="/signup"
                      id={`enroll-${course.title.replace(/\s+/g, "-").toLowerCase()}`}
                      className="block w-full text-center py-2.5 text-sm font-semibold border border-brand-600 text-brand-600 hover:bg-brand-600 hover:text-white rounded-lg transition-colors duration-150"
                    >
                      Enroll now
                    </Link>
                  </div>
                </div>
              </article>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
