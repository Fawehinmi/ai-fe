import { testimonials } from "@/content/landing";

/** Hidden until real learner quotes are added in content/landing.ts. */
export default function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="scroll-mt-20 border-t border-border">
      <div className="page-width py-16 sm:py-20">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">What learners say</h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <li key={testimonial.name}>
              <figure className="flex h-full flex-col border-l-2 border-primary pl-5">
                <blockquote className="flex-1 font-reading text-base leading-relaxed text-foreground">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 text-sm">
                  <span className="block font-medium text-foreground">{testimonial.name}</span>
                  <span className="block text-muted-foreground">{testimonial.role}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
