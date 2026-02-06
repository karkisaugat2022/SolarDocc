import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Finding, SolarProject } from '../types';

interface DigitalTwinProps {
  projectId: string;
  findings: Finding[];
  setFindings: (findings: Finding[] | ((prev: Finding[]) => Finding[])) => void;
  userRole: 'admin' | 'client';
  projectData?: SolarProject;
  onUpdateMedia?: (assetId: string, type: 'thermal' | 'rgb', data: string) => void;
}

const CLUSTERS = ['A', 'B', 'C', 'D'];
const ASSETS = Array.from({ length: 12 }, (_, i) => ({
  id: `DJI_NODE_00${i + 100}`, 
  label: `${CLUSTERS[i % 4]}${Math.floor(i / 4) + 1}`,
  cluster: CLUSTERS[i % 4], 
  row: Math.floor(i / 4) + 1,
}));

const DEFECT_TYPES = ["Hotspot", "Crack", "Soiling", "Diode Failure", "Delamination", "PID", "Vegetation", "Glass Breakage"];

const DigitalTwin: React.FC<DigitalTwinProps> = ({ projectId, findings, setFindings, userRole, projectData, onUpdateMedia }) => {
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'RGB' | 'Thermal'>('Thermal');
  const [activeFinding, setActiveFinding] = useState<Finding | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const hiddenFileInput = useRef<HTMLInputElement>(null);
  const [pendingUploadType, setPendingUploadType] = useState<'thermal' | 'rgb' | null>(null);

  const isAdmin = userRole === 'admin';
  const projectFindings = useMemo(() => findings.filter(f => f.projectId === projectId), [findings, projectId]);
  
  const currentMedia = useMemo(() => {
    if (!selectedAssetId) return null;
    return projectData?.injectedMedia?.[selectedAssetId] || {};
  }, [selectedAssetId, projectData]);

  const currentImageSrc = viewMode === 'RGB' ? currentMedia?.rgb : currentMedia?.thermal;

  const updateFinding = (id: string, updates: Partial<Finding>) => {
    setFindings(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const handleCreateFinding = (e: React.MouseEvent) => {
    if (!isAdmin || !selectedAssetId || !containerRef.current || !currentImageSrc) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newF: Finding = {
      id: `F${Date.now()}`,
      projectId,
      componentId: selectedAssetId,
      type: 'Hotspot',
      severity: 'Medium',
      deltaT: '2.5',
      action: 'Further analysis required',
      notes: '',
      visualObservation: 'Thermal signature detected',
      observationDetails: '',
      x: x - 4,
      y: y - 4,
      width: 8,
      height: 8,
      color: '#ef4444',
      rotation: 0
    };
    
    setFindings(prev => [...prev, newF]);
    setActiveFinding(newF);
  };

  const triggerUpload = (type: 'thermal' | 'rgb') => {
    setPendingUploadType(type);
    hiddenFileInput.current?.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedAssetId && pendingUploadType && onUpdateMedia) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateMedia(selectedAssetId, pendingUploadType, reader.result as string);
        setPendingUploadType(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const ClusterMap = () => (
    <div className="flex-1 bg-[#0a0f1e] p-10 relative overflow-hidden flex flex-col items-center justify-center min-h-[600px]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#1e293b_0%,_#0a0f1e_100%)] opacity-50" />
      <div className="text-center mb-16 relative z-10">
         <div className="flex items-center justify-center gap-3 mb-4">
           <span className="bg-blue-600/20 text-blue-400 px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-blue-500/20">
             {projectData?.client || 'FIFTY HERTZ'} ASSET
           </span>
         </div>
         <h2 className="text-white text-4xl font-black uppercase tracking-tight mb-2">{projectData?.name || 'Mapping Area'}</h2>
         <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Select an active node to view multispectral data</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full max-w-6xl relative z-10 px-6">
        {ASSETS.map(asset => {
          const defects = projectFindings.filter(f => f.componentId === asset.id);
          const hasData = !!(projectData?.injectedMedia?.[asset.id]?.thermal || projectData?.injectedMedia?.[asset.id]?.rgb);
          return (
            <div 
              key={asset.id}
              onClick={() => setSelectedAssetId(asset.id)}
              className={`group h-32 md:h-44 border-2 rounded-[32px] md:rounded-[40px] relative flex flex-col items-center justify-center cursor-pointer transition-all duration-500 overflow-hidden ${
                defects.length > 0 
                  ? 'bg-red-500/10 border-red-500/40 shadow-[0_0_30px_rgba(239,68,68,0.2)]' 
                  : hasData 
                    ? 'bg-blue-600/10 border-blue-500/30' 
                    : 'bg-white/[0.02] border-white/10 hover:border-white/30'
              }`}
            >
              <div className="absolute top-4 right-6 text-[10px] font-black text-white/10 uppercase group-hover:text-white/30 transition-colors">NODE {asset.id.split('_').pop()}</div>
              <span className={`text-5xl md:text-7xl font-black uppercase tracking-tighter transition-all duration-500 ${
                defects.length > 0 ? 'text-red-500 scale-110' : 'text-white/20 group-hover:text-white/60 group-hover:scale-105'
              }`}>
                {asset.label}
              </span>
              {hasData && <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                <div className="w-1 h-1 rounded-full bg-blue-500" />
                <div className="w-1 h-1 rounded-full bg-emerald-500" />
              </div>}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col lg:flex-row bg-[#f8fafc] overflow-hidden">
      <input type="file" ref={hiddenFileInput} onChange={handleFileUpload} className="hidden" accept="image/*" />
      {!selectedAssetId ? <ClusterMap /> : (
        <div className="flex-1 flex flex-col bg-white animate-in slide-in-from-bottom duration-700">
           <div className="h-20 border-b px-10 flex items-center justify-between z-20 bg-white">
              <button onClick={() => { setSelectedAssetId(null); setActiveFinding(null); }} className="text-[10px] font-black text-slate-400 hover:text-blue-600 uppercase tracking-widest flex items-center gap-3 transition-colors">
                <span className="text-lg">←</span> Site Mapping
              </button>
              <div className="flex gap-4 items-center">
                <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                  <button onClick={() => setViewMode('RGB')} className={`px-6 py-2.5 text-[10px] font-black rounded-xl transition-all ${viewMode === 'RGB' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}>Visual RGB</button>
                  <button onClick={() => setViewMode('Thermal')} className={`px-6 py-2.5 text-[10px] font-black rounded-xl transition-all ${viewMode === 'Thermal' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}>Thermal IR</button>
                </div>
                {isAdmin && (
                  <div className="flex gap-2">
                     <button onClick={() => triggerUpload('thermal')} className="px-5 py-3 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest">Upload IR</button>
                     <button onClick={() => triggerUpload('rgb')} className="px-5 py-3 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest">Upload RGB</button>
                  </div>
                )}
              </div>
           </div>
           <div className="flex-1 flex items-center justify-center relative bg-slate-50 p-12 overflow-auto">
              {!currentImageSrc ? (
                <div className="text-center p-16 bg-white rounded-[40px] border shadow-2xl max-w-sm">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6">📉</div>
                  <h3 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tight">Node Uninitialized</h3>
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest opacity-60 mb-8">No data synced for {projectData?.client}.</p>
                  {isAdmin && <button onClick={() => triggerUpload('thermal')} className="w-full bg-blue-600 text-white font-black py-4 rounded-xl text-[10px] uppercase tracking-widest hover:bg-blue-700">Initialize Node</button>}
                </div>
              ) : (
                <div ref={containerRef} onClick={handleCreateFinding} className="relative shadow-2xl bg-black rounded-3xl overflow-hidden cursor-crosshair border-8 border-white ring-1 ring-slate-200" style={{ width: 'fit-content' }}>
                  <img src={currentImageSrc} className="max-w-full max-h-[70vh] block select-none" draggable={false} />
                  {projectFindings.filter(f => f.componentId === selectedAssetId).map(f => (
                    <div 
                      key={f.id} 
                      onClick={(e) => { e.stopPropagation(); setActiveFinding(f); }}
                      className={`absolute border-2 transition-all ${activeFinding?.id === f.id ? 'ring-4 ring-white/30 scale-105' : 'hover:scale-105'}`} 
                      style={{ 
                        left: `${f.x}%`, top: `${f.y}%`, width: `${f.width}%`, height: `${f.height}%`, 
                        borderColor: f.color, backgroundColor: `${f.color}20`, transform: `rotate(${f.rotation}deg)`,
                        cursor: isAdmin ? 'move' : 'pointer'
                      }}
                    >
                       <div className="absolute -top-7 left-0 px-2.5 py-1 bg-black text-white text-[8px] font-black uppercase whitespace-nowrap rounded-sm">
                         {f.type} {f.deltaT && `+${f.deltaT}°C`}
                       </div>
                    </div>
                  ))}
                </div>
              )}
           </div>
        </div>
      )}
      {activeFinding && (
        <aside className="w-[400px] bg-white border-l flex flex-col shadow-2xl z-20 animate-in slide-in-from-right duration-500">
          <div className="p-8 border-b bg-slate-50/50 flex justify-between items-center">
             <div>
               <h3 className="font-black text-slate-900 text-lg uppercase tracking-tight">Anomaly Specs</h3>
               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">DETECTION: {activeFinding.id}</p>
             </div>
             <button onClick={() => setActiveFinding(null)} className="text-slate-300 hover:text-slate-900 transition-colors text-xl">✕</button>
          </div>
          <div className="p-8 space-y-8 flex-1 overflow-y-auto">
             <div className="space-y-3">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Classification</label>
               <select disabled={!isAdmin} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl text-xs font-black outline-none" value={activeFinding.type} onChange={(e) => updateFinding(activeFinding.id, { type: e.target.value })}>{DEFECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select>
             </div>
             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Delta T (°C)</label>
                  <input type="number" step="0.1" disabled={!isAdmin} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl text-xs font-black outline-none" value={activeFinding.deltaT} onChange={(e) => updateFinding(activeFinding.id, { deltaT: e.target.value })} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Severity</label>
                  <select disabled={!isAdmin} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl text-xs font-black outline-none" value={activeFinding.severity} onChange={(e) => updateFinding(activeFinding.id, { severity: e.target.value })}>
                    <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
                  </select>
                </div>
             </div>
             <div className="space-y-3">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Engineering Logs</label>
               <textarea disabled={!isAdmin} className="w-full bg-slate-50 border border-slate-100 p-6 rounded-3xl text-xs font-bold h-56 outline-none leading-relaxed" value={activeFinding.notes} onChange={(e) => updateFinding(activeFinding.id, { notes: e.target.value })} />
             </div>
          </div>
          {isAdmin && (
            <div className="p-8 border-t bg-white flex gap-4">
              <button onClick={() => { setFindings(p => p.filter(f => f.id !== activeFinding.id)); setActiveFinding(null); }} className="flex-1 px-4 py-4 border border-red-100 text-red-500 font-black text-[10px] uppercase tracking-widest rounded-xl">Delete</button>
              <button onClick={() => setActiveFinding(null)} className="flex-[2] bg-blue-600 text-white font-black py-4 rounded-xl text-[10px] uppercase tracking-widest shadow-xl shadow-blue-500/10">Sync Specs</button>
            </div>
          )}
        </aside>
      )}
    </div>
  );
};

export default DigitalTwin;