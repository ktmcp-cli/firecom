import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { getConfig, setConfig, isConfigured } from './config.js';
import {
  listAccounts, getAccount, getAccountBalance,
  listTransactions, listPendingTransactions,
  listPayees, getPayee,
  sendPayment, listPaymentBatches, createPaymentBatch, getBatch, submitBatch, cancelBatch,
  listDirectDebits, getDirectDebit, cancelDirectDebit,
  listWebhooks
} from './api.js';

const program = new Command();

function printSuccess(message) { console.log(chalk.green('✓') + ' ' + message); }
function printError(message) { console.error(chalk.red('✗') + ' ' + message); }
function printJson(data) { console.log(JSON.stringify(data, null, 2)); }

function printTable(data, columns) {
  if (!data || data.length === 0) { console.log(chalk.yellow('No results found.')); return; }
  const widths = {};
  columns.forEach(col => {
    widths[col.key] = col.label.length;
    data.forEach(row => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      if (val.length > widths[col.key]) widths[col.key] = val.length;
    });
    widths[col.key] = Math.min(widths[col.key], 40);
  });
  const header = columns.map(col => col.label.padEnd(widths[col.key])).join('  ');
  console.log(chalk.bold(chalk.cyan(header)));
  console.log(chalk.dim('─'.repeat(header.length)));
  data.forEach(row => {
    const line = columns.map(col => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      return val.substring(0, widths[col.key]).padEnd(widths[col.key]);
    }).join('  ');
    console.log(line);
  });
  console.log(chalk.dim(`\n${data.length} result(s)`));
}

async function withSpinner(message, fn) {
  const spinner = ora(message).start();
  try {
    const result = await fn();
    spinner.stop();
    return result;
  } catch (error) {
    spinner.stop();
    throw error;
  }
}

function requireAuth() {
  if (!isConfigured()) {
    printError('Fire API key not configured.');
    console.log('\nRun: ' + chalk.cyan('firecom config set --api-key <key>'));
    console.log('Get your key at: ' + chalk.cyan('https://fire.com'));
    process.exit(1);
  }
}

function fmtAmount(amount, currency) {
  if (amount === undefined || amount === null) return '';
  return `${currency || ''} ${(amount / 100).toFixed(2)}`;
}

program
  .name('firecom')
  .description(chalk.bold('Fire CLI') + ' - Fire Financial Services business banking from your terminal')
  .version('1.0.0');

// ============================================================
// CONFIG
// ============================================================

const configCmd = program.command('config').description('Manage CLI configuration');

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--api-key <key>', 'Fire API key')
  .action((options) => {
    if (options.apiKey) {
      setConfig('apiKey', options.apiKey);
      printSuccess('API key saved');
    } else {
      printError('No options provided. Use --api-key');
    }
  });

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const apiKey = getConfig('apiKey');
    console.log(chalk.bold('\nFire CLI Configuration\n'));
    console.log('API Key: ', apiKey ? chalk.green(apiKey.substring(0, 10) + '...') : chalk.red('not set'));
    console.log('');
  });

// ============================================================
// ACCOUNTS
// ============================================================

const accountsCmd = program.command('accounts').description('Manage business accounts');

