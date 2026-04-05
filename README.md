# Display utilities: terminal formatting, charts, and score rendering

## Overview

Build `src/utils/display.ts` — terminal formatting helpers for all commands.

## Requirements

### Banner & basic formatters

* `printBanner()` — ASCII box with "⚡ Claude Token Saver (cts)"
* `printSuccess(msg)` — green ✔ prefix
* `printWarning(msg)` — yellow ⚠ prefix
* `printError(msg)` — red ✖ prefix
* `printInfo(msg)` — blue ℹ prefix
* `printDivider()` — dim 50-char line

### Audit display

* `printIssues(issues)` — group by severity (critical → warning → info), show icon, message, impact, fix for each
* `printScore(issues)` — compute score: `100 - (criticals * 25) - (warnings * 10) - (infos * 3)`, min 0. Color-coded label (Excellent/Good/Fair/Needs Work). ASCII bar chart `[████░░░░]`

### Token tracker display

* `formatTokens(n)` — format as 1.2M, 150.5K, or raw number
* `printStats(stats, days)` — full dashboard:
  * Summary: total tokens, sessions, avg/session, heaviest, lightest
  * Trend indicator: 📈 (up/red), 📉 (down/green), ➡️ (flat)
  * Daily breakdown: ASCII bar chart per day `MM-DD [████░░░░] 150K (3 sess)`
  * Project breakdown: table with project, tokens, percentage, sessions
  * Smart tips based on patterns (high avg → suggest compacting, trend up → suggest aggressive preset)

### Formatting rules

* All output indented 2 spaces for clean terminal look
* Use chalk for all colors (no raw ANSI)
* Graceful fallback when no data exists

## Acceptance criteria

* All print functions produce styled terminal output
* Score formula: 100 - criticals*25 - warnings*10 - infos\*3
* Stats dashboard renders correctly with sample data
* Handles empty data gracefully
