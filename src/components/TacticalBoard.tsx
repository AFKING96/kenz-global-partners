import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

interface TacticalNode {
  id: string;
  code: string;
  role: string;
  remit: string;
  x: number;
  y: number;
  primary?: boolean;
}

const TACTICAL_NODES: TacticalNode[] = [
  {
    id: "ad",
    code: "AD",
    role: "Academy Director",
    remit: "Pathway alignment from youth development to first-team integration.",
    x: 88,
    y: 205,
  },
  {
    id: "hr",
    code: "HR",
    role: "Head of Recruitment",
    remit: "Scouting infrastructure, market intelligence and transfer valuation.",
    x: 158,
    y: 96,
  },
  {
    id: "td",
    code: "TD",
    role: "Technical Director",
    remit: "Playing identity, coaching methodology and performance standards.",
    x: 256,
    y: 202,
  },
  {
    id: "fo",
    code: "FO",
    role: "Football Operations",
    remit: "Governance, scheduling, player care and regulatory compliance.",
    x: 344,
    y: 98,
  },
  {
    id: "sd",
    code: "SD",
    role: "Sporting Director",
    remit: "Board-level football strategy, squad cycles and leadership accountability.",
    x: 230,
    y: 138,
    primary: true,
  },
];

export function TacticalBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string>("sd");

  const activeNode =
    TACTICAL_NODES.find((node) => node.id === selectedId) ?? TACTICAL_NODES[4];

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const paths = gsap.utils.toArray<SVGPathElement>(".tb-path");
      paths.forEach((path) => {
        const length = path.getTotalLength();
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
          opacity: 0.9,
        });
      });

      const tl = gsap.timeline({ delay: 0.25 });

      tl.from(".tb-pitch-markings", {
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
      })
        .to(
          ".tb-path",
          {
            strokeDashoffset: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: "power2.out",
          },
          "-=0.25",
        )
        .from(
          ".tb-node",
          {
            scale: 0.65,
            opacity: 0,
            transformOrigin: "center center",
            duration: 0.45,
            stagger: 0.09,
            ease: "power2.out",
          },
          "-=0.55",
        );

      gsap.to(".tb-primary-pulse", {
        scale: 1.55,
        opacity: 0,
        transformOrigin: "center center",
        duration: 2.2,
        repeat: -1,
        ease: "power1.out",
      });
    }, boardRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={boardRef}
      className="relative overflow-hidden rounded-md border border-[#C6A15B]/30 bg-[#070E1C]/90 shadow-executive backdrop-blur-md"
    >
      {/* Top Board Bar */}
      <div className="flex items-center justify-between border-b border-[#C6A15B]/20 bg-[#0B1426]/95 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-[#C2FF47]" />
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#F5F2EA]/90">
            Leadership Mandate Map
          </span>
        </div>
        <span className="rounded-sm border border-[#C6A15B]/35 bg-[#101C35] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9BC80]">
          CONFIDENTIAL
        </span>
      </div>

      {/* Architectural Football Pitch SVG */}
      <div className="relative px-3 pt-3 sm:px-5 sm:pt-4">
        <svg
          viewBox="0 0 460 280"
          role="img"
          aria-label="Football club leadership architecture tactical board showing Sporting Director, Technical Director, Head of Recruitment, Academy Director, and Football Operations alignment"
          className="h-auto w-full select-none"
        >
          <defs>
            <linearGradient id="pitchBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0B1426" />
              <stop offset="100%" stopColor="#070E1C" />
            </linearGradient>
            <pattern
              id="turfStripes"
              width="46"
              height="280"
              patternUnits="userSpaceOnUse"
            >
              <rect width="23" height="280" fill="rgba(255,255,255,0.014)" />
            </pattern>
          </defs>

          {/* Base Pitch Surface */}
          <rect
            x="10"
            y="10"
            width="440"
            height="260"
            rx="4"
            fill="url(#pitchBg)"
            stroke="rgba(198,161,91,0.22)"
            strokeWidth="1"
          />
          <rect
            x="10"
            y="10"
            width="440"
            height="260"
            rx="4"
            fill="url(#turfStripes)"
          />

          {/* Pitch Markings */}
          <g
            className="tb-pitch-markings"
            fill="none"
            stroke="rgba(245, 242, 234, 0.16)"
            strokeWidth="1.2"
          >
            {/* Outer Touchline */}
            <rect x="24" y="22" width="412" height="236" />
            {/* Halfway Line & Center Circle */}
            <line x1="230" y1="22" x2="230" y2="258" />
            <circle cx="230" cy="140" r="38" />
            <circle
              cx="230"
              cy="140"
              r="2.2"
              fill="rgba(198,161,91,0.5)"
              stroke="none"
            />

            {/* Left Penalty Area */}
            <rect x="24" y="76" width="66" height="128" />
            <rect x="24" y="106" width="24" height="68" />
            <path d="M 90 112 A 34 34 0 0 1 90 168" />

            {/* Right Penalty Area */}
            <rect x="370" y="76" width="66" height="128" />
            <rect x="412" y="106" width="24" height="68" />
            <path d="M 370 112 A 34 34 0 0 0 370 168" />

            {/* Subtle Gold Tactical Zone Bands */}
            <line
              x1="158"
              y1="22"
              x2="158"
              y2="258"
              stroke="rgba(198,161,91,0.10)"
              strokeDasharray="3 5"
            />
            <line
              x1="302"
              y1="22"
              x2="302"
              y2="258"
              stroke="rgba(198,161,91,0.10)"
              strokeDasharray="3 5"
            />
          </g>

          {/* Tactical Movement & Reporting Vectors */}
          <g fill="none" strokeLinecap="round">
            <path
              className="tb-path"
              d="M 88 205 Q 150 185 230 138"
              stroke="#C6A15B"
              strokeWidth="1.6"
              strokeOpacity="0.65"
            />
            <path
              className="tb-path"
              d="M 158 96 Q 195 104 230 138"
              stroke="#C6A15B"
              strokeWidth="1.6"
              strokeOpacity="0.7"
            />
            <path
              className="tb-path"
              d="M 230 138 Q 252 170 256 202"
              stroke="#C2FF47"
              strokeWidth="1.75"
              strokeOpacity="0.85"
            />
            <path
              className="tb-path"
              d="M 230 138 Q 290 112 344 98"
              stroke="#C6A15B"
              strokeWidth="1.6"
              strokeOpacity="0.7"
            />
            <path
              className="tb-path"
              d="M 88 205 Q 170 232 256 202"
              stroke="rgba(245,242,234,0.28)"
              strokeWidth="1.1"
            />
          </g>

          {/* Executive Position Nodes */}
          {TACTICAL_NODES.map((node) => {
            const isSelected = node.id === activeNode.id;
            const isPrimary = Boolean(node.primary);
            return (
              <g
                key={node.id}
                className="tb-node cursor-pointer"
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={`${node.role}: ${node.remit}`}
              >
                {isPrimary && (
                  <circle
                    className="tb-primary-pulse"
                    cx={node.x}
                    cy={node.y}
                    r="21"
                    fill="none"
                    stroke="#C2FF47"
                    strokeWidth="1.4"
                    strokeOpacity="0.6"
                  />
                )}

                {isSelected && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isPrimary ? 21 : 18}
                    fill="none"
                    stroke={isPrimary ? "#C2FF47" : "#D9BC80"}
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}

                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isPrimary ? 15.5 : 13}
                  fill={
                    isSelected
                      ? isPrimary
                        ? "#C2FF47"
                        : "#C6A15B"
                      : "#101C35"
                  }
                  stroke={
                    isPrimary
                      ? "#C2FF47"
                      : isSelected
                        ? "#F5F2EA"
                        : "rgba(198,161,91,0.75)"
                  }
                  strokeWidth={isPrimary ? "1.8" : "1.4"}
                />

                <text
                  x={node.x}
                  y={node.y + 3.5}
                  textAnchor="middle"
                  fill={isSelected ? "#070E1C" : "#F5F2EA"}
                  fontSize={isPrimary ? "10.5" : "9.5"}
                  fontWeight="700"
                  letterSpacing="0.06em"
                >
                  {node.code}
                </text>

                <text
                  x={node.x}
                  y={
                    node.y < 140
                      ? node.y - 19
                      : isPrimary
                        ? node.y - 22
                        : node.y + 25
                  }
                  textAnchor="middle"
                  fill={isSelected ? "#F5F2EA" : "rgba(245,242,234,0.78)"}
                  fontSize="8.5"
                  fontWeight="600"
                  letterSpacing="0.06em"
                >
                  {node.role.toUpperCase()}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Appointment Detail & Quick Selector */}
      <div className="border-t border-[#C6A15B]/20 bg-[#0B1426]/90 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "inline-flex h-5 items-center rounded-sm px-2 text-[10px] font-bold uppercase tracking-[0.1em]",
                activeNode.primary
                  ? "bg-[#C2FF47] text-[#070E1C]"
                  : "bg-[#C6A15B] text-[#070E1C]",
              )}
            >
              {activeNode.code}
            </span>
            <p className="font-display text-sm font-semibold text-[#F5F2EA]">
              {activeNode.role}
            </p>
          </div>

          <div className="flex items-center gap-1">
            {TACTICAL_NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedId(n.id)}
                className={cn(
                  "rounded-sm px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors",
                  n.id === activeNode.id
                    ? n.primary
                      ? "bg-[#C2FF47] text-[#070E1C]"
                      : "bg-[#C6A15B] text-[#070E1C]"
                    : "bg-[#101C35] text-[#F5F2EA]/65 hover:text-[#F5F2EA]",
                )}
              >
                {n.code}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#F5F2EA]/72">
          {activeNode.remit}
        </p>
      </div>
    </div>
  );
}
