import { useEffect, useState } from 'react';
import { getCurrentUser, getAllLedgers, createLedgerEntry, updateLedgerEntryAdmin, deleteLedgerEntryAdmin } from '../services/api';

// --- ICONS ---
const MenuDotsIcon = () => (<svg className="w-5 h-5 text-slate-400 hover:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>);
const EditIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>);
const TrashIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>);

const LedgerDashboard = () => {
  const [ledgers, setLedgers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal States
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedLedger, setSelectedLedger] = useState(null);

  // Menu State (New)
  const [openMenuId, setOpenMenuId] = useState(null);

  // Form Data
  const [formData, setFormData] = useState({ document_id: '', action: 'ISSUED', metadata_info: '{}' });

  useEffect(() => {
    loadData();
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleWindowClick = () => setOpenMenuId(null);
    window.addEventListener('click', handleWindowClick);
    return () => window.removeEventListener('click', handleWindowClick);
  }, []);

  const loadData = async () => {
    try {
      const user = await getCurrentUser();
      setCurrentUser(user);
      const data = await getAllLedgers({ search: searchTerm });
      setLedgers(data);
    } catch (error) {
      console.error("Failed to load ledgers", error);
    } finally {
      setLoading(false);
    }
  };

  // --- ACTIONS ---

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, metadata_info: JSON.parse(formData.metadata_info) };
      await createLedgerEntry(payload);
      setCreateModalOpen(false);
      loadData();
      alert("Ledger Created Successfully");
    } catch (err) {
      alert("Error creating ledger. Ensure valid JSON and you own the Doc ID.");
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await updateLedgerEntryAdmin(selectedLedger.id, formData.action);
      setEditModalOpen(false);
      loadData();
    } catch (err) {
      alert("Update failed");
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Delete this ledger entry?")) return;
    try {
      await deleteLedgerEntryAdmin(id);
      loadData();
    } catch (err) {
      alert("Delete failed");
    }
  };

  const openEditModal = (ledger) => {
    setSelectedLedger(ledger);
    setFormData({ ...formData, action: ledger.action });
    setEditModalOpen(true);
  };

  // --- RENDER HELPERS ---
  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'AUDITOR';
  const isBank = currentUser?.role === 'BANK' || currentUser?.role === 'CORPORATE';

  const filteredLedgers = ledgers.filter(l => 
    l.doc_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.actor_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.action?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-10 text-center">Loading Ledger Data...</div>;

  return (
    <div className="bg-white rounded-xl shadow border border-slate-200 p-6 min-h-[500px]">
      
      {/* HEADER & CONTROLS */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">Global Ledger</h2>
        <div className="flex gap-3">
          <input 
            type="text" 
            placeholder="Filter all fields..." 
            className="border border-slate-300 p-2 rounded-lg text-sm w-64 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          {isBank && (
            <button 
              onClick={() => { setFormData({ document_id: '', action: 'ISSUED', metadata_info: '{}' }); setCreateModalOpen(true); }}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-sm transition-all"
            >
              + Upload Ledger
            </button>
          )}
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-visible"> 
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-xs">
            <tr>
              <th className="px-6 py-4">Document #</th>
              <th className="px-6 py-4">Action</th>
              <th className="px-6 py-4">User Name</th>
              <th className="px-6 py-4">Created At</th>
              {isAdmin && <th className="px-6 py-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLedgers.map(item => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{item.doc_number}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded text-xs font-bold border uppercase tracking-wide
                    ${['ISSUED', 'VERIFIED', 'PAID'].includes(item.action) ? 'bg-green-50 text-green-700 border-green-200' : 
                      ['AMENDED', 'RECEIVED', 'SHIPPED'].includes(item.action) ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                      'bg-slate-100 text-slate-700 border-slate-200'}`}>
                    {item.action}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center text-xs font-bold text-slate-500">
                      {item.actor_name ? item.actor_name.charAt(0) : '?'}
                    </div>
                    {item.actor_name}
                  </div>
                </td>
                <td className="px-6 py-4 font-mono text-xs">{new Date(item.created_at).toLocaleString()}</td>
                
                {/* ADMIN ACTIONS MENU */}
                {isAdmin && (
                  <td className="px-6 py-4 text-right relative">
                    <div className="relative inline-block text-left">
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          setOpenMenuId(openMenuId === item.id ? null : item.id); 
                        }}
                        className="p-2 hover:bg-slate-200 rounded-full transition-colors focus:outline-none"
                      >
                        <MenuDotsIcon />
                      </button>

                      {/* DROPDOWN MENU */}
                      {openMenuId === item.id && (
                        <div 
                          className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-xl border border-slate-100 z-50 overflow-hidden animate-fade-in-up"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="py-1">
                            <button 
                              onClick={() => { openEditModal(item); setOpenMenuId(null); }}
                              className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2 transition-colors"
                            >
                              <EditIcon /> Edit
                            </button>
                            <button 
                              onClick={() => { handleDelete(item.id); setOpenMenuId(null); }}
                              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                            >
                              <TrashIcon /> Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {filteredLedgers.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-slate-400">No ledger entries found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* CREATE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-2xl animate-fade-in-up">
            <h3 className="font-bold text-lg mb-4 text-slate-800">Upload Ledger Entry</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Document ID (Internal)</label>
                <input type="number" required className="w-full border border-slate-300 p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                  value={formData.document_id} onChange={e => setFormData({...formData, document_id: e.target.value})} 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Action</label>
                <select className="w-full border border-slate-300 p-2.5 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                   value={formData.action} onChange={e => setFormData({...formData, action: e.target.value})}
                >
                  {['ISSUED', 'AMENDED', 'SHIPPED', 'RECEIVED', 'PAID', 'CANCELLED', 'VERIFIED'].map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Metadata (JSON)</label>
                <textarea className="w-full border border-slate-300 p-2.5 rounded-lg font-mono text-xs focus:ring-2 focus:ring-indigo-500 outline-none h-24"
                  value={formData.metadata_info} onChange={e => setFormData({...formData, metadata_info: e.target.value})}
                ></textarea>
              </div>
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setCreateModalOpen(false)} className="flex-1 bg-white border border-slate-300 text-slate-700 rounded-lg py-2 text-sm font-bold hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm font-bold hover:bg-indigo-700 shadow-md">Upload</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL (ADMIN ONLY) */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-2xl animate-fade-in-up border border-red-100">
            <h3 className="font-bold text-lg mb-4 text-red-600 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              Admin Edit Mode
            </h3>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Update Action Status</label>
                <select className="w-full border border-slate-300 p-2.5 rounded-lg text-sm bg-white focus:ring-2 focus:ring-red-500 outline-none"
                   value={formData.action} onChange={e => setFormData({...formData, action: e.target.value})}
                >
                  {['ISSUED', 'AMENDED', 'SHIPPED', 'RECEIVED', 'PAID', 'CANCELLED', 'VERIFIED'].map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
                <p className="text-xs text-slate-400 mt-2 italic bg-slate-50 p-2 rounded">
                  Security Note: Only the action status can be modified by admins. Metadata and timestamps are immutable to preserve audit integrity.
                </p>
              </div>
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setEditModalOpen(false)} className="flex-1 bg-white border border-slate-300 text-slate-700 rounded-lg py-2 text-sm font-bold hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 bg-red-600 text-white rounded-lg py-2 text-sm font-bold hover:bg-red-700 shadow-md">Update Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default LedgerDashboard;