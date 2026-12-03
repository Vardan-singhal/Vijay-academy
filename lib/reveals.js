import { gsap, ScrollTrigger, prefersReducedMotion } from './motion';

/**
 * Global scroll-triggered motion system.
 *
 *  .split            → heading words rise out of masks, one after another
 *  .reveal           → fades and lifts the element into view once
 *  .reveal-group     → staggers the direct children of the element
 *  .reveal-mask      → unveils the element with a clip-path wipe (and settles the image inside)
 *  .parallax         → gently drifts the child .parallax-img as you scroll
 *  [data-scrub-x]    → slides the element horizontally in step with the scroll position
 *
 * Everything is transform / opacity / clip-path based, and nothing runs when the
 * visitor prefers reduced motion (content simply stays visible).
 */
export function setupReveals(root) {
  if (!root || prefersReducedMotion()) return;

  root.querySelectorAll('.split').forEach((el) => {
    const words = el.querySelectorAll('.word-inner');
    if (!words.length) return;
    gsap.from(words, {
      yPercent: 115,
      duration: 1.1,
      ease: 'power4.out',
      stagger: 0.045,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  root.querySelectorAll('.reveal').forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      y: 34,
      duration: 1.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  root.querySelectorAll('.reveal-group').forEach((group) => {
    gsap.from(group.children, {
      opacity: 0,
      y: 28,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.1,
      scrollTrigger: { trigger: group, start: 'top 86%', once: true },
    });
  });

  root.querySelectorAll('.reveal-mask').forEach((el) => {
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top 86%', once: true },
    });
    timeline.fromTo(
      el,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' },
    );
    const img = el.querySelector('img:not(.parallax-img)');
    if (img) {
      timeline.from(img, { scale: 1.22, duration: 1.8, ease: 'power3.out', clearProps: 'transform' }, 0);
    }
  });

  root.querySelectorAll('.parallax').forEach((wrap) => {
    const img = wrap.querySelector('.parallax-img');
    if (!img) return;
    gsap.fromTo(
      img,
      { yPercent: -7 },
      {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  root.querySelectorAll('[data-scrub-x]').forEach((el) => {
    gsap.fromTo(
      el,
      { xPercent: 0 },
      {
        xPercent: Number(el.dataset.scrubX),
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      },
    );
  });

  // Recalculate trigger positions once fonts and images have settled.
  let disposed = false;
  let timer;
  const refresh = () => { if (!disposed) ScrollTrigger.refresh(); };
  if (document.readyState === 'complete') {
    timer = window.setTimeout(refresh, 250);
  } else {
    window.addEventListener('load', refresh, { once: true });
  }
  document.fonts?.ready.then(refresh).catch(() => {});
  return () => {
    disposed = true;
    window.clearTimeout(timer);
    window.removeEventListener('load', refresh);
  };
}
