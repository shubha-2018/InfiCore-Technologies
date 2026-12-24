"use client";

import { useEffect, useRef } from "react";

/**
 * Global pointer effects (desktop / fine pointer only, disabled for reduced motion):
 * - custom dot + trailing ring cursor
 * - hover morph states (links/buttons, "View" on portfolio cards, text fields)
 * - click ripple bursts
 * - 3D tilt + spotlight coordinates on [data-tilt] cards
 * - magnetic pull on .btn / .nav-cta buttons
 */
export default function CursorFX() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduce) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    document.body.classList.add("cursor-ready");

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let rafId = null;
    let visible = false;
    let activeTilt = null;
    let magneticEl = null;

    const resetTilt = (el) => {
      if (!el) return;
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    };
    const resetMagnetic = (el) => {
      if (!el) return;
      el.style.translate = "0px 0px";
    };

    const loop = () => {
      ringX += (mouseX - ringX) * 0.55;
      ringY += (mouseY - ringY) * 0.55;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      rafId = requestAnimationFrame(loop);
    };

    const show = () => {
      if (!visible) {
        visible = true;
        document.body.classList.add("cursor-visible");
      }
    };
    const hide = () => {
      visible = false;
      document.body.classList.remove("cursor-visible");
    };

    const onPointerMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      // keep the trailing ring close to the pointer for a snappy feel
      ringX += (mouseX - ringX) * 0.35;
      ringY += (mouseY - ringY) * 0.35;
      show();

      const target = e.target instanceof Element ? e.target : null;

      const view = target && target.closest("[data-cursor='view']");
      const text = target && target.closest("input, textarea, select");
      const interactive =
        target &&
        target.closest(
          "a, button, [role='button'], .tab-btn, .filter-btn, .nav-toggle, .slider-dots button, .pricing-card"
        );

      ring.classList.toggle("view", Boolean(view));
      ring.classList.toggle("text", Boolean(text));
      ring.classList.toggle("hover", Boolean(interactive) && !view && !text);

      // ---- 3D tilt + spotlight ----
      const card = target ? target.closest("[data-tilt]") : null;
      if (activeTilt && activeTilt !== card) resetTilt(activeTilt);
      activeTilt = card;
      if (card) {
        const r = card.getBoundingClientRect();
        const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        card.style.setProperty("--ry", `${((px - 0.5) * 7).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${((0.5 - py) * 6).toFixed(2)}deg`);
      }

      // ---- Magnetic buttons ----
      const mag = target ? target.closest(".btn, .nav-cta") : null;
      if (magneticEl && magneticEl !== mag) {
        resetMagnetic(magneticEl);
        magneticEl = null;
      }
      if (mag) {
        const r = mag.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const tx = Math.max(-9, Math.min(9, dx * 0.22));
        const ty = Math.max(-9, Math.min(9, dy * 0.22));
        mag.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`;
        magneticEl = mag;
      }
    };

    const onPointerDown = (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      ring.classList.add("down");
      if (reduce) return;
      const ripple = document.createElement("span");
      ripple.className = "cursor-ripple";
      ripple.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      document.body.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 720);
    };

    const onPointerUp = () => ring.classList.remove("down");
    const onLeave = () => {
      hide();
      if (activeTilt) {
        resetTilt(activeTilt);
        activeTilt = null;
      }
      if (magneticEl) {
        resetMagnetic(magneticEl);
        magneticEl = null;
      }
    };

    rafId = requestAnimationFrame(loop);
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointerup", onPointerUp);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.body.classList.remove("cursor-ready", "cursor-visible");
      resetTilt(activeTilt);
      resetMagnetic(magneticEl);
      document.querySelectorAll(".cursor-ripple").forEach((el) => el.remove());
    };
  }, []);

  return (
    <>
      <div className="cursor-dot" ref={dotRef} aria-hidden="true"></div>
      <div className="cursor-ring" ref={ringRef} aria-hidden="true">
        <span className="cursor-label">View</span>
      </div>
    </>
  );
}
