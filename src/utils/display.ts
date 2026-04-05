import chalk from 'chalk';

// ── Types ──────────────────────────────────────────────────────────────────

export interface Issue {
  severity: 'critical' | 'warning' | 'info';
  message: string;
  impact?: string;
  fix?: string;
}

export interface DayStat {
  date: string; // YYYY-MM-DD or MM-DD
  tokens: number;
  sessions: number;
}

export interface ProjectStat {
  project: string;
  tokens: number;
  sessions: number;
}

export interface Stats {
  totalTokens: number;
  totalSessions: number;
  projects: ProjectStat[];
}

// ── Banner & basic formatters ──────────────────────────────────────────────

export function printBanner(): void {
  const title = '⚡ Claude Token Saver (cts)';
  const width = title.length + 4;
  const top = '┌' + '─'.repeat(width) + '┐';
  const mid = '│  ' + title + '  │';
  const bot = '└' + '─'.repeat(width) + '┘';
  console.log(chalk.cyan(top));
  console.log(chalk.cyan(mid));
  console.log(chalk.cyan(bot));
}

export function printSuccess(msg: string): void {
  console.log('  ' + chalk.green('✔') + ' ' + chalk.green(msg));
}

export function printWarning(msg: string): void {
  console.log('  ' + chalk.yellow('⚠') + ' ' + chalk.yellow(msg));
}

export function printError(msg: string): void {
  console.log('  ' + chalk.red('✖') + ' ' + chalk.red(msg));
}

export function printInfo(msg: string): void {
  console.log('  ' + chalk.blue('ℹ') + ' ' + chalk.blue(msg));
}

export function printDivider(): void {
  console.log('  ' + chalk.dim('─'.repeat(50)));
}

// ── Audit display ──────────────────────────────────────────────────────────

const SEVERITY_ORDER = ['critical', 'warning', 'info'] as const;

const SEVERITY_CONFIG: Record<Issue['severity'], { icon: string; label: string; color: chalk.Chalk }> = {
  critical: { icon: '✖', label: 'CRITICAL', color: chalk.red },
  warning:  { icon: '⚠', label: 'WARNING',  color: chalk.yellow },
  info:     { icon: 'ℹ', label: 'INFO',     color: chalk.blue },
};

export function printIssues(issues: Issue[]): void {
  if (issues.length === 0) {
    printSuccess('No issues found');
    return;
  }

  for (const severity of SEVERITY_ORDER) {
    const group = issues.filter(i => i.severity === severity);
    if (group.length === 0) continue;

    const { icon, label, color } = SEVERITY_CONFIG[severity];
    console.log('');
    console.log('  ' + color.bold(`${icon} ${label} (${group.length})`));
    printDivider();

    for (const issue of group) {
      console.log('  ' + color(`• ${issue.message}`));
      if (issue.impact) console.log('    ' + chalk.dim(`Impact: ${issue.impact}`));
      if (issue.fix)    console.log('    ' + chalk.dim(`Fix:    ${issue.fix}`));
    }
  }
}

export function printScore(issues: Issue[]): void {
  const criticals = issues.filter(i => i.severity === 'critical').length;
  const warnings  = issues.filter(i => i.severity === 'warning').length;
  const infos     = issues.filter(i => i.severity === 'info').length;

  const raw = 100 - criticals * 25 - warnings * 10 - infos * 3;
  const score = Math.max(0, raw);

  let label: string;
  let color: chalk.Chalk;
  if (score >= 90)      { label = 'Excellent';   color = chalk.green; }
  else if (score >= 70) { label = 'Good';         color = chalk.cyan; }
  else if (score >= 50) { label = 'Fair';         color = chalk.yellow; }
  else                  { label = 'Needs Work';   color = chalk.red; }

  const BAR_WIDTH = 20;
  const filled = Math.round((score / 100) * BAR_WIDTH);
  const empty  = BAR_WIDTH - filled;
  const bar    = '█'.repeat(filled) + '░'.repeat(empty);

  console.log('');
  console.log('  ' + chalk.bold('Score'));
  printDivider();
  console.log('  ' + color(`[${bar}] ${score}/100 — ${label}`));
  console.log('  ' + chalk.dim(`  ${criticals} critical · ${warnings} warning · ${infos} info`));
}

// ── Token tracker display ──────────────────────────────────────────────────

export function formatTokens(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'K';
  return String(n);
}

function trendIndicator(days: DayStat[]): string {
  if (days.length < 2) return '';
  const half = Math.floor(days.length / 2);
  const first = days.slice(0, half).reduce((s, d) => s + d.tokens, 0) / half;
  const last  = days.slice(half).reduce((s, d) => s + d.tokens, 0) / (days.length - half);
  const pct   = first === 0 ? 0 : ((last - first) / first) * 100;
  if (pct > 5)  return chalk.red('📈 Trending up');
  if (pct < -5) return chalk.green('📉 Trending down');
  return chalk.dim('➡️  Flat');
}

