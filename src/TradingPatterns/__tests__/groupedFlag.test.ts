import { TradingPatternsStrategyDefinition as strategy } from "../strategy";
import type { Signal } from "@tradejs/types";
const config = strategy.parseConfig({
  AI_ENABLED: true,
  AI_MODE: "gate",
  INTERVAL: "60",
  GROUPED_FLAG_SHORT: true,
  HEADSHOULDERS_SHORT_RISK_MULTIPLIER: 0.5,
});
function candidate(pattern: string): Signal {
  return {
    signalId: "id",
    symbol: "ALTUSDT",
    strategy: "TradingPatterns",
    direction: "SHORT",
    interval: "60",
    timestamp: 0,
    indicators: {},
    figures: {},
    prices: {
      currentPrice: 100,
      stopLossPrice: 105,
      takeProfitPrice: 90,
      riskRatio: 2,
    },
    additionalIndicators: {
      tradingPatternsContext: { selectedPattern: pattern },
    },
  };
}
it("opts in only on the H1 deterministic gate and preserves the existing multiplier", () => {
  expect(config.HEADSHOULDERS_SHORT_RISK_MULTIPLIER).toBe(0.5);
  expect(
    strategy.manifest.groupedEntry?.(
      strategy.parseConfig({}),
      candidate("Flag"),
    ),
  ).toBeUndefined();
  expect(() =>
    strategy.parseConfig({ GROUPED_FLAG_SHORT: true, INTERVAL: "15" }),
  ).toThrow();
  expect(() =>
    strategy.parseConfig({ GROUPED_FLAG_SHORT: true, AI_MODE: "llm" }),
  ).toThrow();
});
it("requires rising BTC, strictly more than 25 percent and two distinct symbols", () => {
  const rule = strategy.manifest.groupedEntry?.(config, candidate("Flag"));
  expect(rule).toBeDefined();
  const snapshot = { count: 2, btcHour: 0.01, breadthPct: 25.1 };
  expect(rule?.(snapshot)).toBe(0.3);
  expect(rule?.({ ...snapshot, count: 1 })).toBeNull();
  expect(rule?.({ ...snapshot, btcHour: 0 })).toBeNull();
  expect(rule?.({ ...snapshot, breadthPct: 25 })).toBeNull();
  expect(
    strategy.manifest.groupedEntry?.(config, candidate("Diamond")),
  ).toBeUndefined();
  expect(
    strategy.manifest.groupedEntry?.(config, {
      ...candidate("Flag"),
      direction: "LONG",
    }),
  ).toBeUndefined();
});
