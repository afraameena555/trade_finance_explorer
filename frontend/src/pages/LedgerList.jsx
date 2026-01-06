import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getLedgers, getDocuments, createLedgerEntry, updateLedgerEntryAdmin, deleteLedgerEntryAdmin } from '../services/api';

// --- ICONS ---
const PlusIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>);
const SearchIcon = () => (<svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>);
const EditIcon = () => (<svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>);
const TrashIcon = () => (<svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>);

const LedgerList = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [ledgers, setLedgers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination State
  const [page, setPage] = useState(1);
  const LIMIT = 10; 

  // Filter State
  const [search, setSearch] = useState('');

  // Create Modal (Bank Only)
  const [showCreate, setShowCreate] = useState(false);
  const [myDocs, setMyDocs] = useState([]);
  const [newEntry, setNewEntry] = useState({ document_id: '', action: 'ISSUED', metadata_info: {} });
  
  // Edit Modal (Admin Only)
  const [showEdit, setShowEdit] = useState(false);
  const [editData, setEditData] = useState({ id: null, action: '' });


  useEffect(() => {
    init();
  }, []);

  // Fetch data when page or search changes
  useEffect(() => {
    if (user) fetchLedgers();
  }, [page, search, user]);

  const init = async () => {
    try {
      const u = await getCurrentUser();
      setUser(u);
      
      // If user is Bank/Corporate, fetch their documents for the dropdown
      if (u.role !== 'admin') {
        try {
            const docs = await getDocuments();
            setMyDocs(docs);
        } catch(e) { console.error("Could not fetch docs"); }
      }
    } catch (e) {
      navigate('/login');
    }
  };

  const fetchLedgers = async () => {
    try {
      setLoading(true);
      const skip = (page - 1) * LIMIT;
      // Pass pagination params to API
      const data = await getLedgers({ search, skip, limit: LIMIT });
      setLedgers(data);
    } catch (e) {
      console.error("Failed to load ledgers");
    } finally {
      setLoading(false);
    }
  };

  // --- ACTIONS ---

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createLedgerEntry({ 
        document_id: parseInt(newEntry.document_id), 
        action: newEntry.action, 
        metadata_info: { note: "Created via Ledger Tab", created_by: user.name }
      });
      setShowCreate(false);
      setNewEntry({ document_id: '', action: 'ISSUED', metadata_info: {} }); // Reset
      fetchLedgers();
      alert("Ledger entry added successfully!");
    } catch (e) {
      alert(e.response?.data?.detail || "Failed to create ledger entry");
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await updateLedgerEntryAdmin(editData.id, editData.action);
      setShowEdit(false);
      fetchLedgers();
      alert("Ledger action updated successfully.");
    } catch (e) {
      alert("Failed to update ledger. Ensure you are Admin.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this ledger entry? This cannot be undone.")) return;
    try {
      await deleteLedgerEntryAdmin(id);
      fetchLedgers();
    } catch (e) {
      alert("Failed to delete ledger.");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-full flex flex-col">
      
      {/* HEADER & TOOLBAR */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
           <h2 className="text-xl font-bold text-slate-800">Ledger Entries</h2>
           <p className="text-sm text-slate-500">
             {user?.role === 'admin' ? 'Viewing Global Ledger History (Admin Mode)' : 'Viewing Your Ledger History'}
           </p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
           {/* Search Bar */}
           <div className="relative flex-1 md:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <SearchIcon />
              </div>
              <input 
                type="text" 
                placeholder="Filter by Doc #, Action, User..." 
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }} // Reset to page 1 on search
              />
           </div>

           {/* Create Button (HIDDEN FOR ADMIN) */}
           {user && user.role !== 'admin' && (
             <button 
               onClick={() => setShowCreate(true)} 
               className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md transition-all active:scale-95"
             >
               <PlusIcon /> Add Entry
             </button>
           )}
        </div>
      </div>

      {/* TABLE */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs sticky top-0 z-10">
            <tr>
              <th className="px-6 py-4 border-b border-slate-200">Document Number</th>
              <th className="px-6 py-4 border-b border-slate-200">Action</th>
              <th className="px-6 py-4 border-b border-slate-200">User Name</th>
              <th className="px-6 py-4 border-b border-slate-200">Created At</th>
              {/* Only Admin sees Actions column */}
              {user?.role === 'admin' && <th className="px-6 py-4 border-b border-slate-200 text-right">Admin Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ledgers.map(l => (
              <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-mono font-medium text-slate-900">{l.doc_number}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-md text-xs font-bold border ${
                    l.action === 'ISSUED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    l.action === 'PAID' ? 'bg-green-50 text-green-700 border-green-200' :
                    l.action === 'SHIPPED' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                    'bg-slate-100 text-slate-700 border-slate-200'
                  }`}>
                    {l.action}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold">
                       {l.actor_name ? l.actor_name.charAt(0) : '?'}
                    </div>
                    {l.actor_name}
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-500">{new Date(l.created_at).toLocaleString()}</td>
                
                {/* Admin Actions: Edit / Delete */}
                {user?.role === 'admin' && (
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-3">
                      <button 
                        onClick={() => { setEditData({ id: l.id, action: l.action }); setShowEdit(true); }}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                        title="Edit Action"
                      >
                        <EditIcon />
                      </button>
                      <button 
                        onClick={() => handleDelete(l.id)}
                        className="text-red-500 hover:text-red-700 transition-colors"
                        title="Delete Ledger"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {ledgers.length === 0 && !loading && (
              <tr>
                <td colSpan={user?.role === 'admin' ? 5 : 4} className="p-12 text-center text-slate-400">
                  No ledger entries found matching your filters.
                </td>
              </tr>
            )}
            {loading && (
               <tr><td colSpan="5" className="p-8 text-center">Loading...</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* FOOTER (Pagination) */}
      <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-slate-50 text-sm text-slate-500">
         <span>Page {page}</span>
         <div className="flex gap-2">
            <button 
              disabled={page === 1} 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50"
            >
              Previous
            </button>
            <button 
              disabled={ledgers.length < LIMIT} // Disable next if less than limit results returned
              onClick={() => setPage(p => p + 1)}
              className="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50"
            >
              Next
            </button>
         </div>
      </div>

      {/* --- CREATE MODAL (BANK/CORP ONLY) --- */}
      {showCreate && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
            <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">Add New Ledger Entry</h3>
              <p className="text-xs text-slate-500 mt-1">Record an event for a document you own.</p>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Select Document</label>
                <select 
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                  value={newEntry.document_id}
                  onChange={e => setNewEntry({...newEntry, document_id: e.target.value})}
                  required
                >
                  <option value="">-- Choose Document --</option>
                  {myDocs.map(d => <option key={d.id} value={d.id}>{d.doc_number} ({d.doc_type})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Event Action</label>
                <select 
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                  value={newEntry.action}
                  onChange={e => setNewEntry({...newEntry, action: e.target.value})}
                >
                  {['ISSUED', 'AMENDED', 'SHIPPED', 'RECEIVED', 'PAID', 'CANCELLED', 'VERIFIED'].map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowCreate(false)} className="flex-1 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-md">Add Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT MODAL (ADMIN ONLY - Action Field Only) --- */}
      {showEdit && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-fade-in-up">
            <div className="p-6 border-b border-slate-100 bg-red-50">
              <h3 className="text-lg font-bold text-red-700">Edit Ledger Entry</h3>
              <p className="text-xs text-red-500 mt-1">
                Warning: Admins can only correct the 'Action'. Metadata is immutable.
              </p>
            </div>
            <form onSubmit={handleEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Corrected Action</label>
                <select 
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none bg-white"
                  value={editData.action}
                  onChange={e => setEditData({...editData, action: e.target.value})}
                >
                  {['ISSUED', 'AMENDED', 'SHIPPED', 'RECEIVED', 'PAID', 'CANCELLED', 'VERIFIED'].map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowEdit(false)} className="flex-1 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 shadow-md">Update Action</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default LedgerList;