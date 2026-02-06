import React from 'react';
import { AppRoute, User } from '../types';
import { useNavigate, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
  activeRoute: AppRoute;
  selectedSite?: string;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => void;
  currentUser: User;
}

const Logo = () => (
  <div className="flex items-center gap-3 mb-10">
    <div className="w-12 h-12 rounded-[18px] bg-blue-600 flex items-center justify-center shadow-2xl shadow-blue-500/30">
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7 text-white" stroke="currentColor" strokeWidth="2.5">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
    <div className="flex flex-col">
      <span className="text-2xl font-[900] text-[#1e293b] leading-none tracking-tighter">SolarDoc</span>
      <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">Asset Intelligence</span>
    </div>
  </div>
);

const Layout: React.FC<LayoutProps> = ({ children, selectedSite, onLogout, currentUser }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isDetailView = location.pathname.includes('digital_twin') || location.pathname.includes('reports');

  const NavItem = ({ icon, label, path, isActive }: any) => (
    <button
      onClick={() => navigate(path)}
      className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all text-sm font-black uppercase tracking-widest ${
        isActive
          ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20'
          : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
      }`}
    >
      <span className="text-lg">{icon}</span>
      {label}
    </button>
  );

  return (
    <div className="flex h-screen w-screen bg-[#f8fafc] font-inter text-[#1e293b] overflow-hidden">
      <aside className="w-[320px] bg-white border-r border-slate-100 flex flex-col p-8 z-30 flex-shrink-0 shadow-sm">
        <Logo />

        <nav className="flex-1 space-y-3">
          <NavItem icon="▦" label="Portfolio" path="/" isActive={location.pathname === '/'} />
          <NavItem icon="🔬" label="Diagnostic Lab" path="/inspection" isActive={location.pathname === '/inspection'} />

          {isDetailView && selectedSite && (
            <div className="mt-12 animate-in slide-in-from-left-4 duration-500">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.25em] mb-6 px-4">Asset Context</p>
              <div className="space-y-3">
                <NavItem icon="📍" label="Digital Twin" path="/digital_twin" isActive={location.pathname === '/digital_twin'} />
                <NavItem icon="📄" label="Technical Report" path="/reports" isActive={location.pathname === '/reports'} />
              </div>
            </div>
          )}
        </nav>

        <div className="mt-auto pt-8 border-t border-slate-50">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs">
                {currentUser.username.substring(0, 2).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black text-slate-900">{currentUser.username}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{currentUser.role}</span>
              </div>
            </div>
            <button onClick={onLogout} className="text-slate-300 hover:text-red-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-50 px-10 flex items-center justify-between z-20 flex-shrink-0">
          <div className="flex items-center gap-4">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Live Link: <span className="text-slate-900">{selectedSite || 'Global'}</span></span>
          </div>
          <div className="flex items-center gap-6">
             <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
               {currentUser.role === 'admin' ? 'Root Access' : 'Client Restricted'}
             </span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-[#f8fafc]">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;