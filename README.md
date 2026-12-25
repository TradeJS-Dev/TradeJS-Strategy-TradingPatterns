# @tradejs/strategy-trading-patterns

TradingPatterns checks Diamond, Flag, Gartley, and HeadAndShoulders on the
same chart. If more than one pattern signals on a candle, the configured
priority decides which signal to use.

[See examples and configuration in the TradeJS Marketplace](https://tradejs.dev/marketplace/trading-patterns).

Use `INTERVAL: "15"` for 15-minute candles or `"60"` for hourly candles.
Hourly candles are the default. A pattern that takes the same number of
candles to form covers more time at the longer interval.

## Grouped Flag shorts

Set `GROUPED_FLAG_SHORT: true` with the hourly local AI gate to consider additional Flag shorts at 30% of the configured risk. At least two distinct symbols must qualify at the same close, BTC must have risen over the previous hour and more than 25% of the market must be up over the last 15 minutes. Hard rejections remain final. The option defaults to false. Use TradeJS `3.1.31-beta.365` or later for grouped entries. Stable `3.1.30` supports only the original mode.

## Included patterns

- [`Diamond`](https://tradejs.dev/marketplace/diamond)
- [`Flag`](https://tradejs.dev/marketplace/flag)
- [`Gartley`](https://tradejs.dev/marketplace/gartley)
- [`HeadAndShoulders`](https://tradejs.dev/marketplace/head-and-shoulders)

Every detector is evaluated on every candle so its replay state stays current.
When several patterns signal on the same candle, `TRADING_PATTERNS_PRIORITY`
selects one decision. The default order is the list above. The selected child
keeps ownership of the position and is the only child allowed to request an
early pattern exit. Stop-loss and take-profit handling remains with TradeJS.

The package imports each detector through its public strategy package. Pattern
geometry, risk plans, figures, and AI context therefore stay owned by their
source packages instead of being copied into this repository.

Disabled patterns and Bat were removed from the composition. Existing configs
must remove their toggle entries, priority entries and pattern-specific fields.
The parser rejects removed patterns rather than silently ignoring them.
The standalone child packages are unchanged by this composition cleanup.

## Install

```bash
yarn add @tradejs/strategy-trading-patterns \
  @tradejs/strategy-diamond \
  @tradejs/strategy-flag \
  @tradejs/strategy-gartley \
  @tradejs/strategy-head-and-shoulders
```

Register the package in `tradejs.config.ts`:

```ts
import { defineConfig } from "@tradejs/core/config";

export default defineConfig({
  strategies: ["@tradejs/strategy-trading-patterns"],
});
```

All detectors are enabled by default. The default directional switches from
their source packages are preserved. For example, the current
`HeadAndShoulders` default keeps its experimental inverse direction disabled.

```ts
{
  TradingPatterns: {
    INTERVAL: "60",
    TRADING_PATTERNS: {
      Diamond: {
        enable: true,
        LONG: { enable: true, minRiskRatio: 1.15 },
        SHORT: { enable: true, minRiskRatio: 1.15 }
      },
      Flag: {
        enable: true,
        LONG: { enable: true, minRiskRatio: 0.7 },
        SHORT: { enable: true, minRiskRatio: 0.5 }
      }
      // Other pattern entries are materialized from defaults.
    }
  }
}
```

Pattern-specific fields keep their existing names, such as
`DIAMOND_PIVOT_LENGTH`, `FLAG_PIVOT_RADIUS`, and
`GARTLEY_MIN_AD_RETRACEMENT_RATIO`. They can be tuned in the same `TradingPatterns`
config without changing the composition code.

Top-level `LONG.enable` and `SHORT.enable` are master switches. Their
`minRiskRatio` values are optional common floors; the default floor is `0`, so
each pattern's own directional threshold remains authoritative.

Set `HEADSHOULDERS_SHORT_RISK_MULTIPLIER: 0.5` to halve the calculated
quantity only for HeadAndShoulders SHORT entries. The default is `1`; valid
values are greater than `0` and at most `1`. The multiplier preserves the
original stop, targets, entry filters and exits. With `MAX_LOSS_VALUE: 1`,
`0.5` targets a planned risk of 0.5 USDT for these entries.

## Development

```bash
yarn install --immutable
yarn checks
```

## Runtime host contract

All `@tradejs/*` runtime packages are peer dependencies. The consuming TradeJS
Project owns their exact installed versions and package manifest, so this
package never loads hidden nested framework or strategy copies.
