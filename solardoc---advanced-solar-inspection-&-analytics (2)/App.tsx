import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import DigitalTwin from './components/DigitalTwin';
import Reports from './components/Reports';
import Inspection from './components/Inspection';
import { AppRoute, SolarProject, User, Finding } from './types';
import { apiService } from './services/apiService';

const INITIAL_ADMIN = { 
  username: 'admin', 
  password: 'admin123', 
  role: 'admin' as const, 
  clientName: 'Fifty Hertz Tech' 
};

const Login: React.FC<{ onLogin: (user: User) => void, users: User[] }> = ({ onLogin, users }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const allUsers = [...users, INITIAL_ADMIN];
    const foundUser = allUsers.find(u => 
      u.username.toLowerCase() === username.trim().toLowerCase() && 
      u.password === password.trim()
    );
    if (foundUser) {
      setTimeout(() => onLogin(foundUser), 800);
    } else {
      setError('System authentication failed.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6 relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_#eff6ff_0%,_transparent_50%)]" />
      <div className="w-full max-w-md bg-white rounded-[60px] p-16 shadow-2xl relative z-10 border border-white">
        <div className="flex flex-col items-center mb-12">
          <div className="w-20 h-20 rounded-[28px] bg-blue-600 flex items-center justify-center shadow-2xl shadow-blue-500/40 mb-8">
            <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 text-white" stroke="currentColor" strokeWidth="2.5">
               <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-5xl font-[900] text-slate-900 tracking-tighter mb-2 leading-none">SolarDoc</h1>
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em]">Asset Intelligence Hub</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-3">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Authorized ID</label>
             <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-8 py-5 font-bold outline-none focus:bg-white focus:ring-4 ring-blue-50 transition-all" placeholder="Username" />
          </div>
          <div className="space-y-3">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Security Key</label>
             <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-8 py-5 font-bold outline-none focus:bg-white focus:ring-4 ring-blue-50 transition-all" placeholder="••••••••" />
          </div>
          {error && <p className="text-red-500 text-center font-black text-[10px] uppercase tracking-widest">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-black py-6 rounded-[24px] shadow-2xl shadow-blue-600/30 hover:bg-blue-700 transition-all uppercase tracking-[0.2em] text-[11px] active:scale-95">
            {loading ? 'Validating...' : 'Authorize Access'}
          </button>
        </form>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('solardoc_active_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<SolarProject[]>([]);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [selectedSite, setSelectedSite] = useState<string | undefined>(localStorage.getItem('solardoc_selectedSite') || undefined);

  const refreshData = useCallback(async () => {
    try {
      const [uList, pList, fList] = await Promise.all([
        apiService.getUsers(),
        apiService.getProjects(),
        apiService.getFindings()
      ]);
      setUsers(uList);
      setProjects(pList);
      setFindings(fList);
    } catch (err) {
      console.warn("API Service disconnected. Check your DATABASE_URL in Netlify.");
    }
  }, []);

  useEffect(() => {
    if (user) refreshData();
  }, [user, refreshData]);

  const handleLogin = (u: User) => {
    localStorage.setItem('solardoc_active_user', JSON.stringify(u));
    setUser(u);
  };

  const handleLogout = () => {
    localStorage.removeItem('solardoc_active_user');
    localStorage.removeItem('solardoc_selectedSite');
    setUser(null);
  };

  const handleSelectSite = (site: string) => {
    setSelectedSite(site);
    localStorage.setItem('solardoc_selectedSite', site);
  };

  if (!user) return <Login onLogin={handleLogin} users={users} />;

  const currentProject = projects.find(p => p.name === selectedSite) || projects[0];

  return (
    <Router>
      <Layout activeRoute={AppRoute.DASHBOARD} selectedSite={selectedSite || projects[0]?.name} onNavigate={() => {}} onLogout={handleLogout} currentUser={user}>
        <Routes>
          <Route path="/" element={
            <Dashboard 
              onSelectSite={handleSelectSite} 
              projects={projects} 
              users={users} 
              onAddProject={async (data) => { await apiService.addProject(data); refreshData(); }} 
              onAddClient={async (data) => { await apiService.addUser(data); refreshData(); }} 
              currentUser={user} 
              findings={findings} 
              onDeleteProject={async (id) => { await apiService.deleteProject(id); refreshData(); }} 
            />
          } />
          <Route path="/digital_twin" element={
            <DigitalTwin 
              projectId={currentProject?.id || ''} 
              findings={findings} 
              setFindings={async (next) => {
                const updated = typeof next === 'function' ? next(findings) : next;
                setFindings(updated);
                await apiService.syncFindings(updated);
              }} 
              userRole={user.role} 
              projectData={currentProject}
              onUpdateMedia={async (assetId, type, data) => {
                const media = { ...(currentProject.injectedMedia || {}) };
                media[assetId] = { ...(media[assetId] || {}), [type]: data };
                await apiService.updateProject(currentProject.id, { injectedMedia: media });
                refreshData();
              }}
            />
          } />
          <Route path="/reports" element={<Reports selectedSite={selectedSite || projects[0]?.name} findings={findings.filter(f => f.projectId === currentProject?.id)} userRole={user.role} />} />
          <Route path="/inspection" element={<Inspection />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;