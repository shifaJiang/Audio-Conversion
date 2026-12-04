import type { Directive } from "vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

const contexts = new WeakMap<HTMLElement, gsap.Context>();

export const scrollReveal: Directive<HTMLElement> = {
  mounted(element) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const headings = gsap.utils.toArray<HTMLElement>("h1, h2, h3", element);
    const paragraphs = gsap.utils.toArray<HTMLElement>("p", element);
    const eyebrows = gsap.utils.toArray<HTMLElement>(".eyebrow", element);
    const heroNotes = gsap.utils.toArray<HTMLElement>(".hero-note span", element);
    if (!headings.length && !paragraphs.length && !eyebrows.length && !heroNotes.length) return;

    const context = gsap.context(() => {
      headings.forEach((target) => {
        const isMainHeading = target.tagName === "H1";
        const split = SplitText.create(target, {
          type: "chars",
          charsClass: "scroll-reveal-char",
          mask: "chars",
          aria: "auto",
        });

        gsap.fromTo(
          split.chars,
          {
            autoAlpha: 0,
            yPercent: 115,
            rotateX: isMainHeading ? -55 : -35,
            filter: "blur(8px)",
            transformPerspective: 600,
          },
          {
            autoAlpha: 1,
            yPercent: 0,
            rotateX: 0,
            filter: "blur(0px)",
            duration: isMainHeading ? 0.9 : 0.72,
            ease: "power4.out",
            stagger: { each: isMainHeading ? 0.035 : 0.018, from: "start" },
            scrollTrigger: {
              trigger: target,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      paragraphs.forEach((target, index) => {
        gsap.fromTo(
          target,
          {
            autoAlpha: 0,
            x: index % 2 === 0 ? -32 : 32,
            scale: 0.98,
            filter: "blur(7px)",
          },
          {
            autoAlpha: 1,
            x: 0,
            scale: 1,
            filter: "blur(0px)",
            duration: 0.78,
            ease: "power3.out",
            scrollTrigger: {
              trigger: target,
              start: "top 90%",
              once: true,
            },
          },
        );
      });

      eyebrows.forEach((target) => {
        gsap.fromTo(
          target,
          { autoAlpha: 0, x: -12, clipPath: "inset(0 100% 0 0)" },
          {
            autoAlpha: 1,
            x: 0,
            clipPath: "inset(0 0% 0 0)",
            duration: 0.68,
            ease: "power3.out",
            scrollTrigger: {
              trigger: target,
              start: "top 90%",
              once: true,
            },
          },
        );
      });

      if (heroNotes.length) {
        gsap.fromTo(
          heroNotes,
          { autoAlpha: 0, y: 12, scale: 0.94 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.52,
            ease: "back.out(1.5)",
            stagger: 0.1,
            scrollTrigger: {
              trigger: heroNotes[0],
              start: "top 92%",
              once: true,
            },
          },
        );
      }
    }, element);

    contexts.set(element, context);
  },
  beforeUnmount(element) {
    contexts.get(element)?.revert();
    contexts.delete(element);
  },
};
