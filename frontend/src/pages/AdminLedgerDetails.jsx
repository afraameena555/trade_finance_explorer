import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCurrentUser, getAllLedgers } from '../services/api';

// --- ICONS ---
const GridIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>);
const UsersIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>);
const ActivityIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>);
const BookIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>);
const SettingsIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>);
const LogoutIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>);
const ArrowLeftIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>);
const ClockIcon = () => (<svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);
const UserIcon = () => (<svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>);
const DocumentTextIcon = () => (<svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>);

const AdminLedgerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLedgerDetail();
  }, [id]);

  const fetchLedgerDetail = async () => {
    try {
      const user = await getCurrentUser();
      if (!user.role || user.role.toLowerCase() !== 'admin') {
        navigate('/dashboard');
        return;
      }

      // NOTE: Since we don't have a GET /ledgers/:id endpoint yet,
      // we fetch all and find the specific one. This is safe for now.
      const allLedgers = await getAllLedgers();
      const foundEntry = allLedgers.find(l => l.id.toString() === id);

      if (foundEntry) {
        setEntry(foundEntry);
      } else {
        setError('Ledger entry not found.');
      }
    } catch (err) {
      setError("Failed to load ledger details.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;

  if (error) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
      <div className="text-red-500 font-bold mb-4">{error}</div>
      <button onClick={() => navigate('/admin/ledgers')} className="text-indigo-600 hover:underline">Back to List</button>
    </div>
  );

  return (
    <div className="h-screen bg-slate-50 flex font-sans text-slate-800 overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex-shrink-0 hidden md:flex flex-col h-full z-30">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white font-bold text-lg tracking-wider">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">TF</div>
            ADMIN
          </div>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">System Control</p>
        </div>

        <nav className="flex-1 py-6 space-y-1 px-3 overflow-y-auto">
          <button onClick={() => navigate('/admin')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors">
            <GridIcon /> Document Dashboard
          </button>
          
          <button onClick={() => navigate('/admin/ledgers')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg bg-indigo-600 text-white shadow-lg shadow-indigo-900/50 transition-all hover:bg-indigo-700">
            <BookIcon /> Global Ledgers
          </button>

          <button onClick={() => navigate('/admin/users')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors">
            <UsersIcon /> User Management
          </button>
          
          <button onClick={() => navigate('/admin/audit-logs')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors">
            <ActivityIcon /> Audit Logs
          </button>
          
          <button onClick={() => navigate('/admin/settings')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors">
            <SettingsIcon /> Settings
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <button onClick={handleLogout} className="w-full py-2 px-4 border border-red-900/30 text-red-400 hover:bg-red-900/20 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
            <LogoutIcon /> Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50 relative z-20">
        <header className="bg-white border-b border-slate-200 h-16 flex items-center px-8 shadow-sm z-10 sticky top-0">
          <button 
            onClick={() => navigate('/admin/ledgers')} 
            className="mr-4 p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ArrowLeftIcon />
          </button>
          <h2 className="text-xl font-bold text-slate-800">Ledger Entry #{entry.id}</h2>
        </header>

        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* TOP SUMMARY CARD */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Event Action</p>
                  <span className={`px-4 py-1.5 rounded-lg text-sm font-bold border uppercase tracking-wide inline-block
                    ${['ISSUED', 'VERIFIED', 'PAID'].includes(entry.action) ? 'bg-green-50 text-green-700 border-green-200' : 
                      ['AMENDED', 'RECEIVED', 'SHIPPED'].includes(entry.action) ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                      'bg-red-50 text-red-700 border-red-200'}`}>
                    {entry.action}
                  </span>
                </div>
                <div className="mt-4 md:mt-0 text-right">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Timestamp</p>
                  <div className="flex items-center gap-2 justify-end text-slate-700">
                    <ClockIcon />
                    <span className="font-mono font-medium">{new Date(entry.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* User Info */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-indigo-50 rounded-full text-indigo-600">
                    <UserIcon />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Performed By</p>
                    <p className="text-lg font-bold text-slate-900">{entry.actor_name}</p>
                    <p className="text-sm text-slate-500">User ID: #{entry.actor_id}</p>
                  </div>
                </div>

                {/* Doc Info */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 rounded-full text-blue-600">
                    <DocumentTextIcon />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Document Reference</p>
                    <p className="text-lg font-bold text-slate-900">{entry.doc_number}</p>
                    <div className="flex gap-2 mt-1">
                      <span className="text-xs bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-600">
                        {entry.doc_type}
                      </span>
                      <button 
                        onClick={() => navigate(`/admin/documents/${entry.document_id}`)}
                        className="text-xs text-indigo-600 hover:underline font-bold"
                      >
                        View Full Document &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RAW METADATA CARD */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-700 flex items-center gap-2">
                  <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                  Raw Metadata
                </h3>
                <span className="text-xs text-slate-400 font-mono">Immutable JSON Block</span>
              </div>
              <div className="p-6 bg-slate-900 overflow-x-auto">
                <pre className="text-sm font-mono text-green-400 leading-relaxed">
                  {JSON.stringify(entry.metadata_info, null, 2)}
                </pre>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLedgerDetails;