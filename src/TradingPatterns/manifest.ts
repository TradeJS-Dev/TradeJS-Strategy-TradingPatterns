import type { StrategyManifest } from "@tradejs/types";
import { tradingPatternsAiAdapter } from "./adapters";

export const tradingPatternsManifest: StrategyManifest = {
  name: "TradingPatterns",
  aiAdapter: tradingPatternsAiAdapter,
  groupedEntry(config, signal) {
    if (config.GROUPED_FLAG_SHORT !== true || signal.direction !== "SHORT")
      return;
    const context = signal.additionalIndicators?.tradingPatternsContext;
    if (
      !context ||
      typeof context !== "object" ||
      !("selectedPattern" in context) ||
      context.selectedPattern !== "Flag"
    )
      return;
    return ({ count, btcHour, breadthPct }) =>
      count >= 2 && btcHour > 0 && breadthPct > 25 ? 0.3 : null;
  },
};
