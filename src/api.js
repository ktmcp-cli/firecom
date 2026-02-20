import axios from 'axios';
import { getConfig } from './config.js';

const BASE_URL = 'https://api.fire.com/business';

async function apiRequest(method, endpoint, data = null, params = null) {
  const accessToken = getConfig('accessToken');
  if (!accessToken) throw new Error('Access Token not configured. Run: firecom config set');

  const config = {
    method, url: `${BASE_URL}${endpoint}`,
    headers: { 'Bearer': 'Bearer' === 'Bearer' || 'Bearer' === 'X-API-KEY' ? ('Bearer' === 'Bearer' ? `Bearer ${accessToken}` : accessToken) : accessToken, 'Accept': 'application/json', 'Content-Type': 'application/json' }
  };
  if (params) config.params = params;
  if (data) config.data = data;

  try {
    const response = await axios(config);
    return response.data;
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      if (status === 401) throw new Error('Authentication failed.');
      else if (status === 404) throw new Error('Resource not found.');
      throw new Error(`API Error (${status}): ${error.response.data?.message || JSON.stringify(error.response.data)}`);
    }
    throw error;
  }
}

export async function getAccounts({ params } = {}) {
  return await apiRequest('GET', '/v1/accounts', null, params);
}

export async function getAccount(accountId, { params } = {}) {
  return await apiRequest('GET', `/v1/accounts/${accountId}`, null, params);
}

export async function getTransactions(accountId, { params } = {}) {
  return await apiRequest('GET', `/v1/accounts/${accountId}/transactions`, null, params);
}

export async function getPayees({ params } = {}) {
  return await apiRequest('GET', '/v1/payees', null, params);
}

export async function createPayee(data, { params } = {}) {
  return await apiRequest('POST', '/v1/payees', data, params);
}

export async function listBatches({ params } = {}) {
  return await apiRequest('GET', '/v1/batches', null, params);
}

export async function createBatch(data, { params } = {}) {
  return await apiRequest('POST', '/v1/batches', data, params);
}

export async function addPaymentToBatch(batchId, data, { params } = {}) {
  return await apiRequest('POST', `/v1/batches/${batchId}/internaltransfers`, data, params);
}

