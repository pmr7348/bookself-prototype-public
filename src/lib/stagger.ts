import type { CSSProperties } from "react";

const DURATION = {
  d1: "var(--seed-duration-d1)",
  d2: "var(--seed-duration-d2)",
  d3: "var(--seed-duration-d3)",
  d4: "var(--seed-duration-d4)",
} as const;

/** 순번(i)마다 SEED 길이 토큰 간격만큼 늦게 시작하는 애니메이션 지연 — 예: stagger(2, "d1", "d3") = d3 + 2 × d1 */
export const stagger = (i: number, step: "d1" | "d2" = "d1", base?: "d2" | "d3" | "d4"): CSSProperties => ({
  animationDelay: `calc(${base ? `${DURATION[base]} + ` : ""}${i} * ${DURATION[step]})`,
});
