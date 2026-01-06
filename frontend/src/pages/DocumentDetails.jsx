import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDocumentById, getLedger, addLedgerEntry } from '../services/api';

// Defined exactly as per your Database Schema
const LEDGER_ACTIONS = [
  'ISSUED', 
  'AMENDED', 
  'SHIPPED', 
  'RECEIVED', 
  'PAID', 
  'CANCELLED', 
  'VERIFIED'
];

const DocumentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State for data
  const [document, setDocument] = useState(null);
  const [ledger, setLedger] = useState([]);
  
  // State for UI
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [action, setAction] = useState('SHIPPED'); // Default selection
  const [submitting, setSubmitting] = useState(false);

  // Backend URL for file downloads
  const API_BASE_URL = 'http://127.0.0.1:8000';

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const docData = await getDocumentById(id);
      setDocument(docData);
      
      const ledgerData = await getLedger(id);
      setLedger(ledgerData);
    } catch (err) {
      console.error("Error fetching document:", err);
      setError(err.message || "Could not load document details.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddEntry = async () => {
    setSubmitting(true);
    try {
      await addLedgerEntry(id, action, { updated_by: 'User Dashboard', note: 'Status update' });
      await fetchData(); 
      alert('Ledger updated successfully!');
    } catch (error) {
      console.error(error);
      alert('Failed to update ledger. You might not have permission.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white p-8 rounded-lg shadow-md border border-red-100 text-center max-w-md">
        <h2 className="text-xl font-bold text-gray-800 mb-2">Unable to Load Document</h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <button onClick={() => navigate('/dashboard')} className="bg-slate-800 text-white px-6 py-2 rounded-lg hover:bg-slate-700 transition">Return to Dashboard</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Navigation Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate('/dashboard')} className="bg-white p-2 rounded-full border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Document Details</h1>
            <p className="text-sm text-slate-500">View metadata and track audit history.</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* LEFT COL: Document Details & Actions */}
          <div className="md:col-span-1 space-y-6">
            
            {/* Metadata Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-start mb-6 border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-800">Metadata</h2>
                <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold border border-indigo-100 uppercase">
                  {document.doc_type}
                </span>
              </div>
              
              <div className="space-y-5">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Reference No.</p>
                  <p className="font-medium text-slate-900 text-lg">{document.doc_number}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Blockchain Hash</p>
                  <div className="font-mono text-[10px] text-slate-500 break-all bg-slate-50 p-2 rounded border border-slate-100">
                    {document.hash}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Issued Date</p>
                  <p className="font-medium text-slate-900">
                    {new Date(document.issued_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  </p>
                </div>
                
                {/* DOWNLOAD BUTTON */}
                <div className="pt-4">
                   <a 
                     href={`${API_BASE_URL}/${document.file_url}`} 
                     target="_blank" 
                     rel="noreferrer"
                     className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white font-medium py-2.5 rounded-lg hover:bg-slate-800 transition shadow-lg shadow-slate-900/20 active:scale-95"
                   >
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                     Download Original
                   </a>
                </div>
              </div>
            </div>

            {/* Action Panel */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Record New Event
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Status</label>
                  <select 
                    className="w-full p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    value={action}
                    onChange={(e) => setAction(e.target.value)}
                  >
                    {/* Dynamically map the Ledger Actions */}
                    {LEDGER_ACTIONS.map((status) => (
                      <option key={status} value={status}>
                        Mark as {status}
                      </option>
                    ))}
                  </select>
                </div>
                <button 
                  onClick={handleAddEntry}
                  disabled={submitting}
                  className={`w-full text-white font-bold py-2.5 rounded-lg transition shadow-md flex justify-center items-center text-sm ${
                    submitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
                  }`}
                >
                  {submitting ? 'Updating...' : 'Update Ledger'}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COL: Ledger Timeline */}
          <div className="md:col-span-2">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 h-full">
              <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-indigo-600 rounded-full"></span>
                Audit Trail & Ledger History
              </h2>
              
              <div className="relative border-l-2 border-slate-100 ml-3 space-y-10 pl-8 pb-4">
                {ledger.length === 0 && (
                  <div className="text-slate-400 italic text-sm bg-slate-50 p-4 rounded border border-dashed border-slate-200">
                    No history recorded yet.
                  </div>
                )}
                
                {ledger.map((entry, index) => (
                  <div key={entry.id} className="relative group">
                    {/* Timeline Dot */}
                    <div className={`absolute -left-[41px] top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm z-10 transition-all 
                      ${index === 0 ? 'bg-indigo-600 ring-4 ring-indigo-50 scale-110' : 'bg-slate-300 group-hover:bg-indigo-400'}`}>
                    </div>
                    
                    <div className="bg-white p-4 rounded-xl border border-slate-100 hover:border-indigo-100 hover:shadow-md transition-all">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-3">
                        <span className={`px-3 py-1 rounded-md text-xs font-bold border uppercase tracking-wide w-fit
                          ${['ISSUED', 'VERIFIED', 'PAID'].includes(entry.action) ? 'bg-green-50 text-green-700 border-green-100' : 
                            ['AMENDED', 'RECEIVED', 'SHIPPED'].includes(entry.action) ? 'bg-blue-50 text-blue-700 border-blue-100' : 
                            'bg-red-50 text-red-700 border-red-100'}`}>
                          {entry.action}
                        </span>
                        <span className="text-xs text-slate-400 font-medium mt-2 sm:mt-0 flex items-center gap-1">
                          {new Date(entry.created_at).toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="text-sm text-slate-600">
                        <p className="mb-2">Action performed by <span className="font-semibold text-slate-800">User #{entry.actor_id}</span></p>
                        
                        {entry.metadata_info && Object.keys(entry.metadata_info).length > 0 && (
                          <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                            <code className="text-xs text-slate-500 font-mono block overflow-x-auto">
                              {JSON.stringify(entry.metadata_info, null, 2)}
                            </code>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DocumentDetails;