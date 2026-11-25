import type { PathStepStatus } from "@/components/ui/PathSteps";
import { BarChart, Compass, Flame, Gift, ListChecks, Route, type IconComponent } from "@/components/ui/icons";
import { siteConfig } from "@/lib/site-config";

/**
 * Landing page words. Edit anything here and the page updates.
 */

export const hero = {
  title: "Start from the skills you already have",
  description:
    "AI-BBI checks what you already know, unlocks the courses you're ready for, and shows the shortest path to the ones you're not.",
};

export interface HeroPathStep {
  status: PathStepStatus;
  title: string;
  detail: string;
  progress?: number;
}

/** The example learning path shown next to the headline. */
export const heroPath: { title: string; goal: string; steps: HeroPathStep[] } = {
  title: "Your path to machine learning foundations",
  goal: "Machine learning foundations",
  steps: [
    { status: "done", title: "Python basics", detail: "Verified in your skill check" },
    { status: "done", title: "Working with data in pandas", detail: "Course completed" },
    { status: "current", title: "Statistics for machine learning", detail: "Lesson 4 of 9", progress: 44 },
    { status: "locked", title: "Machine learning foundations", detail: "Unlocks when you master statistics" },
  ],
};

export const howItWorks = [
  {
    title: "Check your skills",
    description:
      "Choose the skills you already have and confirm each one with a few quick questions. Anything you pass counts as mastered.",
  },
  {
    title: "Unlock your courses",
    description:
      "Courses open as soon as you've mastered the skills they need. Locked courses show exactly what to learn first.",
  },
  {
    title: "Learn and level up",
    description:
      "Work through video and reading lessons, pass the quizzes, and earn new skills that unlock the next course.",
  },
];

export const features: { icon: IconComponent; title: string; description: string }[] = [
  {
    icon: Compass,
    title: "Skill check",
    description: "Prove what you already know during sign-up, so you never repeat material you've mastered.",
  },
  {
    icon: Route,
    title: "Prerequisite paths",
    description: "Every locked course shows the shortest sequence of courses that unlocks it.",
  },
  {
    icon: ListChecks,
    title: "Lesson quizzes",
    description: "Short quizzes check your understanding before you move on. Retake them as often as you need.",
  },
  {
    icon: BarChart,
    title: "Progress you can see",
    description: "Track each course lesson by lesson and pick up exactly where you stopped.",
  },
  {
    icon: Flame,
    title: "Daily streaks",
    description: "A streak counter that rewards showing up, so learning becomes a habit.",
  },
  {
    icon: Gift,
    title: "Referral rewards",
    description: `Share your link and earn ${siteConfig.referralRewardPercent}% of a friend's first course purchase.`,
  },
];

export interface ExampleCourse {
  level: string;
  title: string;
  description: string;
  requires: string[];
}

/** Example courses that show how prerequisites connect. Replace with your own. */
export const exampleCourses: ExampleCourse[] = [
  {
    level: "Beginner",
    title: "Python for data work",
    description: "Variables, functions and the core data structures you'll use in every AI project.",
    requires: [],
  },
  {
    level: "Intermediate",
    title: "Machine learning foundations",
    description: "Train, evaluate and improve models with scikit-learn, from linear regression to decision trees.",
    requires: ["Python basics", "Statistics for machine learning"],
  },
  {
    level: "Advanced",
    title: "Building with large language models",
    description: "Prompt design, retrieval and evaluation for applications that use LLMs.",
    requires: ["Machine learning foundations"],
  },
];

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

/**
 * Add real quotes from learners, with their permission.
 * The section stays hidden while this list is empty. Example:
 * { quote: "...", name: "First name L.", role: "What they study or do" },
 */
export const testimonials: Testimonial[] = [];

export const faqs: { question: string; answer: string }[] = [
  {
    question: "How does the skill check work?",
    answer:
      "When you sign up, you pick the skills you already have and answer a few questions for each one. Pass and the skill is marked as mastered, so any course that needs it unlocks straight away. Skip it and you start with the foundation courses.",
  },
  {
    question: "Why is a course locked?",
    answer:
      "A locked course needs skills you haven't mastered yet. Its page lists them and shows the shortest sequence of courses that teaches them.",
  },
  {
    question: "Is it free?",
    answer:
      "Creating an account is free, and some courses are free too. Paid courses show their price before you enroll, and you pay securely online.",
  },
  {
    question: "Can I learn at my own pace?",
    answer:
      "Yes. There are no deadlines. Your progress is saved after every lesson, so you can stop and pick up where you left off on any device.",
  },
  {
    question: "How do lesson quizzes work?",
    answer:
      "Some lessons end with a short quiz. If the quiz is required, you need to reach its pass mark to complete the lesson. You can retake it as many times as you like.",
  },
  {
    question: "How do referrals work?",
    answer: `Share your referral code or link from your profile. When someone you refer buys their first course, you earn ${siteConfig.referralRewardPercent}% of what they paid.`,
  },
];
