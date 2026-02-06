
import React, { useState, useMemo } from 'react';
import ProjectModal from './ProjectModal';
import { SolarProject, User, Finding } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface DashboardProps {
  onSelectSite: (siteName: string) => void;
  projects: SolarProject[];
  users: User[];
  onAddProject: (p: any) => void;
  onAddClient: (userData: any) => void;
  currentUser: User;
  findings: Finding[];
  onDeleteProject: (id: string) => void;
}

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#06b6d4', '#0ea5e9', '#38bdf8'];

const Dashboard: React.FC<DashboardProps> = ({ 
  onSelectSite, 
  projects, 
  users, 
  onAddProject, 
  onAddClient,
  currentUser,
  findings,
  onDeleteProject
}) => {
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  
  const [clientForm, setClientForm] = useState({
    name: '',
    email: '',
    username: '',
    password: ''
  });

  const isAdmin = currentUser.role === 'admin';
  const visibleProjects = useMemo(() => {
    return isAdmin ? projects : projects.filter(p => p.client === currentUser.clientName || p.client === currentUser.username);
  }, [isAdmin, projects, currentUser]);

  const projectsGroupedByClient = useMemo(() => {
    const groups: Record<string, SolarProject[]> = {};
    visibleProjects.forEach(p => {
      const client = p.client || 'Fifty Hertz Tech';
      if (!groups[client]) groups[client] = [];
      groups[client].push(p);
    });
    return groups;
  }, [visibleProjects]);

  // Fix: Compute entries in a separate useMemo to avoid TS unknown type errors in JSX on line 155
  const groupedEntries = useMemo(() => 
    Object.entries(projectsGroupedByClient) as [string, SolarProject[]][],
    [projectsGroupedByClient]
  );

  const activeFindings = useMemo(() => {
    const projectIds = visibleProjects.map(p => p.id);
    return findings.filter(f => projectIds.includes(f.projectId));
  }, [findings, visibleProjects]);

  const totalCapacity = useMemo(() => 
    visibleProjects.reduce((acc, p) => acc + parseFloat(p.capacity || '0'), 0), 
  [visibleProjects]);

  const estimatedRevenue = useMemo(() => {
    const amount = totalCapacity * 6300;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  }, [totalCapacity]);

  const energySaved = useMemo(() => (totalCapacity * 63.4).toLocaleString(undefined, { maximumFractionDigits: 1 }), [totalCapacity]);
  const co2Offset = useMemo(() => (totalCapacity * 44.2).toLocaleString(undefined, { maximumFractionDigits: 1 }), [totalCapacity]);
  
  const distribution = useMemo(() => {
    const counts: Record<string, number> = {};
    activeFindings.forEach(f => counts[f.type] = (counts[f.type] || 0) + 1);
    const total = activeFindings.length || 1;
    return Object.entries(counts).map(([name, value], i) => ({
      name: name.toUpperCase(),
      value,
      percentage: Math.round((value / total) * 100),
      color: COLORS[i % COLORS.length]
    })).sort((a, b) => b.value - a.value);
  }, [activeFindings]);

  const handleRegisterClient = () => {
    if (!clientForm.name || !clientForm.username || !clientForm.password) {
      alert("Please fill in all mandatory client fields.");
      return;
    }
    onAddClient(clientForm);
    setIsClientModalOpen(false);
    setClientForm({ name: '', email: '', username: '', password: '' });
  };

  const clientsForModal = useMemo(() => {
    const fromUsers = users.filter(u => u.role === 'client').map(u => u.clientName || u.username);
    return Array.from(new Set(['Fifty Hertz Tech', ...fromUsers]));
  }, [users]);

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 animate-in fade-in duration-700 h-full overflow-y-auto pb-32 max-w-[1600px] mx-auto bg-[#f8fafc]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl md:text-[40px] font-black text-[#1e293b] tracking-tight leading-none mb-2">Portfolio Analytics</h1>
          <p className="text-slate-400 font-bold text-sm md:text-lg uppercase tracking-widest">
            Asset Intelligence Network v3.1
          </p>
        </div>
        
        <div className="flex items-center gap-6 md:gap-8">
          <div className="text-right">
             <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Capacity</p>
             <p className="text-xl md:text-3xl font-black text-[#2563eb] flex items-center gap-2">
               {totalCapacity.toFixed(2)} <span className="text-sm md:text-lg font-bold">MW</span>
             </p>
          </div>
          <div className="text-right">
             <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Neural Accuracy</p>
             <p className="text-xl md:text-3xl font-black text-slate-800 tracking-tighter">98.4%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 md:gap-6">
        {[
          { label: "Anomalies Logged", value: activeFindings.length, sub: "Detection complete", color: "text-[#2563eb]", icon: "📊" },
          { label: "Revenue Recovery", value: estimatedRevenue, sub: "Annualized optimization", color: "text-blue-600", icon: "💰" },
          { label: "Energy Saved", value: `${energySaved} MWh`, sub: "Thermal gain", color: "text-amber-500", icon: "⚡" },
          { label: "CO2 Offset", value: `${co2Offset} T`, sub: "Sustainability index", color: "text-emerald-500", icon: "🌱" },
          { label: "Critical Priority", value: activeFindings.filter(f => f.severity === 'Critical').length, sub: "Immediate Action", color: "text-red-500", icon: "⚠️" },
          { label: "High Severity", value: activeFindings.filter(f => f.severity === 'High').length, sub: "Standard Action", color: "text-orange-500", icon: "🔥" }
        ].map((item, i) => (
          <div key={i} className="bg-white p-6 md:p-8 rounded-[32px] md:rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group hover:border-blue-200 transition-all">
            <div className="relative z-10">
              <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 md:mb-4">{item.label}</p>
              <p className={`text-xl md:text-2xl font-black ${item.color} mb-3 md:mb-4 tracking-tighter`}>{item.value}</p>
              <p className="text-[9px] md:text-[10px] font-bold text-slate-300 uppercase tracking-widest">{item.sub}</p>
            </div>
            <div className="absolute top-6 right-6 text-4xl md:text-6xl opacity-[0.03] grayscale group-hover:opacity-10 transition-opacity">{item.icon}</div>
          </div>
        ))}
      </div>

      <div className="bg-white p-6 md:p-12 rounded-[32px] md:rounded-[48px] border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="flex justify-between items-center mb-12 md:mb-16">
          <h3 className="text-[10px] md:text-xs font-black text-slate-800 uppercase tracking-[0.2em]">Defect Distribution Analysis (%)</h3>
          <div className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-widest">Live Audit</div>
        </div>
        
        <div className="flex flex-col items-center">
          <div className="w-full h-48 md:h-80 mb-12">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution}
                  innerRadius={0}
                  outerRadius={window.innerWidth < 768 ? 90 : 140}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="#fff"
                  strokeWidth={2}
                >
                  {distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.1)', fontSize: '11px', fontWeight: 'bold', padding: '16px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full">
            {distribution.map((item, i) => (
              <div key={i} className="flex justify-between items-center px-6 py-5 bg-[#f8fafc] rounded-[24px] border border-slate-100 transition-all hover:border-blue-200 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-[10px] font-black text-[#64748b] uppercase tracking-widest">{item.name}</span>
                </div>
                <span className="text-sm font-black text-[#1e293b]">{item.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[24px] md:rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 md:p-10 border-b border-slate-100 flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center bg-[#f8fafc]/50">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-6 md:h-8 bg-[#2563eb] rounded-full" />
            <h3 className="text-lg md:text-xl font-black text-slate-800 tracking-tight">Portfolio Assets</h3>
          </div>
          {isAdmin && (
            <div className="flex gap-2 md:gap-4">
              <button onClick={() => setIsClientModalOpen(true)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 md:px-8 py-3 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all">
                 👤 Client
              </button>
              <button onClick={() => setIsProjectModalOpen(true)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 md:px-12 py-4 bg-[#2563eb] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-2xl shadow-blue-600/20 hover:bg-blue-700 transition-all">
                + Ingest Project
              </button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[900px]">
            <thead className="bg-[#f8fafc] text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100">
              <tr>
                <th className="px-8 md:px-12 py-6">Project Signature</th>
                <th className="px-6 py-6">Operational Location</th>
                <th className="px-6 py-6">System Peak</th>
                <th className="px-6 py-6">Pipeline Status</th>
                <th className="px-6 py-6">Telemetry Context</th>
                <th className="px-8 md:px-12 py-6">Action Hub</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {groupedEntries.map(([client, groupProjects]) => (
                <React.Fragment key={client}>
                  <tr className="bg-slate-50/50">
                    <td colSpan={6} className="px-8 md:px-12 py-4 md:py-5">
                      <div className="flex items-center gap-3">
                        <span className="text-[#2563eb] font-black">●</span>
                        <span className="text-sm font-black text-slate-800 uppercase tracking-tight">{client} Portfolio</span>
                        <span className="bg-blue-100 text-[#2563eb] px-3 py-1 rounded-full text-[9px] font-black">{groupProjects.length} SITES</span>
                      </div>
                    </td>
                  </tr>
                  {groupProjects.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-all group">
                      <td className="px-8 md:px-12 py-8 md:py-10">
                        <p className="font-black text-slate-900 text-base md:text-lg tracking-tight mb-1">{p.name}</p>
                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">ID: {p.id.substring(0, 8)}</p>
                      </td>
                      <td className="px-6 py-8 md:py-10 text-slate-500 text-sm font-bold flex items-center gap-3 mt-4">
                         <span className="text-slate-300 text-xl">📍</span> {p.location}
                      </td>
                      <td className="px-6 py-8 md:py-10 text-slate-800 text-sm md:text-base font-black tracking-tighter">{p.capacity} MWp</td>
                      <td className="px-6 py-8 md:py-10">
                        <span className="bg-emerald-50 text-emerald-600 px-5 py-2 rounded-full text-[9px] font-black border border-emerald-100 uppercase tracking-[0.2em]">
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-8 md:py-10 text-slate-400 text-[10px] font-bold leading-relaxed max-w-[200px]">
                        {p.pipelineInfo || 'Diagnostic Link Pending Synchronization'}
                      </td>
                      <td className="px-8 md:px-12 py-8 md:py-10">
                        <div className="flex items-center gap-3 md:gap-5">
                          <button onClick={() => onSelectSite(p.name)} className="flex items-center gap-3 bg-[#2563eb] text-white px-6 md:px-8 py-3 md:py-4 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-500/10 hover:bg-blue-700 transition-all">
                            Spatial Mapping
                          </button>
                          {isAdmin && (
                            <button onClick={() => onDeleteProject(p.id)} className="text-slate-200 hover:text-red-500 transition-colors p-3 rounded-xl hover:bg-red-50">
                              🗑
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isClientModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden p-8 md:p-12 animate-in zoom-in-95">
            <h2 className="text-2xl font-black text-slate-800 mb-2">Register Client Access</h2>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-10">Portfolio Provisioning System</p>
            <div className="space-y-4 mb-10">
              <input type="text" placeholder="Entity Name" className="w-full bg-slate-50 border border-slate-200 p-5 rounded-2xl text-sm font-bold outline-none" value={clientForm.name} onChange={e => setClientForm({...clientForm, name: e.target.value})} />
              <input type="email" placeholder="Contact Email" className="w-full bg-slate-50 border border-slate-200 p-5 rounded-2xl text-sm font-bold outline-none" value={clientForm.email} onChange={e => setClientForm({...clientForm, email: e.target.value})} />
              <input type="text" placeholder="Access Username" className="w-full bg-slate-50 border border-slate-200 p-5 rounded-2xl text-sm font-bold outline-none" value={clientForm.username} onChange={e => setClientForm({...clientForm, username: e.target.value})} />
              <input type="password" placeholder="Secure Key" className="w-full bg-slate-50 border border-slate-200 p-5 rounded-2xl text-sm font-bold outline-none" value={clientForm.password} onChange={e => setClientForm({...clientForm, password: e.target.value})} />
            </div>
            <div className="flex gap-4">
              <button onClick={() => setIsClientModalOpen(false)} className="flex-1 py-5 border border-slate-200 text-slate-400 font-black text-[10px] uppercase rounded-2xl tracking-widest">Abort</button>
              <button onClick={handleRegisterClient} className="flex-2 bg-[#2563eb] text-white font-black py-5 px-10 rounded-2xl text-[10px] uppercase tracking-widest shadow-2xl">Provision</button>
            </div>
          </div>
        </div>
      )}

      <ProjectModal 
        isOpen={isProjectModalOpen} 
        onClose={() => setIsProjectModalOpen(false)} 
        onSave={onAddProject} 
        clients={clientsForModal} 
      />
    </div>
  );
};

export default Dashboard;
