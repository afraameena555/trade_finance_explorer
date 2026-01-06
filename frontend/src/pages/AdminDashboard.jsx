import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getAllDocumentsAdmin, deleteDocumentAdmin, updateDocumentAdmin, getAllLedgers } from '../services/api';

// --- ICONS ---
const HomeIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>);
const GridIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>);
const UsersIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>);
const ActivityIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>);
const BookIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>);
const SettingsIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>);
const SearchIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>);
const BellIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>);
const TrashIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>);
const EditIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>);
const EyeIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>);
const LogoutIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>);
const FilterIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>);
const SortIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" /></svg>);
const MenuDotsIcon = () => (<svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>);

const AdminDashboard = () => {
  const navigate = useNavigate();
  
  // --- STATE ---
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'documents'
  const [documents, setDocuments] = useState([]);
  const [ledgerCount, setLedgerCount] = useState(0); // Only storing count for overview
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('newest');

  // Menus & Modals
  const [openMenuId, setOpenMenuId] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  useEffect(() => {
    const handleWindowClick = () => setOpenMenuId(null);
    window.addEventListener('click', handleWindowClick);
    return () => window.removeEventListener('click', handleWindowClick);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const user = await getCurrentUser();
      if (!user.role || user.role.toLowerCase() !== 'admin') {
        alert("Access Denied. Admins only.");
        navigate('/dashboard');
        return;
      }

      // Fetch Documents
      const docs = await getAllDocumentsAdmin();
      setDocuments(docs);

      // Fetch Ledger Count only (for stats)
      const ledgerData = await getAllLedgers();
      setLedgerCount(ledgerData.length);
      
    } catch (err) {
      console.error(err);
      setError("Failed to load system data.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete Document #${id}? This action is irreversible.`)) return;
    try {
      await deleteDocumentAdmin(id);
      setDocuments(prev => prev.filter(doc => doc.id !== id));
      setOpenMenuId(null);
    } catch (err) {
      alert("Failed to delete document.");
    }
  };

  const handleEditClick = (doc) => {
    setEditingDoc({ ...doc });
    setIsEditModalOpen(true);
    setOpenMenuId(null);
  };

  const handleUpdateDocument = async (e) => {
    e.preventDefault();
    try {
      await updateDocumentAdmin(editingDoc.id, {
        doc_number: editingDoc.doc_number,
        doc_type: editingDoc.doc_type
      });
      setIsEditModalOpen(false);
      fetchData();
      alert("Document updated successfully.");
    } catch (err) {
      console.error(err);
      alert("Failed to update document.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterType('ALL');
    setSortOrder('newest');
  };

  // --- FILTER LOGIC (Documents) ---
  const filteredDocs = useMemo(() => {
    return documents.filter(doc => {
      const lowerSearch = searchTerm.toLowerCase();
      const matchesSearch =
        doc.doc_number.toLowerCase().includes(lowerSearch) ||
        doc.hash.toLowerCase().includes(lowerSearch) ||
        (doc.owner_name && doc.owner_name.toLowerCase().includes(lowerSearch)) ||
        (doc.owner_email && doc.owner_email.toLowerCase().includes(lowerSearch));
      const matchesType = filterType === 'ALL' || doc.doc_type === filterType;
      return matchesSearch && matchesType;
    }).sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
  }, [documents, searchTerm, filterType, sortOrder]);

  const stats = useMemo(() => {
    const totalDocs = documents.length;
    const uniqueUsers = new Set(documents.map(d => d.owner_id)).size;
    return { totalDocs, totalLedgers: ledgerCount, uniqueUsers };
  }, [documents, ledgerCount]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading && documents.length === 0) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="h-screen bg-slate-50 flex font-sans text-slate-800 overflow-hidden relative">
      {/* --- ADMIN SIDEBAR --- */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex-shrink-0 hidden md:flex flex-col h-full z-30">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white font-bold text-lg tracking-wider">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">TF</div>
            ADMIN
          </div>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">System Control</p>
        </div>

        <nav className="flex-1 py-6 space-y-1 px-3 overflow-y-auto">
          {/* OVERVIEW TAB */}
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'overview' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
                : 'hover:bg-slate-800'
            }`}
          >
            <HomeIcon /> Overview
          </button>

          {/* DOCUMENTS TAB (Kept as Tab because this IS the document dashboard) */}
          <button
            onClick={() => setActiveTab('documents')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'documents' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
                : 'hover:bg-slate-800'
            }`}
          >
            <GridIcon /> Uploaded Documents
          </button>

          {/* LEDGERS LIST - Redirects to dedicated page for consistency */}
          <button
            onClick={() => navigate('/admin/ledgers')}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
          >
            <BookIcon /> Ledgers List
          </button>

          <button
            onClick={() => navigate('/admin/users')}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
          >
            <UsersIcon /> User Management
          </button>
          
          <button
            onClick={() => navigate('/admin/audit-logs')}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
          >
            <ActivityIcon /> Audit Logs
          </button>
          
          <button 
            onClick={() => navigate('/admin/settings')} 
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
          >
            <SettingsIcon /> Settings
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <button onClick={handleLogout} className="w-full py-2 px-4 border border-red-900/30 text-red-400 hover:bg-red-900/20 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
            <LogoutIcon /> Sign Out
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50 relative z-20">
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 shadow-sm z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-slate-800">
                {activeTab === 'overview' ? 'Dashboard Overview' : 'Document Management'}
            </h2>
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold border border-green-200 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Online
            </span>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              <button className="text-slate-400 hover:text-slate-600 transition-colors">
                <BellIcon />
              </button>
            </div>
            <div className="h-9 w-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md border-2 border-white ring-2 ring-indigo-50 cursor-pointer hover:ring-indigo-100 transition-all">
              A
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8 scroll-smooth">
          
          {/* === OVERVIEW TAB === */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in-up">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600"><GridIcon /></div>
                  </div>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Documents</p>
                  <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.totalDocs}</h3>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 cursor-pointer hover:shadow-md transition-all" onClick={() => navigate('/admin/ledgers')}>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><BookIcon /></div>
                    <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded">View All &rarr;</span>
                  </div>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Ledger Entries</p>
                  <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.totalLedgers}</h3>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-green-50 rounded-lg text-green-600"><UsersIcon /></div>
                  </div>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Active Users</p>
                  <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.uniqueUsers}</h3>
                </div>
              </div>

              {/* Recent Activity Section */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h3 className="font-bold text-slate-800">Recent Document Uploads</h3>
                  <button onClick={() => setActiveTab('documents')} className="text-sm text-indigo-600 font-bold hover:underline">View All</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4">Ref Number</th>
                        <th className="px-6 py-4">Owner</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {documents.slice(0, 5).map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 font-medium text-slate-900">{doc.doc_number}</td>
                          <td className="px-6 py-4">{doc.owner_name}</td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              {doc.doc_type}
                            </span>
                          </td>
                          <td className="px-6 py-4">{new Date(doc.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                      {documents.length === 0 && (
                        <tr><td colSpan="4" className="p-8 text-center text-slate-400">No recent activity.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* === DOCUMENTS LIST VIEW === */}
          {activeTab === 'documents' && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-visible pb-32">
              
              {/* Table Toolbar */}
              <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/50">
                <div className="relative w-full md:w-96">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <SearchIcon />
                  </div>
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition shadow-sm placeholder:text-slate-400"
                    placeholder="Search Ref ID, Hash, User..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="flex gap-3 w-full md:w-auto items-center">
                  {(searchTerm || filterType !== 'ALL' || sortOrder !== 'newest') && (
                    <button onClick={handleClearFilters} className="text-xs font-bold text-slate-500 hover:text-red-600 transition-colors uppercase tracking-wider mr-1">
                      Clear All
                    </button>
                  )}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-500"><FilterIcon /></div>
                    <select
                      className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block pl-9 pr-8 py-2 shadow-sm outline-none cursor-pointer appearance-none font-medium"
                      value={filterType} onChange={(e) => setFilterType(e.target.value)}
                    >
                      <option value="ALL">All Types</option>
                      <option value="INVOICE">Invoices</option>
                      <option value="LOC">Letters of Credit</option>
                      <option value="BILL_OF_LADING">Bill of Lading</option>
                    </select>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-500"><SortIcon /></div>
                    <select
                      className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block pl-9 pr-8 py-2 shadow-sm outline-none cursor-pointer appearance-none font-medium"
                      value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* DOCUMENTS TABLE */}
              <div className="overflow-visible min-h-[400px]">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">Uploaded By</th>
                      <th className="px-6 py-4">Document Info</th>
                      <th className="px-6 py-4">Digital Fingerprint</th>
                      <th className="px-6 py-4">Created At</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredDocs.map((doc) => (
                      <tr key={doc.id} className={`hover:bg-indigo-50/30 transition-colors group relative ${openMenuId === doc.id ? 'z-20' : 'z-0'}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-xs shadow-sm ring-2 ring-white">
                              {doc.owner_name ? doc.owner_name.charAt(0).toUpperCase() : '?'}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-900 text-sm">{doc.owner_name || 'Unknown'}</span>
                              <span className="text-xs text-slate-500">{doc.owner_email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-900 text-sm">{doc.doc_number}</span>
                            <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded w-fit mt-1 border border-slate-200 tracking-wide">{doc.doc_type}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-mono text-xs text-slate-500 bg-slate-50 p-2 rounded border border-slate-200 max-w-[140px] truncate" title={doc.hash}>{doc.hash}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-slate-600">{formatDate(doc.created_at)}</span>
                        </td>
                        <td className="px-6 py-4 text-right relative" onClick={(e) => e.stopPropagation()}>
                          <div className="relative inline-block">
                            <button
                              onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === doc.id ? null : doc.id); }}
                              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition"
                            >
                              <MenuDotsIcon />
                            </button>
                            {openMenuId === doc.id && (
                              <div className="absolute right-0 top-10 w-48 bg-white rounded-lg shadow-xl border border-slate-100 z-50 text-left" onClick={(e) => e.stopPropagation()}>
                                <div className="py-1">
                                  <button onClick={() => { setOpenMenuId(null); navigate(`/admin/documents/${doc.id}`); }} className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                                    <EyeIcon /> View Details
                                  </button>
                                  <button onClick={() => { setOpenMenuId(null); handleEditClick(doc); }} className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                                    <EditIcon /> Edit Info
                                  </button>
                                  <button onClick={() => { setOpenMenuId(null); handleDelete(doc.id); }} className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                                    <TrashIcon /> Delete
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredDocs.length === 0 && <tr><td colSpan="5" className="p-16 text-center text-slate-400 font-semibold">No documents found</td></tr>}
                  </tbody>
                </table>
              </div>
              
              <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-between items-center text-xs font-medium text-slate-500">
                <span>Showing {filteredDocs.length} entries</span>
              </div>
            </div>
          )}
        </div>

        {/* EDIT MODAL */}
        {isEditModalOpen && editingDoc && (
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-bold text-lg text-slate-800">Edit Document</h3>
                <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
              </div>
              <form onSubmit={handleUpdateDocument} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Document Number</label>
                  <input type="text" className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm" value={editingDoc.doc_number} onChange={(e) => setEditingDoc({ ...editingDoc, doc_number: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Document Type</label>
                  <select className="w-full p-2 border border-slate-300 rounded-lg bg-white text-sm" value={editingDoc.doc_type} onChange={(e) => setEditingDoc({ ...editingDoc, doc_type: e.target.value })}>
                    <option value="INVOICE">Invoice</option>
                    <option value="LOC">Letter of Credit</option>
                    <option value="BILL_OF_LADING">Bill of Lading</option>
                    <option value="PO">Purchase Order</option>
                  </select>
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold shadow-md text-sm">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;