import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// --- Auth & User Pages ---
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UploadDocument from './pages/UploadDocument';
import DocumentDetails from './pages/DocumentDetails';
import Transactions from './pages/Transactions';

// --- Admin Pages ---
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminAuditLogs from './pages/AdminAuditLogs';
import AdminLedgers from './pages/AdminLedgers'; 
import AdminDocumentDetails from './pages/AdminDocumentDetails';
import AdminSettings from './pages/AdminSettings';
import AdminLedgerDetails from './pages/AdminLedgerDetails';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* --- Public / Auth Routes --- */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* --- User Portal Routes --- */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/upload" element={<UploadDocument />} />
        <Route path="/documents/:id" element={<DocumentDetails />} />
        <Route path="/transactions" element={<Transactions />} />
        
        {/* --- Admin Portal Routes --- */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/documents/:id" element={<AdminDocumentDetails />} />
        <Route path="/admin/ledgers/:id" element={<AdminLedgerDetails />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/ledgers" element={<AdminLedgers />} />
        <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
        
        {/* <--- 2. ADD THIS ROUTE */}
        <Route path="/admin/settings" element={<AdminSettings />} />

        {/* --- Fallback Route --- */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;