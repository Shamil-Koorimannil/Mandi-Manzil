"use client";

import { useEffect, useRef, useState } from "react";
import type { Branch } from "@/data/branches";
import { BRANCH_PINS, DISTRICT_LABELS, KERALA_OUTLINE, KERALA_VIEWBOX } from "@/data/branchMap";
import styles from "./BranchMap.module.css";

export function BranchMap({ branches, visible, active, onActive, onSelect }: {
  branches: Branch[];
  /** Branches that match the current search; the rest are dimmed. */
  visible: Set<string>;
  /** Branch whose card or pin is being hovered. */
  active: string | null;
  onActive: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  // Drop the pins in once the map scrolls into view.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        observer.disconnect();
      }
    }, { threshold: .3 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // North to south, so the pins rain down the coast.
  const pinned = branches
    .filter((branch) => BRANCH_PINS[branch.id])
    .sort((a, b) => BRANCH_PINS[a.id][1] - BRANCH_PINS[b.id][1]);
  const activeBranch = active ? branches.find((branch) => branch.id === active) : null;

  return (
    <div ref={root} className={styles.map} data-shown={shown}>
      <svg viewBox={KERALA_VIEWBOX} role="group" aria-label="Map of Mandi Manzil branches across Kerala">
        <defs>
          <filter id="kerala-paper" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="8" />
            <feDisplacementMap in="SourceGraphic" scale="2.2" />
          </filter>
        </defs>
        <path className={styles.land} d={KERALA_OUTLINE} filter="url(#kerala-paper)" />
        <path className={styles.coast} d={KERALA_OUTLINE} pathLength={1} />

        {DISTRICT_LABELS.map((label) => {
          const count = branches.filter((branch) => (label.districts as readonly string[]).includes(branch.district)).length;
          return (
            <g key={label.name} className={styles.label}>
              <line x1={label.at[0] + 2} y1={label.at[1] - 1.6} x2={label.to[0]} y2={label.to[1]} />
              <text x={label.at[0]} y={label.at[1]} textAnchor="end">
                {label.name} <tspan>{count}</tspan>
              </text>
            </g>
          );
        })}

        {pinned.map((branch, order) => {
          const [x, y] = BRANCH_PINS[branch.id];
          const isActive = active === branch.id;
          return (
            <g
              key={branch.id}
              className={styles.pin}
              data-active={isActive}
              data-dim={!visible.has(branch.id)}
              data-soon={branch.isComingSoon ?? false}
              style={{ "--delay": `${order * 70}ms` } as React.CSSProperties}
              transform={`translate(${x} ${y})`}
              role="button"
              tabIndex={0}
              aria-label={`${branch.name}${branch.isComingSoon ? " (coming soon)" : ""}: show branch details`}
              onPointerEnter={() => onActive(branch.id)}
              onPointerLeave={() => onActive(null)}
              onFocus={() => onActive(branch.id)}
              onBlur={() => onActive(null)}
              onClick={() => onSelect(branch.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(branch.id);
                }
              }}
            >
              <g className={styles.drop}>
                <circle className={styles.pulse} r="3" />
                <circle className={styles.hit} r="5" />
                <circle className={styles.dot} r="2.3" />
              </g>
            </g>
          );
        })}
      </svg>
      <p className={styles.caption} aria-live="polite">
        {activeBranch
          ? <><strong>{activeBranch.name}</strong> {activeBranch.isComingSoon ? "· Coming soon" : `· ${activeBranch.district}`}</>
          : "Tap a pin to jump to that branch."}
      </p>
    </div>
  );
}
