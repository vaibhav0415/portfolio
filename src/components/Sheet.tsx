import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface SheetProps {
  id: string;
  number: number;
  title: string;
  children: ReactNode;
}

/** One page section, labelled like a numbered engineering drawing. */
export function Sheet({ id, number, title, children }: SheetProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia?.().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(ref.current, {
          opacity: 0,
          y: 40,
          duration: 0.6,
          scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 py-14">
      <p className="font-mono text-xs tracking-widest text-highlight uppercase">
        Sheet {String(number).padStart(2, "0")}
      </p>
      <h2 id={`${id}-title`} className="mt-1 mb-8 border-b border-border pb-3 text-3xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}
