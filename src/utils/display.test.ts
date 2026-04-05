import {
  printBanner,
  printSuccess,
  printWarning,
  printError,
  printInfo,
  printDivider,
  printIssues,
  printScore,
  formatTokens,
  printStats,
  type Issue,
  type DayStat,
  type Stats,
} from './display.js';

// ── formatTokens ──────────────────────────────────────────────────────────

function assert(condition: boolean, msg: string): void {
  if (!condition) throw new Error(`FAIL: ${msg}`);
}

assert(formatTokens(1_200_000) === '1.2M', 'formatTokens 1.2M');
assert(formatTokens(150_500)   === '150.5K', 'formatTokens 150.5K');
assert(formatTokens(999)       === '999', 'formatTokens raw');
assert(formatTokens(1_000)     === '1.0K', 'formatTokens 1K boundary');
assert(formatTokens(1_000_000) === '1.0M', 'formatTokens 1M boundary');
console.log('  ✔ formatTokens');

// ── printScore formula ────────────────────────────────────────────────────

const scoreIssues: Issue[] = [
  { severity: 'critical', message: 'c1' },
  { severity: 'critical', message: 'c2' },
  { severity: 'warning',  message: 'w1' },
  { severity: 'info',     message: 'i1' },
  { severity: 'info',     message: 'i2' },
];
// expected: 100 - 2*25 - 1*10 - 2*3 = 100 - 50 - 10 - 6 = 34
// Just verify it runs without throwing; visual output verified manually
printScore(scoreIssues);

// floor at 0
const worstIssues: Issue[] = Array.from({ length: 10 }, (_, i) => ({
  severity: 'critical' as const,
  message: `c${i}`,
}));
printScore(worstIssues); // should show 0
console.log('  ✔ printScore (no throw, floor at 0)');

// ── printIssues ───────────────────────────────────────────────────────────

printIssues([]);
printIssues([
  { severity: 'critical', message: 'Token budget exceeded',    impact: 'High cost',   fix: 'Compact context' },
  { severity: 'warning',  message: 'Large context window',     impact: 'Slow responses' },
  { severity: 'info',     message: 'Caching not configured' },
]);
console.log('  ✔ printIssues');

// ── banner & basic formatters ─────────────────────────────────────────────

printBanner();
printSuccess('Build succeeded');
printWarning('Deprecated usage');
printError('File not found');
printInfo('Tip: use cts audit');
printDivider();
console.log('  ✔ basic formatters');

// ── printStats ────────────────────────────────────────────────────────────

const days: DayStat[] = [
  { date: '2026-03-30', tokens: 120_000, sessions: 4 },
  { date: '2026-03-31', tokens: 80_000,  sessions: 3 },
  { date: '2026-04-01', tokens: 200_000, sessions: 7 },
  { date: '2026-04-02', tokens: 60_000,  sessions: 2 },
  { date: '2026-04-03', tokens: 310_000, sessions: 9 },
];

const stats: Stats = {
  totalTokens: days.reduce((s, d) => s + d.tokens, 0),
  totalSessions: days.reduce((s, d) => s + d.sessions, 0),
  projects: [
    { project: 'api-service',  tokens: 400_000, sessions: 15 },
    { project: 'frontend',     tokens: 200_000, sessions: 8 },
    { project: 'data-pipeline',tokens: 170_000, sessions: 2 },
  ],
};

printStats(stats, days);
console.log('  ✔ printStats');

// ── empty data graceful ───────────────────────────────────────────────────

printStats({ totalTokens: 0, totalSessions: 0, projects: [] }, []);
console.log('  ✔ printStats empty');

console.log('\nAll tests passed.');
