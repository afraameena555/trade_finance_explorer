import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000';

// 1. Create a global Axios instance for standard JSON requests
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 2. Add an interceptor to automatically attach the JWT Token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// =========================================================
// AUTHENTICATION
// =========================================================

export const loginUser = async (email, password) => {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error("Login failed: " + response.statusText);
  }

  return response.json();
};

export const registerUser = async (userData) => {
  const response = await api.post('/register', userData);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/users/me');
  return response.data;
};

// =========================================================
// DOCUMENT MANAGEMENT
// =========================================================

export const uploadDocument = async (formData) => {
  const response = await api.post('/documents/upload', formData, {
    headers: { 'Content-Type': undefined }
  });
  return response.data;
};

export const getDocuments = async () => {
  const response = await api.get('/documents');
  return response.data;
};

export const getDocumentById = async (id) => {
  const response = await api.get(`/documents/${id}`);
  return response.data;
};

// =========================================================
// LEDGER / BLOCKCHAIN (Global & Document Specific)
// =========================================================

// --- GLOBAL LEDGER ---
// Fixed: Restored original name 'getLedgers' for compatibility
export const getLedgers = async (params = {}) => {
  const response = await api.get('/ledgers', { params });
  return response.data;
};

// Added: Alias 'getAllLedgers' so AdminDashboard works too
export const getAllLedgers = getLedgers;

export const createLedgerEntry = async (data) => {
  const response = await api.post('/ledgers', data);
  return response.data;
};

export const updateLedgerEntryAdmin = async (id, action) => {
  const response = await api.put(`/admin/ledgers/${id}`, { action });
  return response.data;
};

export const deleteLedgerEntryAdmin = async (id) => {
  const response = await api.delete(`/admin/ledgers/${id}`);
  return response.data;
};

// --- SINGLE DOC LEDGER (Old compatibility) ---
export const getLedger = async (docId) => {
  const response = await api.get(`/documents/${docId}/ledger`);
  return response.data;
};

export const addLedgerEntry = async (docId, action, metadata = {}) => {
  const response = await api.post(`/documents/${docId}/ledger`, {
    action: action,
    metadata_info: metadata
  });
  return response.data;
};

// =========================================================
// TRANSACTIONS
// =========================================================

export const createTransaction = async (data) => {
  const response = await api.post('/transactions', data);
  return response.data;
};

export const getTransactions = async () => {
  const response = await api.get('/transactions');
  return response.data;
};

export const updateTransactionStatus = async (id, status) => {
  const response = await api.put(`/transactions/${id}`, { status });
  return response.data;
};

// =========================================================
// RISK & ANALYTICS
// =========================================================

export const assessRisk = async (tradeId) => {
  const response = await api.post(`/risk/assess/${tradeId}`);
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await api.get('/analytics/dashboard-stats');
  return response.data;
};

export const downloadTradeReport = async () => {
  const response = await api.get('/reports/export/transactions', {
    responseType: 'blob',
  });
  
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'trade_compliance_report.csv');
  document.body.appendChild(link);
  link.click();
  link.remove();
};

// =========================================================
// ADMIN SYSTEM ROUTES
// =========================================================

export const getAllDocumentsAdmin = async () => {
  const response = await api.get('/admin/documents');
  return response.data;
};

export const deleteDocumentAdmin = async (id) => {
  const response = await api.delete(`/admin/documents/${id}`);
  return response.data;
};

export const updateDocumentAdmin = async (id, data) => {
  const response = await api.put(`/admin/documents/${id}`, data);
  return response.data;
};

export const getAllUsersAdmin = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

export const createUserAdmin = async (userData) => {
  const response = await api.post('/admin/users', userData);
  return response.data;
};

export const deleteUserAdmin = async (userId) => {
  const response = await api.delete(`/admin/users/${userId}`);
  return response.data;
};

export const getAuditLogs = async () => {
  const response = await api.get('/admin/audit-logs');
  return response.data;
};

export const getAdminDocumentById = async (id) => {
  const response = await api.get(`/admin/documents/${id}`);
  return response.data;
};

export const updateUserProfile = async (userData) => {
  const response = await api.put('/users/me', userData);
  return response.data;
};

export default api;