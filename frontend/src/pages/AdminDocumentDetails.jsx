import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// Ensure updateDocumentAdmin and deleteDocumentAdmin are exported from your api.js
import { getAdminDocumentById, getLedger, updateDocumentAdmin, deleteDocumentAdmin } from '../services/api';

// --- ICONS ---
const ArrowLeftIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>);
const FileIcon = () => (<svg className="w-12 h-12 text-indigo-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>);
const HashIcon = () => (<svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" /></svg>);
const UserIcon = () => (<svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>);
const CalendarIcon = () => (<svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>);
const DownloadIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>);
// New Icons
const PencilIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>);
const TrashIcon = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>);

const AdminDocumentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [document, setDocument] = useState(null);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // --- EDIT STATE ---
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ doc_number: '', doc_type: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadDetails = async () => {
      try {
        setLoading(true);
        const docData = await getAdminDocumentById(id);
        setDocument(docData);
        setEditForm({ doc_number: docData.doc_number, doc_type: docData.doc_type }); // Init form
        
        const ledgerData = await getLedger(id);
        setLedgerEntries(ledgerData);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch document details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) loadDetails();
  }, [id]);

  // --- HANDLERS ---

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updatedDoc = await updateDocumentAdmin(id, editForm);
      // Update local state without reload
      setDocument(prev => ({ ...prev, ...updatedDoc }));
      setIsEditing(false);
      alert("Document updated successfully");
    } catch (err) {
      alert("Failed to update document.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure? This action cannot be undone and will delete the document and its history.")) return;
    
    try {
      await deleteDocumentAdmin(id);
      navigate('/admin'); // Redirect back to dashboard
    } catch (err) {
      alert("Failed to delete document.");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center flex-col">
      <div className="text-red-500 font-bold mb-4">{error}</div>
      <button onClick={() => navigate('/admin')} className="text-indigo-600 hover:underline">Return to Dashboard</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-12 relative">
      
      {/* --- HEADER --- */}
      <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 shadow-sm sticky top-0 z-20">
        <div className="flex items-center">
          <button 
            onClick={() => navigate('/admin')} 
            className="mr-4 p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ArrowLeftIcon />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              Document Details 
              <span className="text-slate-400 font-normal">#{document?.doc_number}</span>
            </h1>
          </div>
        </div>

        {/* HEADER ACTIONS */}
        <div className="flex gap-3">
          <button 
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-50 transition-colors"
          >
            <PencilIcon /> Edit Info
          </button>
          <button 
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 text-sm font-bold rounded-lg hover:bg-red-100 transition-colors border border-red-100"
          >
            <TrashIcon /> Delete
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-8">
        
        {/* --- TOP GRID: INFO CARDS --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          
          {/* 1. Document File Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
              <FileIcon />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">{document.doc_type}</h3>
            <p className="text-slate-500 text-sm mb-6">Ref: {document.doc_number}</p>
            
            <a 
              href={`http://127.0.0.1:8000/${document.file_url}`} 
              target="_blank" 
              rel="noreferrer"
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-md shadow-indigo-200 transition-all flex items-center gap-2"
            >
              <DownloadIcon /> Download File
            </a>
          </div>

          {/* 2. Metadata Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Metadata</h3>
            
            <div className="flex items-start gap-3">
              <div className="mt-1"><HashIcon /></div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-slate-500 uppercase">Digital Fingerprint (Hash)</p>
                <p className="font-mono text-xs text-slate-700 bg-slate-50 p-2 rounded border border-slate-100 break-all">
                  {document.hash}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-1"><CalendarIcon /></div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Created At</p>
                <p className="text-sm text-slate-800 font-medium">{formatDate(document.created_at)}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
               <div className="mt-1"><CalendarIcon /></div>
               <div>
                 <p className="text-xs font-bold text-slate-500 uppercase">Issued Date</p>
                 <p className="text-sm text-slate-800 font-medium">{new Date(document.issued_at).toLocaleDateString()}</p>
               </div>
            </div>
          </div>

          {/* 3. Owner Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Owner Information</h3>
            
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
                {document.owner_name ? document.owner_name.charAt(0).toUpperCase() : '?'}
              </div>
              <div>
                <p className="text-lg font-bold text-slate-800">{document.owner_name}</p>
                <p className="text-sm text-slate-500">ID: #{document.owner_id}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-2">
              <div className="mt-1"><UserIcon /></div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Email Address</p>
                <a href={`mailto:${document.owner_email}`} className="text-sm text-indigo-600 hover:underline font-medium">
                  {document.owner_email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* --- BOTTOM SECTION: LEDGER TIMELINE --- */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-indigo-600 rounded-full"></span>
            Audit Trail & Ledger History
          </h2>

          <div className="relative border-l-2 border-slate-200 ml-3 space-y-8 pl-8 py-2">
            {ledgerEntries.length === 0 ? (
              <p className="text-slate-400 italic">No ledger history found for this document.</p>
            ) : (
              ledgerEntries.map((entry, index) => (
                <div key={entry.id} className="relative group">
                  {/* Timeline Dot */}
                  <div className={`absolute -left-[41px] top-1 w-6 h-6 rounded-full border-4 border-white shadow-sm flex items-center justify-center 
                    ${index === 0 ? 'bg-indigo-600 ring-4 ring-indigo-50' : 'bg-slate-300'}`
                  }>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 hover:border-indigo-200 transition-colors shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-0.5 rounded text-xs font-bold border uppercase tracking-wide
                          ${entry.action === 'CREATE' || entry.action === 'ISSUED' ? 'bg-green-100 text-green-700 border-green-200' : 
                            entry.action === 'UPDATE' || entry.action === 'AMENDED' ? 'bg-blue-100 text-blue-700 border-blue-200' : 
                            entry.action === 'DELETE' || entry.action === 'CANCELLED' ? 'bg-red-100 text-red-700 border-red-200' :
                            'bg-gray-100 text-gray-600 border-gray-200'}`}
                        >
                          {entry.action}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">
                          {formatDate(entry.created_at)}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-500">
                        Ledger ID: #{entry.id}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-700">
                      <span className="font-bold">Performed by User ID: {entry.actor_id}</span>
                    </div>

                    {/* Metadata Dump */}
                    {entry.metadata_info && Object.keys(entry.metadata_info).length > 0 && (
                      <div className="mt-3 text-xs bg-white border border-slate-200 rounded p-2 font-mono text-slate-600 overflow-x-auto">
                        <pre>{JSON.stringify(entry.metadata_info, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* --- EDIT MODAL --- */}
      {isEditing && (
        <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 min-h-screen">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800">Edit Document</h3>
              <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
            </div>
            
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Document Number</label>
                <input 
                  type="text" 
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                  value={editForm.doc_number}
                  onChange={(e) => setEditForm({...editForm, doc_number: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Document Type</label>
                <select 
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white"
                  value={editForm.doc_type}
                  onChange={(e) => setEditForm({...editForm, doc_type: e.target.value})}
                >
                  <option value="INVOICE">INVOICE</option>
                  <option value="LOC">LOC</option>
                  <option value="BILL_OF_LADING">BILL_OF_LADING</option>
                  <option value="PO">PO</option>
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsEditing(false)} className="flex-1 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold shadow-md text-sm">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDocumentDetails;