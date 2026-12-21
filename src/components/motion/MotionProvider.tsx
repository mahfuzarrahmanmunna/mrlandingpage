"use client";

import { useEffect } from "react";
import { scrollToId } from "./scroll";

/**
 * Progressive motion layer, started once the browser is idle.
 *  - Content is fully visible without JS; only elements still below the screen
 *    are hidden, then revealed with a CSS transition as they scroll in.
 *  - Lenis is downloaded only on fine-pointer desktops (native scrolling on touch).
 *  - Nothing runs when prefers-reduced-motion is set.
 */
export function MotionProvider() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    const start = () => {
      const waiting = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter(
        (el) => el.getBoundingClientRect().top > window.innerHeight,
      );
      const observer = new IntersectionObserver(
        (entries) => {
          for (const { isIntersecting, target } of entries) {
            if (!isIntersecting) continue;
            const el = target as HTMLElement;
            observer.unobserve(el);
            const done = (e: TransitionEvent) => {
              if (e.target !== el || e.propertyName !== "opacity") return;
              el.removeEventListener("transitionend", done);
              el.style.transitionDelay = "";
              delete el.dataset.revealState;
            };
            el.addEventListener("transitionend", done);
            el.style.transitionDelay = `${Number(el.dataset.revealDelay ?? 0)}s`;
            el.dataset.revealState = "in";
          }
        },
        { rootMargin: "0px 0px -10% 0px" },
      );
      for (const el of waiting) {
        el.dataset.revealState = "wait";
        observer.observe(el);
      }

      // Anchor links (#order etc.) go through one helper so Lenis/focus work together.
      const onClick = (e: MouseEvent) => {
        const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#']");
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.button !== 0) return;
        const id = a.getAttribute("href")!.slice(1);
        if (!id || !document.getElementById(id)) return;
        e.preventDefault();
        scrollToId(id, id === "order" ? { focusSelector: "input[name='name'], [data-order-focus]" } : {});
      };
      document.addEventListener("click", onClick);

      let lenis: import("lenis").default | null = null;
      if (window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches) {
        import("lenis")
          .then(({ default: Lenis }) => {
            if (disposed) return;
            lenis = new Lenis({ lerp: 0.11, smoothWheel: true, anchors: false, autoRaf: true });
            window.__mriLenis = lenis;
          })
          .catch(() => {});
      }

      // Ensure everything is visible if the user switches reduced motion on mid-session.
      const onReduceChange = () => {
        if (reduce.matches) cleanup?.();
      };
      reduce.addEventListener("change", onReduceChange);

      cleanup = () => {
        disposed = true;
        observer.disconnect();
        waiting.forEach((el) => delete el.dataset.revealState);
        document.removeEventListener("click", onClick);
        reduce.removeEventListener("change", onReduceChange);
        lenis?.destroy();
        window.__mriLenis = null;
      };
    };

    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle ? window.requestIdleCallback(start, { timeout: 1200 }) : globalThis.setTimeout(start, 300);

    return () => {
      disposed = true;
      if (hasIdle) window.cancelIdleCallback(idle as number);
      else globalThis.clearTimeout(idle as ReturnType<typeof setTimeout>);
      cleanup?.();
    };
  }, []);

  return null;
}
