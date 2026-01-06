import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadDocument, getCurrentUser, getAllUsersAdmin } from '../services/api';

const UploadDocument = () => {
  const navigate = useNavigate();
  
  // Form State
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState('INVOICE');
  const [docNumber, setDocNumber] = useState('');
  const [issuedAt, setIssuedAt] = useState('');
  const [targetUserEmail, setTargetUserEmail] = useState(''); // For Admins to select owner
  
  // UI State
  const [user, setUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]); // List of users for dropdown
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        
        // If the user is an Admin, fetch the list of all users
        if (currentUser.role === 'admin') {
          try {
            const usersData = await getAllUsersAdmin();
            setAllUsers(usersData);
          } catch (e) {
            console.error("Failed to fetch users for admin dropdown", e);
          }
        }
      } catch (err) {
        // If not logged in, redirect
        navigate('/login');
      }
    };
    init();
  }, [navigate]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a file");
      return;
    }
    
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('doc_type', docType);
    formData.append('doc_number', docNumber);
    
    // --- ADMIN LOGIC ---
    // If Admin selected a specific user, send that email to the backend.
    // The backend 'upload_document' endpoint will use this to assign ownership.
    if (user?.role === 'admin' && targetUserEmail) {
      formData.append('target_user_email', targetUserEmail);
    }

    // Handle Date Format
    try {
      const dateObj = issuedAt ? new Date(issuedAt) : new Date();
      formData.append('issued_at', dateObj.toISOString());
    } catch (e) {
      formData.append('issued_at', new Date().toISOString());
    }

    try {
      await uploadDocument(formData);
      alert('Document uploaded successfully!');
      
      // Redirect based on Role
      if (user?.role === 'admin') {
        navigate('/admin'); // Admins go back to Command Center
      } else {
        navigate('/dashboard'); // Users go back to Dashboard
      }
    } catch (err) {
      console.error(err);
      const serverMsg = err.response?.data?.detail || 'Upload failed.';
      setError(typeof serverMsg === 'string' ? serverMsg : JSON.stringify(serverMsg));
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden">
        
        {/* Header - Changes color based on Role */}
        <div className={`p-6 ${user.role === 'admin' ? 'bg-slate-900 text-white' : 'bg-indigo-600 text-white'}`}>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            {user.role === 'admin' ? (
              // Admin Icon
              <svg className="w-6 h-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.131A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.2-2.903.57-4.284" /></svg>
            ) : (
              // User Icon
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            )}
            {user.role === 'admin' ? 'System Upload' : 'Upload Document'}
          </h2>
          <p className="text-xs opacity-80 mt-1">
            {user.role === 'admin' ? 'Add records to the global registry on behalf of users.' : 'Digitize your trade assets securely.'}
          </p>
        </div>
        
        {error && (
          <div className="bg-red-50 text-red-700 p-4 text-sm border-b border-red-100 flex items-start gap-2">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* ADMIN ONLY: User Selector Dropdown */}
          {user.role === 'admin' && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Assign Owner (Admin Only)</label>
              <select 
                className="w-full p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                value={targetUserEmail}
                onChange={(e) => setTargetUserEmail(e.target.value)}
              >
                <option value="">-- Assign to Me (Admin) --</option>
                {allUsers.map(u => (
                  <option key={u.id} value={u.email}>{u.name} ({u.org_name})</option>
                ))}
              </select>
              <p className="text-xs text-slate-400 mt-1">Select the user who owns this document.</p>
            </div>
          )}

          {/* Standard Fields */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Document Type</label>
            <select 
              className="w-full p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
            >
              <option value="INVOICE">Invoice</option>
              <option value="LOC">Letter of Credit (LOC)</option>
              <option value="BILL_OF_LADING">Bill of Lading</option>
              <option value="PO">Purchase Order</option>
              <option value="COO">Certificate of Origin</option>
              <option value="INSURANCE_CERT">Insurance Certificate</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Document Number</label>
            <input 
              type="text" 
              className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="e.g., INV-2023-001"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Issued Date</label>
            <input 
              type="datetime-local" 
              className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              value={issuedAt}
              onChange={(e) => setIssuedAt(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Select File</label>
            <input 
              type="file" 
              className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 transition cursor-pointer"
              onChange={handleFileChange}
              required
            />
          </div>

          <div className="pt-2 flex gap-3">
             <button
              type="button"
              onClick={() => navigate(user.role === 'admin' ? '/admin' : '/dashboard')}
              className="flex-1 py-3 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 py-3 text-white font-bold rounded-lg transition shadow-md ${
                loading ? 'bg-slate-400 cursor-not-allowed' : 
                user.role === 'admin' ? 'bg-slate-900 hover:bg-slate-800' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {loading ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadDocument;