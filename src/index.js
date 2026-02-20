import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { getConfig, setConfig, isConfigured } from './config.js';
import * as api from './api.js';

const program = new Command();

function printSuccess(message) { console.log(chalk.green('✓') + ' ' + message); }
function printError(message) { console.error(chalk.red('✗') + ' ' + message); }
function printJson(data) { console.log(JSON.stringify(data, null, 2)); }
async function withSpinner(message, fn) {
  const spinner = ora(message).start();
  try { const result = await fn(); spinner.stop(); return result; }
  catch (error) { spinner.stop(); throw error; }
}
function requireAuth() {
  if (!isConfigured()) {
    printError('Not configured.');
    console.log('\nRun: firecom config set');
    process.exit(1);
  }
}

program
  .name('firecom')
  .description(chalk.bold('Fire.com CLI') + ' - Business banking from your terminal')
  .version('1.0.0');

const configCmd = program.command('config').description('Manage CLI configuration');
configCmd.command('set')
  .description('Set configuration')
  .option('--api-key <key>', 'API key')
  .option('--access-token <token>', 'Access token')
  .action((options) => {
    if (options.apiKey) { setConfig('apiKey', options.apiKey); printSuccess('API key set'); }
    if (options.accessToken) { setConfig('accessToken', options.accessToken); printSuccess('Access token set'); }
  });

configCmd.command('show')
  .description('Show current configuration')
  .action(() => {
    console.log(chalk.bold('\nFire.com CLI Configuration\n'));
    const apiKey = getConfig('apiKey');
    const accessToken = getConfig('accessToken');
    if (apiKey) console.log('API Key: ', chalk.green('*'.repeat(16)));
    if (accessToken) console.log('Access Token: ', chalk.green('*'.repeat(16)));
    console.log('');
  });


const accountsCmd = program.command('accounts').description('Manage accounts');

accountsCmd.command('list')
  .description('List command')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Processing...', () => api.list());
      if (options.json) printJson(result);
      else { printSuccess('Done'); console.log(result); }
    } catch (error) { printError(error.message); process.exit(1); }
  });

accountsCmd.command('get')
  .description('Get command')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Processing...', () => api.get());
      if (options.json) printJson(result);
      else { printSuccess('Done'); console.log(result); }
    } catch (error) { printError(error.message); process.exit(1); }
  });

accountsCmd.command('transactions')
  .description('Transactions command')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Processing...', () => api.transactions());
      if (options.json) printJson(result);
      else { printSuccess('Done'); console.log(result); }
    } catch (error) { printError(error.message); process.exit(1); }
  });


const payeesCmd = program.command('payees').description('Manage payees');

payeesCmd.command('list')
  .description('List command')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Processing...', () => api.list());
      if (options.json) printJson(result);
      else { printSuccess('Done'); console.log(result); }
    } catch (error) { printError(error.message); process.exit(1); }
  });

payeesCmd.command('create')
  .description('Create command')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Processing...', () => api.create());
      if (options.json) printJson(result);
      else { printSuccess('Done'); console.log(result); }
    } catch (error) { printError(error.message); process.exit(1); }
  });


const batchesCmd = program.command('batches').description('Manage batches');

batchesCmd.command('list')
  .description('List command')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Processing...', () => api.list());
      if (options.json) printJson(result);
      else { printSuccess('Done'); console.log(result); }
    } catch (error) { printError(error.message); process.exit(1); }
  });

batchesCmd.command('create')
  .description('Create command')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Processing...', () => api.create());
      if (options.json) printJson(result);
      else { printSuccess('Done'); console.log(result); }
    } catch (error) { printError(error.message); process.exit(1); }
  });

batchesCmd.command('add-payment')
  .description('Add-payment command')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Processing...', () => api.add_payment());
      if (options.json) printJson(result);
      else { printSuccess('Done'); console.log(result); }
    } catch (error) { printError(error.message); process.exit(1); }
  });



program.parse(process.argv);
if (process.argv.length <= 2) program.help();