function asciiBar(value: number, max: number, width = 16): string {
  if (max === 0) return '░'.repeat(width);
  const filled = Math.round((value / max) * width);
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

function formatDate(raw: string): string {
  // Accept YYYY-MM-DD → MM-DD, or pass-through MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw.slice(5);
  return raw;
}

export function printStats(stats: Stats, days: DayStat[]): void {
  console.log('');
  printBanner();

  // ── Summary ──
  console.log('');
  console.log('  ' + chalk.bold('Summary'));
  printDivider();

  if (stats.totalSessions === 0) {
    printInfo('No session data available.');
  } else {
    const avg = Math.round(stats.totalTokens / stats.totalSessions);

    console.log('  ' + chalk.dim('Total tokens:') + '  ' + chalk.white(formatTokens(stats.totalTokens)));
    console.log('  ' + chalk.dim('Sessions:    ') + '  ' + chalk.white(String(stats.totalSessions)));
    console.log('  ' + chalk.dim('Avg/session: ') + '  ' + chalk.white(formatTokens(avg)));

    if (days.length > 0) {
      const sorted = [...days].sort((a, b) => b.tokens - a.tokens);
      console.log('  ' + chalk.dim('Heaviest day:') + '  ' + chalk.white(formatDate(sorted[0].date) + ' (' + formatTokens(sorted[0].tokens) + ')'));
      console.log('  ' + chalk.dim('Lightest day:') + '  ' + chalk.white(formatDate(sorted[sorted.length - 1].date) + ' (' + formatTokens(sorted[sorted.length - 1].tokens) + ')'));
    }

    if (days.length >= 2) {
      console.log('  ' + chalk.dim('Trend:       ') + '  ' + trendIndicator(days));
    }
  }

  // ── Daily breakdown ──
  if (days.length > 0) {
    console.log('');
    console.log('  ' + chalk.bold('Daily breakdown'));
    printDivider();

    const maxTokens = Math.max(...days.map(d => d.tokens));
    for (const day of days) {
      const label  = formatDate(day.date).padEnd(5);
      const bar    = asciiBar(day.tokens, maxTokens);
      const tokens = formatTokens(day.tokens).padStart(6);
      const sess   = `(${day.sessions} sess)`;
      console.log(`  ${chalk.dim(label)} [${chalk.cyan(bar)}] ${chalk.white(tokens)} ${chalk.dim(sess)}`);
    }
  }

  // ── Project breakdown ──
  if (stats.projects.length > 0) {
    console.log('');
    console.log('  ' + chalk.bold('Project breakdown'));
    printDivider();

    const header = chalk.dim('  Project'.padEnd(24) + 'Tokens'.padStart(8) + '   %'.padStart(6) + 'Sessions'.padStart(10));
    console.log(header);

    for (const p of stats.projects) {
      const pct = stats.totalTokens > 0
        ? ((p.tokens / stats.totalTokens) * 100).toFixed(1)
        : '0.0';
      const name    = p.project.padEnd(22);
      const tokens  = formatTokens(p.tokens).padStart(8);
      const pctStr  = (pct + '%').padStart(5);
      const sessions = String(p.sessions).padStart(9);
      console.log(`  ${chalk.white(name)}${chalk.cyan(tokens)} ${chalk.dim(pctStr)}${chalk.dim(sessions)}`);
    }
  }

  // ── Smart tips ──
  const tips: string[] = [];

  if (stats.totalSessions > 0) {
    const avg = stats.totalTokens / stats.totalSessions;
    if (avg > 50_000) {
      tips.push('High avg token usage detected — consider running `cts compact` to compress context.');
    }
  }

  if (days.length >= 2) {
    const half  = Math.floor(days.length / 2);
    const first = days.slice(0, half).reduce((s, d) => s + d.tokens, 0) / half;
    const last  = days.slice(half).reduce((s, d) => s + d.tokens, 0) / (days.length - half);
    const pct   = first === 0 ? 0 : ((last - first) / first) * 100;
    if (pct > 5) {
      tips.push('Usage is trending up — switch to an aggressive preset to reduce token spend.');
    }
  }

  if (tips.length > 0) {
    console.log('');
    console.log('  ' + chalk.bold('Tips'));
    printDivider();
    for (const tip of tips) {
      console.log('  ' + chalk.yellow('💡') + ' ' + chalk.dim(tip));
    }
  }

  console.log('');
}
