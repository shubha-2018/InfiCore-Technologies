"use client";

import { useEffect, useRef, useState } from "react";

const CODE_LINES = [
  [
    ["c-kw", "const"],
    ["c-plain", " app = "],
    ["c-fn", "build"],
    ["c-plain", "({"],
  ],
  [
    ["c-plain", "  product: "],
    ["c-str", '"InfiCore Platform"'],
    ["c-plain", ","],
  ],
  [
    ["c-plain", "  stack: ["],
    ["c-str", '"Next.js"'],
    ["c-plain", ", "],
    ["c-str", '"Flutter"'],
    ["c-plain", ", "],
    ["c-str", '"Node.js"'],
    ["c-plain", "],"],
  ],
  [
    ["c-plain", "  deploy: "],
    ["c-fn", "automate"],
    ["c-plain", "({ "],
    ["c-kw", "region"],
    ["c-plain", ": "],
    ["c-str", '"India"'],
    ["c-plain", " })"],
  ],
  [["c-plain", "});"]],
  [["c-comment", "// secure, scalable, shipped on time"]],
  [
    ["c-kw", "await"],
    ["c-plain", " app."],
    ["c-fn", "launch"],
    ["c-plain", "();"],
  ],
];

const TOTAL_CHARS = CODE_LINES.reduce(
  (sum, line) => sum + line.reduce((n, [, text]) => n + text.length, 0),
  0
);

const clamp = (v) => Math.min(1, Math.max(0, v));
const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);

/**
 * Scroll-linked laptop that opens its lid and types code as the user scrolls.
 * Scrolling back reverses the lid and the typing.
 * mode="hero"       -> driven by the first ~380px of page scroll
 * mode="section"    -> driven by the section's position in the viewport
 */
export default function ScrollLaptop({ mode = "section", className = "" }) {
  const wrapRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = -1;

    const measure = () => {
      raf = 0;
      let next = 0;
      if (mode === "hero") {
        next = clamp(window.scrollY / 380);
      } else if (wrapRef.current) {
        const rect = wrapRef.current.getBoundingClientRect();
        const start = window.innerHeight * 0.92;
        const end = window.innerHeight * 0.24;
        next = clamp((start - rect.top) / (start - end));
      }
      if (Math.abs(next - last) > 0.004) {
        last = next;
        setProgress(next);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [mode]);

  const open = easeOut(progress / 0.38);
  const glow = clamp((progress - 0.22) / 0.2);
  const typed = clamp((progress - 0.3) / 0.7);
  const visibleChars = Math.floor(typed * TOTAL_CHARS);

  let remaining = visibleChars;
  let caretPlaced = false;
  const renderedLines = CODE_LINES.map((line, lineIndex) => {
    const tokens = [];
    for (const [cls, text] of line) {
      if (remaining <= 0) break;
      const take = Math.min(remaining, text.length);
      tokens.push(
        <span className={cls} key={`${lineIndex}-${cls}-${tokens.length}`}>
          {text.slice(0, take)}
        </span>
      );
      remaining -= take;
    }
    if (remaining <= 0 && !caretPlaced) {
      caretPlaced = true;
      tokens.push(<span className="laptop-caret" key="caret" />);
    }
    return (
      <div className="laptop-code-line" key={lineIndex}>
        {tokens.length ? tokens : "\u00A0"}
      </div>
    );
  });

  return (
    <div
      className={`laptop-scene ${mode === "hero" ? "laptop-hero" : "laptop-section"} ${className}`}
      ref={wrapRef}
      style={{ "--open": open, "--glow": glow, "--typed": typed }}
      aria-hidden="true"
    >
      <div className="laptop-aura" />
      <div className="laptop-3d">
        <div className="laptop-lid">
          <div className="laptop-face laptop-face-back">
            <img src="/logo.png" alt="" width="38" height="38" />
            <span className="laptop-lid-wordmark">InfiCore</span>
          </div>
          <div className="laptop-face laptop-face-screen">
            <div className="laptop-screen-bar">
              <div className="laptop-dots"><i /><i /><i /></div>
              <span className="laptop-tab">inficore.dev — build.ts</span>
              <span className="laptop-status">{Math.round(typed * 100)}%</span>
            </div>
            <div className="laptop-screen-body">
              <pre className="laptop-code">{renderedLines}</pre>
              <div className="laptop-scanline" />
            </div>
          </div>
        </div>
        <div className="laptop-base">
          <div className="laptop-deck">
            <div className="laptop-keyboard">
              {Array.from({ length: 4 }).map((_, row) => (
                <div className="laptop-key-row" key={row}>
                  {Array.from({ length: 12 }).map((__, key) => (
                    <span key={key} />
                  ))}
                </div>
              ))}
            </div>
            <div className="laptop-trackpad" />
          </div>
          <div className="laptop-lip" />
        </div>
      </div>
      <div className="laptop-caption">
        <span className="laptop-caption-dot" />
        {mode === "hero" ? "Scroll to watch us build" : "Scroll-driven build · live code"}
      </div>
    </div>
  );
}
