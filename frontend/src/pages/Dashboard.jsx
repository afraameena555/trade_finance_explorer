import { useEffect, useState, useMemo } from 'react';
import { getCurrentUser, getDocuments, getDashboardStats, getAllLedgers, createLedgerEntry } from '../services/api';
import { useNavigate } from 'react-router-dom';

// --- ICONS ---
const DashboardIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>);
const DocumentIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>);
const UploadIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>);
const LogoutIcon = () => (<svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>);
const ChartIcon = () => (<svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>);
const BookIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>);
const PlusIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>);
const FilterIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>);
const SearchIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>);

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [ledgers, setLedgers] = useState([]);
  const [stats, setStats] = useState(null);
  
  // Navigation
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();

  // Filters
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [docSearch, setDocSearch] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState('ALL');

  // Ledger Creation
  const [showLedgerModal, setShowLedgerModal] = useState(false);
  const [ledgerForm, setLedgerForm] = useState({ document_id: '', action: 'ISSUED', metadata_info: '{}' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
        
        const docsData = await getDocuments();
        setDocuments(docsData);

        const ledgerData = await getAllLedgers();
        setLedgers(ledgerData);

        try {
          const statsData = await getDashboardStats();
          setStats(statsData);
        } catch (e) {
          console.warn("Analytics endpoint not ready yet");
        }

      } catch (error) {
        console.error("Failed to fetch data:", error);
        navigate('/login');
      }
    };
    fetchData();
  }, [navigate, activeTab]); 

  const handleCreateLedger = async (e) => {
    e.preventDefault();
    try {
      let parsedMeta = {};
      try {
        parsedMeta = JSON.parse(ledgerForm.metadata_info);
      } catch (err) {
        alert("Invalid JSON in metadata field");
        return;
      }

      if (!ledgerForm.document_id) {
        alert("Please select a document.");
        return;
      }

      await createLedgerEntry({ ...ledgerForm, metadata_info: parsedMeta });
      setShowLedgerModal(false);
      setLedgerForm({ document_id: '', action: 'ISSUED', metadata_info: '{}' });
      
      // Refresh Data
      const updatedLedgers = await getAllLedgers();
      setLedgers(updatedLedgers);
      alert("Ledger entry created successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to create ledger. Ensure you are authorized.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const isAdmin = user && user.role && user.role.toLowerCase() === 'admin';
  const isBank = user && user.role && user.role.toLowerCase() === 'bank';

  // --- FILTER LOGIC ---
  const filteredLedgers = useMemo(() => {
    return ledgers.filter(l => 
      l.doc_number?.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
      l.actor_name?.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
      l.action?.toLowerCase().includes(ledgerSearch.toLowerCase())
    );
  }, [ledgers, ledgerSearch]);

  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
        const matchesSearch = doc.doc_number.toLowerCase().includes(docSearch.toLowerCase()) || 
                              doc.hash.toLowerCase().includes(docSearch.toLowerCase());
        const matchesType = docTypeFilter === 'ALL' || doc.doc_type === docTypeFilter;
        return matchesSearch && matchesType;
    });
  }, [documents, docSearch, docTypeFilter]);

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="h-screen bg-slate-50 flex font-sans text-slate-800 overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-200 flex-shrink-0 hidden md:flex flex-col h-full">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">TF</div>
            EXPLORER
          </h1>
          <p className="text-xs text-slate-500 mt-2 font-medium">User Dashboard</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 space-y-1 px-4">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${activeTab === 'overview' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <DashboardIcon /> Overview
          </button>
          <button 
            onClick={() => setActiveTab('documents')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${activeTab === 'documents' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <DocumentIcon /> My Documents
          </button>
          <button 
            onClick={() => setActiveTab('ledgers')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${activeTab === 'ledgers' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <BookIcon /> Ledger Entries
          </button>
          <button 
            onClick={() => navigate('/transactions')}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
          >
            <ChartIcon /> Transactions
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100 mt-auto">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-md">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate capitalize">{user.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors">
            <LogoutIcon /> Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50">
        
        {/* Mobile Header */}
        <header className="bg-white border-b border-slate-200 md:hidden p-4 flex items-center justify-between sticky top-0 z-20">
          <span className="font-bold text-slate-800 flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white text-xs">TF</div>
            Trade Finance
          </span>
          <button onClick={handleLogout} className="p-2 text-slate-600"><LogoutIcon /></button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-4 md:p-8 scroll-smooth">
          
          {/* Header Row */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {activeTab === 'overview' && `Welcome back, ${user.name.split(' ')[0]}!`}
                {activeTab === 'documents' && 'My Documents'}
                {activeTab === 'ledgers' && 'Ledger Entries'}
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                {activeTab === 'overview' && "Here is a snapshot of your account activity."}
                {activeTab === 'documents' && "Manage your uploaded trade artifacts."}
                {activeTab === 'ledgers' && "Track the lifecycle events of your trade documents."}
              </p>
            </div>
            
            <div className="flex gap-3">
              {activeTab === 'documents' && (
                <button 
                  onClick={() => navigate('/upload')} 
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
                >
                  <UploadIcon /> Upload New
                </button>
              )}

              {activeTab === 'ledgers' && isBank && (
                <button 
                  onClick={() => setShowLedgerModal(true)}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
                >
                  <PlusIcon /> Create Ledger
                </button>
              )}

              {isAdmin && (
                <button onClick={() => navigate('/admin')} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-slate-900/20 transition-all active:scale-95">
                  Admin Panel
                </button>
              )}
            </div>
          </div>

          {/* === SIMPLE OVERVIEW TAB === */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 1. Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Documents</p>
                      <h3 className="text-3xl font-bold text-slate-900">{documents.length}</h3>
                    </div>
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                      <DocumentIcon />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Ledger Events</p>
                      <h3 className="text-3xl font-bold text-slate-900">{ledgers.length}</h3>
                    </div>
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                      <BookIcon />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Account Status</p>
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></div>
                        <h3 className="text-xl font-bold text-slate-900 capitalize">{user.role}</h3>
                      </div>
                    </div>
                    <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Recent Documents Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h3 className="font-bold text-slate-800">Recent Uploads</h3>
                  <button onClick={() => setActiveTab('documents')} className="text-sm text-indigo-600 font-bold hover:underline">View All</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4">Ref Number</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {documents.slice(0, 5).map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 font-medium text-slate-900">{doc.doc_number}</td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              {doc.doc_type}
                            </span>
                          </td>
                          <td className="px-6 py-4">{new Date(doc.created_at).toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-right">
                            <button onClick={() => navigate(`/documents/${doc.id}`)} className="text-indigo-600 hover:text-indigo-900 font-medium">View</button>
                          </td>
                        </tr>
                      ))}
                      {documents.length === 0 && (
                        <tr><td colSpan="4" className="p-8 text-center text-slate-400">No recent documents found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* === DOCUMENTS TABLE === */}
          {activeTab === 'documents' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white">
                <h3 className="font-bold text-slate-800 text-lg">My Documents Repository</h3>
              </div>
              
              {/* Document Filters Toolbar */}
              <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row items-center gap-4 bg-slate-50/50">
                <div className="relative flex-1 w-full">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400"><SearchIcon /></div>
                  <input 
                    type="text" 
                    placeholder="Search by Reference ID or Hash..." 
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={docSearch}
                    onChange={(e) => setDocSearch(e.target.value)}
                  />
                </div>
                <div className="relative w-full md:w-auto">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400"><FilterIcon /></div>
                  <select 
                    className="w-full md:w-48 pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none appearance-none bg-white cursor-pointer"
                    value={docTypeFilter}
                    onChange={(e) => setDocTypeFilter(e.target.value)}
                  >
                    <option value="ALL">All Types</option>
                    <option value="INVOICE">Invoice</option>
                    <option value="LOC">Letter of Credit</option>
                    <option value="BILL_OF_LADING">Bill of Lading</option>
                    <option value="PO">Purchase Order</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50/50 text-slate-500 uppercase font-bold text-xs border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">Doc Type</th>
                      <th className="px-6 py-4">Ref Number</th>
                      <th className="px-6 py-4">Hash</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDocuments.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold border bg-slate-100 text-slate-700 border-slate-200">
                            {doc.doc_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-medium text-slate-900">{doc.doc_number}</td>
                        <td className="px-6 py-4 font-mono text-xs text-slate-400" title={doc.hash}>{doc.hash.substring(0, 12)}...</td>
                        <td className="px-6 py-4 text-slate-500">{new Date(doc.created_at).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={() => navigate(`/documents/${doc.id}`)} className="text-indigo-600 hover:text-indigo-800 font-semibold text-xs px-3 py-1.5 bg-white border border-indigo-100 hover:border-indigo-200 rounded-lg shadow-sm transition-all">
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredDocuments.length === 0 && <tr><td colSpan={5} className="text-center py-10 text-slate-400">No documents found matching your filters.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* === LEDGERS TAB === */}
          {activeTab === 'ledgers' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8">
              <div className="p-5 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
                <div className="relative flex-1 max-w-md">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400"><SearchIcon /></div>
                  <input 
                    type="text" 
                    placeholder="Filter by Doc #, Action, or User..." 
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">Document Ref</th>
                      <th className="px-6 py-4">Action</th>
                      <th className="px-6 py-4">Performed By</th>
                      <th className="px-6 py-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLedgers.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900">{entry.doc_number}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-md text-xs font-bold border uppercase tracking-wide
                            ${['ISSUED', 'VERIFIED', 'PAID'].includes(entry.action) ? 'bg-green-50 text-green-700 border-green-200' : 
                              ['AMENDED', 'RECEIVED', 'SHIPPED'].includes(entry.action) ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                              'bg-red-50 text-red-700 border-red-200'}`}>
                            {entry.action}
                          </span>
                        </td>
                        <td className="px-6 py-4">{entry.actor_name || 'System'}</td>
                        <td className="px-6 py-4 font-mono text-xs">{new Date(entry.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                    {filteredLedgers.length === 0 && <tr><td colSpan="4" className="p-12 text-center text-slate-400">No ledger entries found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* === CREATE LEDGER MODAL (Bank Only) === */}
        {showLedgerModal && (
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-bold text-lg text-slate-800">New Ledger Entry</h3>
                <button onClick={() => setShowLedgerModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
              </div>
              <form onSubmit={handleCreateLedger} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Document</label>
                  <select className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white"
                    value={ledgerForm.document_id} onChange={(e) => setLedgerForm({...ledgerForm, document_id: e.target.value})} required>
                    <option value="">-- Choose Document --</option>
                    {documents.map(doc => (<option key={doc.id} value={doc.id}>{doc.doc_number} ({doc.doc_type})</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Action Event</label>
                  <select className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white"
                    value={ledgerForm.action} onChange={(e) => setLedgerForm({...ledgerForm, action: e.target.value})}>
                    {['ISSUED', 'AMENDED', 'SHIPPED', 'RECEIVED', 'PAID', 'CANCELLED', 'VERIFIED'].map(a => (<option key={a} value={a}>{a}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Metadata (JSON)</label>
                  <textarea className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-xs font-mono h-24"
                    value={ledgerForm.metadata_info} onChange={(e) => setLedgerForm({...ledgerForm, metadata_info: e.target.value})}
                    placeholder='{"note": "Payment confirmed"}'></textarea>
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setShowLedgerModal(false)} className="flex-1 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold shadow-md text-sm">Create Entry</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default Dashboard;