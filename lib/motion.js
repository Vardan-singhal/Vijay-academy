import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/** True when the visitor has asked the OS/browser to reduce motion. */
export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Counts a numeric element up to `target` once it enters the viewport.
 * Under reduced motion the final value is rendered immediately.
 */
export function animateCount(el, target, { suffix = '', duration = 2.2, trigger } = {}) {
  const render = (value) => {
    el.textContent = `${Math.round(value)}${suffix}`;
  };

  if (prefersReducedMotion()) {
    render(target);
    return null;
  }

  const state = { value: 0 };
  render(0);

  return gsap.to(state, {
    value: target,
    duration,
    ease: 'power2.out',
    onUpdate: () => render(state.value),
    scrollTrigger: {
      trigger: trigger ?? el,
      start: 'top 80%',
      once: true,
    },
  });
}
