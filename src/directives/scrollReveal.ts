import type { Directive } from "vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const contexts = new WeakMap<HTMLElement, gsap.Context>();

export const scrollReveal: Directive<HTMLElement> = {
  mounted(element) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const textElements = gsap.utils.toArray<HTMLElement>("h1, h2, h3, p, .eyebrow", element);
    if (!textElements.length) return;

    const context = gsap.context(() => {
      textElements.forEach((target) => {
        gsap.fromTo(
          target,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.72,
            ease: "power2.out",
            scrollTrigger: {
              trigger: target,
              start: "top 88%",
              once: true,
            },
          },
        );
      });
    }, element);

    contexts.set(element, context);
  },
  beforeUnmount(element) {
    contexts.get(element)?.revert();
    contexts.delete(element);
  },
};