accountsCmd
  .command('list')
  .description('List all accounts')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Fetching accounts...', () => listAccounts());
      const accounts = result.accounts || result || [];
      if (options.json) { printJson(accounts); return; }
      const arr = Array.isArray(accounts) ? accounts : [];
      printTable(arr, [
        { key: 'ican', label: 'ICAN', format: (v) => String(v || '') },
        { key: 'name', label: 'Name', format: (v) => v?.substring(0, 30) || '' },
        { key: 'currency', label: 'Currency', format: (_, row) => row.currency?.code || '' },
        { key: 'balance', label: 'Balance', format: (v, row) => fmtAmount(v, row.currency?.code) },
        { key: 'status', label: 'Status' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

accountsCmd
  .command('get <account-id>')
  .description('Get details of a specific account')
  .option('--json', 'Output as JSON')
  .action(async (accountId, options) => {
    requireAuth();
    try {
      const account = await withSpinner('Fetching account...', () => getAccount(accountId));
      if (!account) { printError('Account not found'); process.exit(1); }
      if (options.json) { printJson(account); return; }
      console.log(chalk.bold('\nAccount Details\n'));
      console.log('ICAN:     ', chalk.cyan(account.ican));
      console.log('Name:     ', chalk.bold(account.name));
      console.log('Currency: ', account.currency?.code);
      console.log('Balance:  ', chalk.green(fmtAmount(account.balance, account.currency?.code)));
      console.log('Status:   ', account.status);
      console.log('IBAN:     ', account.cbic?.iban || 'N/A');
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

accountsCmd
  .command('balance <account-id>')
  .description('Get the balance of an account')
  .option('--json', 'Output as JSON')
  .action(async (accountId, options) => {
    requireAuth();
    try {
      const balance = await withSpinner('Fetching balance...', () => getAccountBalance(accountId));
      if (options.json) { printJson(balance); return; }
      console.log(chalk.bold('\nAccount Balance\n'));
      console.log('Account: ', chalk.cyan(accountId));
      console.log('Balance: ', chalk.green(fmtAmount(balance?.balance, balance?.currency?.code)));
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// TRANSACTIONS
// ============================================================

const txCmd = program.command('transactions').description('View account transactions');

txCmd
  .command('list <account-id>')
  .description('List transactions for an account')
  .option('--from <date>', 'From date (YYYY-MM-DD)')
  .option('--to <date>', 'To date (YYYY-MM-DD)')
  .option('--limit <n>', 'Max results', '50')
  .option('--json', 'Output as JSON')
  .action(async (accountId, options) => {
    requireAuth();
    try {
      const result = await withSpinner('Fetching transactions...', () =>
        listTransactions(accountId, {
          dateRangeFrom: options.from,
          dateRangeTo: options.to,
          limit: parseInt(options.limit)
        })
      );
      const txs = result.transactions || result || [];
      if (options.json) { printJson(txs); return; }
      const arr = Array.isArray(txs) ? txs : [];
      printTable(arr, [
        { key: 'txnId', label: 'ID', format: (v) => String(v || '').substring(0, 10) },
        { key: 'refText', label: 'Reference', format: (v) => v?.substring(0, 25) || '' },
        { key: 'amount', label: 'Amount', format: (v, row) => fmtAmount(v, row.currency?.code) },
        { key: 'type', label: 'Type', format: (v) => v?.substring(0, 20) || '' },
        { key: 'date', label: 'Date', format: (v) => v?.substring(0, 10) || '' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

txCmd
  .command('pending <account-id>')
  .description('List pending transactions for an account')
  .option('--json', 'Output as JSON')
  .action(async (accountId, options) => {
    requireAuth();
    try {
      const result = await withSpinner('Fetching pending transactions...', () =>
        listPendingTransactions(accountId)
      );
      const txs = result.transactions || result || [];
      if (options.json) { printJson(txs); return; }
      const arr = Array.isArray(txs) ? txs : [];
      printTable(arr, [
        { key: 'txnId', label: 'ID', format: (v) => String(v || '') },
        { key: 'refText', label: 'Reference', format: (v) => v?.substring(0, 30) || '' },
        { key: 'amount', label: 'Amount', format: (v, row) => fmtAmount(v, row.currency?.code) }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// PAYEES
// ============================================================

const payeesCmd = program.command('payees').description('Manage payees');

payeesCmd
  .command('list')
  .description('List all payees')
  .option('--type <type>', 'Filter by type')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Fetching payees...', () =>
        listPayees({ type: options.type })
      );
      const payees = result.payees || result || [];
      if (options.json) { printJson(payees); return; }
      const arr = Array.isArray(payees) ? payees : [];
      printTable(arr, [
        { key: 'id', label: 'ID', format: (v) => String(v || '') },
        { key: 'nickname', label: 'Nickname', format: (v) => v?.substring(0, 25) || '' },
        { key: 'type', label: 'Type' },
        { key: 'status', label: 'Status' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

payeesCmd
  .command('get <payee-id>')
  .description('Get a specific payee')
  .option('--json', 'Output as JSON')
  .action(async (payeeId, options) => {
    requireAuth();
    try {
      const payee = await withSpinner('Fetching payee...', () => getPayee(payeeId));
      if (!payee) { printError('Payee not found'); process.exit(1); }
      if (options.json) { printJson(payee); return; }
      console.log(chalk.bold('\nPayee Details\n'));
      console.log('ID:       ', chalk.cyan(payee.id));
      console.log('Nickname: ', chalk.bold(payee.nickname));
      console.log('Type:     ', payee.type);
      console.log('Status:   ', payee.status);
      if (payee.ibanDetails?.iban) console.log('IBAN:     ', payee.ibanDetails.iban);
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// PAYMENTS
// ============================================================

const paymentsCmd = program.command('payments').description('Send payments and manage batches');

paymentsCmd
  .command('send')
  .description('Send a bank transfer payment')
  .requiredOption('--from <ican>', 'Source account ICAN')
  .requiredOption('--payee <id>', 'Payee ID')
  .requiredOption('--amount <amount>', 'Amount in cents')
  .option('--currency <currency>', 'Currency code', 'EUR')
  .option('--ref <ref>', 'Payment reference')
  .option('--my-ref <ref>', 'Internal reference')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Sending payment...', () =>
        sendPayment({
          icanFrom: parseInt(options.from),
          payeeId: parseInt(options.payee),
          amount: parseInt(options.amount),
          currency: options.currency,
          ref: options.ref,
          myRef: options.myRef
        })
      );
      if (options.json) { printJson(result); return; }
      printSuccess('Payment sent successfully');
      if (result?.paymentUuid) console.log('Payment UUID: ', result.paymentUuid);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

paymentsCmd
  .command('batches')
  .description('List payment batches')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Fetching batches...', () => listPaymentBatches());
      const batches = result.batches || result || [];
      if (options.json) { printJson(batches); return; }
      const arr = Array.isArray(batches) ? batches : [];
      printTable(arr, [
        { key: 'batchUuid', label: 'UUID', format: (v) => v?.substring(0, 12) + '...' },
        { key: 'type', label: 'Type' },
        { key: 'status', label: 'Status' },
        { key: 'currency', label: 'Currency' },
        { key: 'numberOfItemsSubmitted', label: 'Items' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

paymentsCmd
  .command('create-batch')
  .description('Create a new payment batch')
  .option('--type <type>', 'Batch type', 'BANK_TRANSFER')
  .option('--currency <currency>', 'Currency code', 'EUR')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const result = await withSpinner('Creating batch...', () =>
        createPaymentBatch({ type: options.type, currency: options.currency })
      );
      if (options.json) { printJson(result); return; }
      printSuccess(`Batch created: ${result.batchUuid}`);
      console.log('Status: ', result.status);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

paymentsCmd
  .command('submit-batch <batch-uuid>')
  .description('Submit a payment batch for processing')
  .action(async (batchUuid) => {
    requireAuth();
    try {
      await withSpinner('Submitting batch...', () => submitBatch(batchUuid));
      printSuccess(`Batch submitted: ${batchUuid}`);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

paymentsCmd
  .command('cancel-batch <batch-uuid>')
  .description('Cancel a payment batch')
  .action(async (batchUuid) => {
    requireAuth();
    try {
      await withSpinner('Cancelling batch...', () => cancelBatch(batchUuid));
      printSuccess(`Batch cancelled: ${batchUuid}`);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// DIRECT DEBITS
// ============================================================

const ddCmd = program.command('direct-debits').description('Manage direct debits');

ddCmd
  .command('list <account-id>')
  .description('List direct debits for an account')
  .option('--json', 'Output as JSON')
  .action(async (accountId, options) => {
    requireAuth();
    try {
      const result = await withSpinner('Fetching direct debits...', () =>
        listDirectDebits(accountId)
      );
      const dds = result.directdebits || result || [];
      if (options.json) { printJson(dds); return; }
      const arr = Array.isArray(dds) ? dds : [];
      printTable(arr, [
        { key: 'directDebitUuid', label: 'UUID', format: (v) => v?.substring(0, 12) + '...' },
        { key: 'originatorName', label: 'Originator', format: (v) => v?.substring(0, 25) || '' },
        { key: 'originatorAlias', label: 'Alias', format: (v) => v?.substring(0, 20) || '' },
        { key: 'status', label: 'Status' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

ddCmd
  .command('get <dd-uuid>')
  .description('Get a specific direct debit')
  .option('--json', 'Output as JSON')
  .action(async (ddUuid, options) => {
    requireAuth();
    try {
      const dd = await withSpinner('Fetching direct debit...', () => getDirectDebit(ddUuid));
      if (!dd) { printError('Direct debit not found'); process.exit(1); }
      if (options.json) { printJson(dd); return; }
      console.log(chalk.bold('\nDirect Debit Details\n'));
      console.log('UUID:       ', chalk.cyan(dd.directDebitUuid));
      console.log('Originator: ', chalk.bold(dd.originatorName));
      if (dd.originatorAlias) console.log('Alias:      ', dd.originatorAlias);
      console.log('Status:     ', dd.status);
      if (dd.mandateReference) console.log('Mandate:    ', dd.mandateReference);
      console.log('');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

ddCmd
  .command('cancel <dd-uuid>')
  .description('Cancel a direct debit')
  .action(async (ddUuid) => {
    requireAuth();
    try {
      await withSpinner('Cancelling direct debit...', () => cancelDirectDebit(ddUuid));
      printSuccess(`Direct debit cancelled: ${ddUuid}`);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

program.parse(process.argv);
if (process.argv.length <= 2) program.help();
