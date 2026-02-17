import axios from 'axios';
import { getConfig } from './config.js';

const BASE_URL = 'https://api.fire.com/business/v1';

function getHeaders() {
  const apiKey = getConfig('apiKey');
  if (!apiKey) throw new Error('API key not configured. Run: firecom config set --api-key <key>');
  return {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };
}

function handleApiError(error) {
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;
    if (status === 401) throw new Error('Authentication failed. Check your API key: firecom config set --api-key <key>');
    if (status === 403) throw new Error('Access forbidden. Check your API permissions.');
    if (status === 404) throw new Error('Resource not found.');
    if (status === 429) throw new Error('Rate limit exceeded. Please wait before retrying.');
    const message = data?.message || data?.errors?.[0]?.message || JSON.stringify(data);
    throw new Error(`API Error (${status}): ${message}`);
  } else if (error.request) {
    throw new Error('No response from Fire API. Check your internet connection.');
  } else {
    throw error;
  }
}

async function apiRequest(method, endpoint, data = null, params = null) {
  const config = {
    method,
    url: `${BASE_URL}${endpoint}`,
    headers: getHeaders()
  };
  if (params) config.params = params;
  if (data) config.data = data;
  try {
    const response = await axios(config);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

// Accounts
export async function listAccounts() {
  return await apiRequest('GET', '/accounts');
}

export async function getAccount(accountId) {
  return await apiRequest('GET', `/accounts/${accountId}`);
}

export async function getAccountBalance(accountId) {
  return await apiRequest('GET', `/accounts/${accountId}/balance`);
}

// Transactions
export async function listTransactions(accountId, { dateRangeFrom, dateRangeTo, limit = 100, offset = 0 } = {}) {
  const params = { limit, offset };
  if (dateRangeFrom) params.dateRangeFrom = dateRangeFrom;
  if (dateRangeTo) params.dateRangeTo = dateRangeTo;
  return await apiRequest('GET', `/accounts/${accountId}/transactions`, null, params);
}

export async function listPendingTransactions(accountId) {
  return await apiRequest('GET', `/accounts/${accountId}/transactions/pending`);
}

// Payees
export async function listPayees({ type } = {}) {
  const params = {};
  if (type) params.type = type;
  return await apiRequest('GET', '/payees', null, params);
}

export async function getPayee(payeeId) {
  return await apiRequest('GET', `/payees/${payeeId}`);
}

// Payments
export async function sendPayment({ icanFrom, payeeId, amount, currency, ref, myRef }) {
  const body = {
    icanFrom,
    payeeId,
    amount,
    currency: currency || 'EUR',
    ref,
    myRef
  };
  return await apiRequest('POST', '/payments/bank-transfers', body);
}

export async function listPaymentBatches() {
  return await apiRequest('GET', '/batches');
}

export async function createPaymentBatch({ type, currency } = {}) {
  return await apiRequest('POST', '/batches', { type: type || 'BANK_TRANSFER', currency: currency || 'EUR' });
}

export async function getBatch(batchUuid) {
  return await apiRequest('GET', `/batches/${batchUuid}`);
}

export async function submitBatch(batchUuid) {
  return await apiRequest('PUT', `/batches/${batchUuid}`);
}

export async function cancelBatch(batchUuid) {
  return await apiRequest('DELETE', `/batches/${batchUuid}`);
}

// Direct Debits
export async function listDirectDebits(accountId) {
  return await apiRequest('GET', `/accounts/${accountId}/direct-debits`);
}

export async function getDirectDebit(directDebitUuid) {
  return await apiRequest('GET', `/direct-debits/${directDebitUuid}`);
}

export async function cancelDirectDebit(directDebitUuid) {
  return await apiRequest('PATCH', `/direct-debits/${directDebitUuid}/cancel`);
}

// Webhooks
export async function listWebhooks() {
  return await apiRequest('GET', '/apps/webhooks');
}
