import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export type TrendSentiment = "good" | "bad";
export type TrendDirection = "up" | "down";

export interface Trend {
  direction: TrendDirection;
  value: string;
  sentiment: TrendSentiment;
}

export const trendIcon = {
  up: ArrowUpRight,
  down: ArrowDownRight,
} as const;
