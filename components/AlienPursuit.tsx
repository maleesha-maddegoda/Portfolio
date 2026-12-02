"use client";

import { useEffect, useRef, useId, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";

const CONVOY_W = 440;
const CONVOY_H = 115;
const SPEED = 95;

/**
 * Animated Alien Spacecraft Pursuit Footer
 * Theme-aware across Dark & Light modes and pauses off-screen via IntersectionObserver.
 */
export default function AlienPursuit() {
  const trackRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const { theme } = useTheme();
  const id = useId();

  const isLight = theme === "light";
  const accent = isLight ? "#397A32" : "#A3E887";
  const accentSoft = isLight ? "#4D9140" : "#76BD63";
  const hullFill = isLight ? "#FFFFFF" : "#0D120E";
  const cockpitFill = isLight ? "#EEF2EB" : "#111811";
  const suitFill = isLight ? "#152015" : "#080B09";
  const highlightStroke = isLight ? "#152015" : "#F4F7F2";
  const laserLead = isLight ? "#397A32" : "#F4F7F2";
  const glowFilter = isLight ? undefined : `url(#${id}-glow)`;
  const intenseGlowFilter = isLight ? undefined : `url(#${id}-glow-intense)`;

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(t);
    }

    const observer = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.01 }
    );
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateDuration = () => {
      const duration = (window.innerWidth + CONVOY_W) / SPEED;
      el.style.setProperty("--pursuit-duration", `${duration}s`);
    };
    updateDuration();
    window.addEventListener("resize", updateDuration);
    return () => window.removeEventListener("resize", updateDuration);
  }, []);

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className={`pursuit-strip-track border-t border-[var(--border-color)] select-none pointer-events-none ${
        inView ? "" : "pursuit-paused"
      }`}
    >
      {/* ── Fixed Full-Width Planetary Horizon Line ── */}
      <div className="absolute inset-x-0 bottom-[14px] h-[2px] bg-[var(--accent)] z-0" />
      <div className="absolute inset-x-0 bottom-0 h-[14px] bg-[var(--bg-primary)] z-0" />

      {/* Subtle terrain crater ticks along the horizon */}
      <div className="absolute inset-x-0 bottom-[14px] flex justify-around opacity-35 pointer-events-none">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className="text-[var(--accent)] text-[10px] font-mono select-none">
            {i % 2 === 0 ? "◈" : "+"}
          </span>
        ))}
      </div>

      {/* ── Traversing Convoy ── */}
      <div
        ref={containerRef}
        className="pursuit-convoy pointer-events-auto"
        style={{ width: CONVOY_W, height: CONVOY_H }}
      >
        <svg viewBox="0 0 440 115" className="w-full h-full block overflow-visible">
          <defs>
            <filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id={`${id}-glow-intense`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.5" result="blur1" />
              <feGaussianBlur stdDeviation="1.5" result="blur2" />
              <feMerge>
                <feMergeNode in="blur1" />
                <feMergeNode in="blur2" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <linearGradient id={`${id}-laser`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={laserLead} />
              <stop offset="50%" stopColor={accent} />
              <stop offset="100%" stopColor={accentSoft} stopOpacity="0.25" />
            </linearGradient>

            <linearGradient id={`${id}-thruster`} x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor={laserLead} />
              <stop offset="40%" stopColor={accent} />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>

            <radialGradient id={`${id}-blast`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={laserLead} />
              <stop offset="45%" stopColor={accent} />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>

          {/* SPACECRAFT WITH ALIEN SHOOTER */}
          <g style={{ animation: "ship-flight-hover 3s ease-in-out infinite" }}>
            <polygon
              points="38,62 38,68 12,65"
              fill={`url(#${id}-thruster)`}
              style={{ animation: "ship-thruster-pulse 0.22s ease-in-out infinite alternate", transformOrigin: "38px 65px" }}
            />
            <circle cx="22" cy="65" r="2.5" fill="none" stroke={accent} strokeWidth="0.8" opacity="0.6" />
            <circle cx="14" cy="65" r="3.2" fill="none" stroke={accentSoft} strokeWidth="0.5" opacity="0.4" />

            <g>
              <polygon
                points="40,65 75,52 135,52 170,65 145,74 65,74"
                fill={hullFill}
                stroke={accent}
                strokeWidth="1.5"
                strokeLinejoin="round"
                filter={glowFilter}
              />
              <path
                d="M75 52 L135 52 L168 65"
                fill="none"
                stroke={highlightStroke}
                strokeWidth="1"
                strokeLinecap="round"
              />
              <circle cx="70" cy="64" r="1.4" fill={accent} />
              <circle cx="85" cy="64" r="1.4" fill={highlightStroke} />
              <circle cx="105" cy="64" r="1.4" fill={accent} />
              <circle cx="125" cy="64" r="1.4" fill={highlightStroke} />
              <circle cx="140" cy="64" r="1.4" fill={accent} />
              <ellipse cx="108" cy="51" rx="20" ry="5" fill={cockpitFill} stroke={accent} strokeWidth="1.3" />
            </g>

            {/* ALIEN */}
            <g transform="translate(108, 48)">
              <path d="M-8 2 Q0 0 8 2 L9 6 L-9 6 Z" fill={hullFill} stroke={accentSoft} strokeWidth="1" />
              <ellipse cx="0" cy="-8" rx="7" ry="8" fill={hullFill} stroke={accent} strokeWidth="1.3" filter={glowFilter} />
              <ellipse cx="-2.8" cy="-8" rx="2.4" ry="1.3" transform="rotate(-18 -2.8 -8)" fill={highlightStroke} />
              <circle cx="-2.6" cy="-8" r="0.8" fill={accent} />
              <ellipse cx="2.8" cy="-8" rx="2.4" ry="1.3" transform="rotate(18 2.8 -8)" fill={highlightStroke} />
              <circle cx="3" cy="-8" r="0.8" fill={accent} />
              <circle cx="-12" cy="2" r="1.8" fill={accent} />

              <g style={{ animation: "alien-gun-recoil 3.5s ease-out infinite", transformOrigin: "4px -3px" }}>
                <line x1="4" y1="-3" x2="16" y2="1" stroke={hullFill} strokeWidth="3" strokeLinecap="round" />
                <line x1="4" y1="-3" x2="16" y2="1" stroke={accentSoft} strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="16" cy="1" r="2.2" fill={accent} />
                <g transform="translate(16, 1)">
                  <rect x="0" y="-3" width="12" height="4.5" rx="1" fill={cockpitFill} stroke={accent} strokeWidth="1" />
                  <rect x="3" y="-2" width="5" height="2.5" rx="0.5" fill={accent} />
                  <line x1="12" y1="-1" x2="20" y2="0" stroke={highlightStroke} strokeWidth="1.8" strokeLinecap="round" />
                  <line x1="4" y1="-4.5" x2="10" y2="-4" stroke={accentSoft} strokeWidth="1" />
                  <circle
                    cx="22"
                    cy="0"
                    r="4"
                    fill={laserLead}
                    filter={intenseGlowFilter}
                    style={{ animation: "gun-muzzle-flash 3.5s ease-in-out infinite" }}
                  />
                </g>
              </g>
            </g>
          </g>

          {/* LASER SHOTS */}
          <g style={{ animation: "laser-shot-1 3.5s linear infinite", transformOrigin: "145px 49px" }}>
            <line x1="135" y1="46" x2="155" y2="53" stroke={`url(#${id}-laser)`} strokeWidth="3.4" strokeLinecap="round" filter={intenseGlowFilter} />
            <line x1="147" y1="50" x2="157" y2="53.5" stroke={laserLead} strokeWidth="1.8" strokeLinecap="round" />
          </g>
          <g style={{ animation: "laser-shot-2 3.5s linear infinite", transformOrigin: "145px 49px" }}>
            <line x1="135" y1="46" x2="155" y2="53" stroke={`url(#${id}-laser)`} strokeWidth="3.4" strokeLinecap="round" filter={intenseGlowFilter} />
            <line x1="147" y1="50" x2="157" y2="53.5" stroke={laserLead} strokeWidth="1.8" strokeLinecap="round" />
          </g>

          {/* IMPACTS */}
          <g transform="translate(286, 84)" style={{ animation: "impact-burst-1 3.5s ease-out infinite", transformOrigin: "286px 84px" }}>
            <circle cx="0" cy="0" r="10" fill={`url(#${id}-blast)`} filter={intenseGlowFilter} />
            <circle cx="0" cy="0" r="16" fill="none" stroke={accent} strokeWidth="1.8" />
            <line x1="0" y1="0" x2="-8" y2="-10" stroke={highlightStroke} strokeWidth="1.4" strokeLinecap="round" />
            <line x1="0" y1="0" x2="6" y2="-12" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
            <line x1="0" y1="0" x2="-10" y2="4" stroke={accentSoft} strokeWidth="1.4" strokeLinecap="round" />
            <line x1="0" y1="0" x2="8" y2="8" stroke={highlightStroke} strokeWidth="1.4" strokeLinecap="round" />
          </g>
          <g transform="translate(286, 84)" style={{ animation: "impact-burst-2 3.5s ease-out infinite", transformOrigin: "286px 84px" }}>
            <circle cx="0" cy="0" r="11" fill={`url(#${id}-blast)`} filter={intenseGlowFilter} />
            <circle cx="0" cy="0" r="18" fill="none" stroke={accent} strokeWidth="2" />
            <line x1="0" y1="0" x2="-9" y2="-11" stroke={highlightStroke} strokeWidth="1.5" strokeLinecap="round" />
            <line x1="0" y1="0" x2="7" y2="-13" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
            <line x1="0" y1="0" x2="-12" y2="5" stroke={accentSoft} strokeWidth="1.5" strokeLinecap="round" />
            <line x1="0" y1="0" x2="9" y2="9" stroke={highlightStroke} strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* RUNNING HUMAN EXPLORER */}
          <g transform="translate(280, 0)" style={{ animation: "runner-bump-cycle 3.5s ease-in-out infinite", transformOrigin: "295px 105px" }}>
            <g style={{ animation: "runner-arm-back 0.44s ease-in-out infinite", transformOrigin: "295px 82px" }}>
              <line x1="295" y1="82" x2="286" y2="89" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
              <line x1="286" y1="89" x2="292" y2="95" stroke={highlightStroke} strokeWidth="2" strokeLinecap="round" />
            </g>

            <g style={{ animation: "runner-leg-back 0.44s ease-in-out infinite", transformOrigin: "294px 94px" }}>
              <line x1="294" y1="94" x2="284" y2="102" stroke={cockpitFill} strokeWidth="3.2" strokeLinecap="round" />
              <line x1="294" y1="94" x2="284" y2="102" stroke={accentSoft} strokeWidth="2" strokeLinecap="round" />
              <line x1="284" y1="102" x2="278" y2="110" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
              <line x1="278" y1="110" x2="283" y2="110" stroke={highlightStroke} strokeWidth="2.2" strokeLinecap="round" />
            </g>

            <rect x="285" y="78" width="6" height="13" rx="1.5" fill={hullFill} stroke={accent} strokeWidth="1.2" filter={glowFilter} />
            <circle cx="288" cy="81" r="1" fill={highlightStroke} />
            <circle cx="288" cy="85" r="1" fill={accent} />

            <polygon points="293,76 300,76 298,94 292,94" fill={suitFill} stroke={highlightStroke} strokeWidth="1.4" strokeLinejoin="round" />
            <line x1="294" y1="82" x2="299" y2="82" stroke={accent} strokeWidth="1" />
            <line x1="294" y1="86" x2="298" y2="86" stroke={accentSoft} strokeWidth="1" />

            <circle cx="298" cy="70" r="7" fill={hullFill} stroke={accent} strokeWidth="1.4" />
            <path d="M297 65 Q303 66 304 70 Q303 74 298 75 Z" fill={accent} filter={glowFilter} opacity="0.9" />
            <path d="M299 67 Q302 68 302 71" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />

            <g style={{ animation: "runner-leg-front 0.44s ease-in-out infinite", transformOrigin: "296px 94px" }}>
              <line x1="296" y1="94" x2="304" y2="101" stroke={cockpitFill} strokeWidth="3.4" strokeLinecap="round" />
              <line x1="296" y1="94" x2="304" y2="101" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
              <line x1="304" y1="101" x2="300" y2="110" stroke={highlightStroke} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="300" y1="110" x2="306" y2="110" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            </g>

            <g style={{ animation: "runner-arm-front 0.44s ease-in-out infinite", transformOrigin: "297px 82px" }}>
              <line x1="297" y1="82" x2="305" y2="87" stroke={highlightStroke} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="305" y1="87" x2="299" y2="93" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
