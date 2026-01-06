import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, updateUserProfile } from '../services/api'; // Import the new function

// --- ICONS (Same as before) ---
const GridIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>);
const UsersIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>);
const ActivityIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>);
const BookIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>);
const SettingsIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>);
const LogoutIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>);
const ShieldIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>);
const UserCircleIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);
const ServerIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" /></svg>);

const AdminSettings = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('profile');
  
  // Data States
  const [user, setUser] = useState({ name: '', email: '', org_name: '' });
  const [passwords, setPasswords] = useState({ newPassword: '', confirmPassword: '' });
  
  // System Config (Mock for now as backend doesn't support system config table yet)
  const [systemConfig, setSystemConfig] = useState({ maintenanceMode: false, allowRegistration: true, logRetentionDays: 30 });
  
  // UI State
  const [saveStatus, setSaveStatus] = useState(''); // 'saving', 'success', 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await getCurrentUser();
        if (!userData.role || userData.role.toLowerCase() !== 'admin') {
          navigate('/dashboard');
          return;
        }
        setUser(userData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveStatus('saving');
    setMessage('');

    try {
      // 1. Prepare Payload
      const payload = {
        name: user.name,
        org_name: user.org_name
      };

      // 2. Handle Password Change (Only if filled)
      if (activeSection === 'security') {
        if (passwords.newPassword) {
          if (passwords.newPassword !== passwords.confirmPassword) {
            setSaveStatus('error');
            setMessage("Passwords do not match.");
            return;
          }
          payload.password = passwords.newPassword;
        } else {
          // If in security tab but empty password, just return
          setSaveStatus('success');
          setMessage("No changes made to password.");
          setTimeout(() => setSaveStatus(''), 3000);
          return;
        }
      }

      // 3. Call API
      if (activeSection === 'profile' || activeSection === 'security') {
        await updateUserProfile(payload);
        setSaveStatus('success');
        setMessage(activeSection === 'profile' ? "Profile details updated." : "Password updated successfully.");
        
        // Clear password fields
        setPasswords({ newPassword: '', confirmPassword: '' });
      } else {
        // System Config Mock
        setSaveStatus('success');
        setMessage("System preferences saved (Locally).");
      }

    } catch (err) {
      console.error(err);
      setSaveStatus('error');
      setMessage("Failed to update settings.");
    } finally {
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;

  return (
    <div className="h-screen bg-slate-50 flex font-sans text-slate-800 overflow-hidden">
      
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
          <button onClick={() => navigate('/admin')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors">
            <GridIcon /> Upload Documents
          </button>

          <button onClick={() => navigate('/admin/ledgers')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors">
            <BookIcon /> Ledger Lists
          </button>

          <button onClick={() => navigate('/admin/users')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors">
            <UsersIcon /> User Management
          </button>
          
          <button onClick={() => navigate('/admin/audit-logs')} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors">
            <ActivityIcon /> Audit Logs
          </button>
          
          {/* Active State */}
          <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg bg-indigo-600 text-white shadow-lg shadow-indigo-900/50 transition-all hover:bg-indigo-700">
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
          <h2 className="text-xl font-bold text-slate-800">System Configuration</h2>
          <div className="h-9 w-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
            A
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-4xl mx-auto">
            
            {/* TABS */}
            <div className="flex space-x-1 rounded-xl bg-slate-200/60 p-1 mb-8 w-fit">
              <button
                onClick={() => setActiveSection('profile')}
                className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-lg transition-all ${
                  activeSection === 'profile' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <UserCircleIcon /> Profile
              </button>
              <button
                onClick={() => setActiveSection('security')}
                className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-lg transition-all ${
                  activeSection === 'security' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <ShieldIcon /> Security
              </button>
              <button
                onClick={() => setActiveSection('system')}
                className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-lg transition-all ${
                  activeSection === 'system' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <ServerIcon /> System
              </button>
            </div>

            {/* FEEDBACK ALERTS */}
            {saveStatus === 'success' && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-2 animate-fade-in-up">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                {message || "Settings updated successfully."}
              </div>
            )}
            {saveStatus === 'error' && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2 animate-fade-in-up">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {message || "Failed to update settings."}
              </div>
            )}

            <form onSubmit={handleSave}>
              
              {/* === PROFILE SECTION === */}
              {activeSection === 'profile' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Admin Profile</h3>
                    <p className="text-sm text-slate-500">Update your public administration details.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Full Name</label>
                      <input type="text" className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                        value={user.name} onChange={(e) => setUser({...user, name: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Email Address</label>
                      <input type="email" className="w-full p-3 border border-slate-300 rounded-lg bg-slate-100 text-slate-500 cursor-not-allowed" 
                        value={user.email} disabled />
                      <p className="text-[10px] text-slate-400 mt-1">Email cannot be changed manually.</p>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Organization</label>
                      <input type="text" className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                        value={user.org_name} onChange={(e) => setUser({...user, org_name: e.target.value})} />
                    </div>
                  </div>
                </div>
              )}

              {/* === SECURITY SECTION === */}
              {activeSection === 'security' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Security Settings</h3>
                    <p className="text-sm text-slate-500">Manage your password. Leave blank if unchanged.</p>
                  </div>
                  <div className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">New Password</label>
                      <input type="password" className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                        placeholder="New strong password"
                        value={passwords.newPassword}
                        onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Confirm Password</label>
                      <input type="password" className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                        placeholder="Repeat new password"
                        value={passwords.confirmPassword}
                        onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* === SYSTEM SECTION === */}
              {activeSection === 'system' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Global System Config</h3>
                    <p className="text-sm text-slate-500">Control system-wide availability.</p>
                  </div>
                  
                  <div className="flex items-center justify-between py-4 border-b border-slate-100">
                    <div>
                      <p className="font-bold text-slate-800">Allow New Registrations</p>
                      <p className="text-xs text-slate-500">If disabled, new users cannot sign up.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={systemConfig.allowRegistration} onChange={() => setSystemConfig({...systemConfig, allowRegistration: !systemConfig.allowRegistration})} />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between py-4 border-b border-slate-100">
                    <div>
                      <p className="font-bold text-slate-800">Maintenance Mode</p>
                      <p className="text-xs text-slate-500">Disable system access for non-admins.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={systemConfig.maintenanceMode} onChange={() => setSystemConfig({...systemConfig, maintenanceMode: !systemConfig.maintenanceMode})} />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Audit Log Retention (Days)</label>
                    <select className="w-full md:w-48 p-2.5 border border-slate-300 rounded-lg bg-white" value={systemConfig.logRetentionDays} onChange={(e) => setSystemConfig({...systemConfig, logRetentionDays: e.target.value})}>
                      <option value="30">30 Days</option>
                      <option value="60">60 Days</option>
                      <option value="90">90 Days</option>
                      <option value="365">1 Year</option>
                    </select>
                  </div>
                </div>
              )}

              {/* SAVE BUTTON */}
              <div className="mt-8 flex justify-end">
                <button 
                  type="submit" 
                  disabled={saveStatus === 'saving'}
                  className={`px-8 py-3 rounded-xl text-white font-bold shadow-lg transition-all flex items-center gap-2 ${
                    saveStatus === 'saving' ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200'
                  }`}
                >
                  {saveStatus === 'saving' ? 'Saving Changes...' : 'Save Configuration'}
                </button>
              </div>

            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminSettings;