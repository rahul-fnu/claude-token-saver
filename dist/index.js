#!/usr/bin/env node
import { Command } from 'commander';
import { initCommand } from './commands/init.js';
import { auditCommand } from './commands/audit.js';
import { generateCommand } from './commands/generate.js';
import { trackCommand } from './commands/track.js';
const program = new Command();
program
    .name('claude-token-saver')
    .description('CLI tool to save Claude tokens')
    .version('1.0.0');
program
    .command('init')
    .description('Initialize claude-token-saver in the current project')
    .action(initCommand);
program
    .command('audit')
    .description('Audit the current project for token-saving opportunities')
    .action(auditCommand);
program
    .command('generate')
    .description('Generate token-saving configuration files')
    .action(generateCommand);
program
    .command('track')
    .description('Track token usage over time')
    .action(trackCommand);
program.parse();
