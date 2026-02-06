
import React, { useState, useRef } from 'react';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: any) => void;
  clients: string[];
}

const ProjectModal: React.FC<ProjectModalProps> = ({ isOpen, onClose, onSave, clients }) => {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [methodology, setMethodology] = useState<'drone' | 'walkthrough'>('drone');
  
  const thermalInputRef = useRef<HTMLInputElement>(null);
  const rgbInputRef = useRef<HTMLInputElement>(null);
  
  const [thermalPreviews, setThermalPreviews] = useState<string[]>([]);
  const [rgbPreviews, setRgbPreviews] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    client: clients[0] || 'Fifty Hertz Tech',
    siteName: '',
    region: 'Nepal',
    capacity: '10',
    sensorModel: 'DJI Mavic 3 Thermal',
    altitude: '50',
    gsd: '2.5',
    frontOverlap: '80',
    sideOverlap: '70',
    thermalUnit: 'FLIR T1020 Professional',
    angle: 'Perpendicular (Direct)',
    irradiance: '600',
    weather: 'Clear Sky'
  });

  if (!isOpen) return null;

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>, type: 'thermal' | 'rgb') => {
    const files = Array.from(e.target.files || []) as File[];
    const promises = files.map(file => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises).then(results => {
      if (type === 'thermal') setThermalPreviews(results);
      else setRgbPreviews(results);
    });
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 3));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleSave = () => {
    if (!formData.siteName || !formData.client) {
      alert("Please complete Site Details first.");
      setStep(1);
      return;
    }

    setIsProcessing(true);

    const mediaMap: Record<string, { thermal?: string; rgb?: string }> = {};
    const count = Math.max(thermalPreviews.length, rgbPreviews.length);
    
    for (let i = 0; i < count; i++) {
      const assetId = `DJI_NEW_00100${i}`;
      mediaMap[assetId] = {
        thermal: thermalPreviews[i] || undefined,
        rgb: rgbPreviews[i] || undefined
      };
    }

    setTimeout(() => {
      onSave({
        ...formData,
        methodology,
        injectedMedia: mediaMap
      });
      setIsProcessing(false);
      onClose();
      setStep(1);
      setThermalPreviews([]);
      setRgbPreviews([]);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-[900px] rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="px-12 py-10 flex justify-between items-start">
          <div>
            <h2 className="text-[36px] font-black text-[#1e293b] tracking-tight leading-tight">
              {step === 1 ? 'Sync Digital Twin' : 'Project Configuration'}
            </h2>
            <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">
              {step === 1 ? 'DIAGNOSTIC PIPELINE STAGE 1 OF 3' : `STEP ${step} OF 3 • DIGITAL TWIN SETUP`}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-slate-600 transition-colors text-3xl">✕</button>
        </div>

        {/* Step Indicators (Visible for Step 2 and 3) */}
        {step > 1 && (
          <div className="flex border-b border-slate-50 px-12">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex-1 relative py-6 flex flex-col items-center">
                <span className={`text-[10px] font-black uppercase tracking-widest ${step === s ? 'text-[#2563eb]' : 'text-slate-300'}`}>
                  {s === 1 ? '1 SITE DETAILS' : s === 2 ? '2 INSPECTION SPECS' : '3 DATA INGESTION'}
                </span>
                {step === s && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-1 bg-[#2563eb] w-1/2 rounded-t-full" />}
              </div>
            ))}
          </div>
        )}

        <div className="p-12 overflow-y-auto max-h-[65vh]">
          {step === 1 && (
            <div className="grid grid-cols-2 gap-x-12 gap-y-10 animate-in fade-in slide-in-from-bottom-2">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Client Portfolio</label>
                <select 
                  value={formData.client} 
                  onChange={e => setFormData({...formData, client: e.target.value})} 
                  className="w-full bg-[#f8f9fc] border-none rounded-2xl px-6 py-5 text-sm font-bold outline-none focus:ring-2 ring-blue-500/10 appearance-none cursor-pointer shadow-sm"
                >
                  <option value="Fifty Hertz Tech">Fifty Hertz Tech</option>
                  {clients.filter(c => c !== 'Fifty Hertz Tech').map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Project Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Kathmandu Solar" 
                  value={formData.siteName} 
                  onChange={e => setFormData({...formData, siteName: e.target.value})} 
                  className="w-full bg-[#f8f9fc] border-none rounded-2xl px-6 py-5 text-sm font-bold outline-none placeholder:text-slate-300 shadow-sm" 
                />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Region</label>
                <input 
                  type="text" 
                  value={formData.region} 
                  onChange={e => setFormData({...formData, region: e.target.value})} 
                  className="w-full bg-[#f8f9fc] border-none rounded-2xl px-6 py-5 text-sm font-bold outline-none shadow-sm" 
                />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">System Peak (MW)</label>
                <input 
                  type="number" 
                  value={formData.capacity} 
                  onChange={e => setFormData({...formData, capacity: e.target.value})} 
                  className="w-full bg-[#f8f9fc] border-none rounded-2xl px-6 py-5 text-sm font-bold outline-none shadow-sm" 
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2">
              <div className="text-center">
                 <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8">Collection Methodology</p>
                 <div className="grid grid-cols-2 gap-8">
                    <button 
                      onClick={() => setMethodology('drone')} 
                      className={`p-10 rounded-[32px] border-2 transition-all flex flex-col items-center gap-4 relative ${methodology === 'drone' ? 'border-[#2563eb] bg-white' : 'border-[#f1f5f9] bg-white opacity-60'}`}
                    >
                       <span className="text-4xl mb-2">🛸</span>
                       <div className="text-center">
                          <p className="font-black text-slate-900 text-lg">Aerial Drone Survey</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Photogrammetry Mapping</p>
                       </div>
                    </button>
                    <button 
                      onClick={() => setMethodology('walkthrough')} 
                      className={`p-10 rounded-[32px] border-2 transition-all flex flex-col items-center gap-4 relative ${methodology === 'walkthrough' ? 'border-[#2563eb] bg-white' : 'border-[#f1f5f9] bg-white opacity-60'}`}
                    >
                       <span className="text-4xl mb-2">📸</span>
                       <div className="text-center">
                          <p className="font-black text-slate-900 text-lg">Ground Walkthrough</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Manual Thermal Scan</p>
                       </div>
                    </button>
                 </div>
              </div>

              {methodology === 'drone' ? (
                <div className="space-y-8">
                  <div className="bg-[#f0f7ff] p-6 rounded-2xl flex items-center gap-4 border border-blue-100">
                    <span className="text-xl">✈️</span>
                    <p className="text-[11px] font-bold text-blue-600 leading-relaxed uppercase tracking-wider">
                      Provide flight parameters to ensure accurate photogrammetry stitching and thermal mapping.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-x-12 gap-y-8">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Camera / Sensor Model</label>
                      <select className="w-full bg-[#f8f9fc] rounded-2xl px-6 py-5 text-sm font-bold outline-none border-none shadow-sm">
                        <option>📷 DJI Mavic 3 Thermal</option>
                        <option>📷 Zenmuse H20T</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Flight Altitude (M)</label>
                      <input type="number" defaultValue="50" className="w-full bg-[#f8f9fc] rounded-2xl px-6 py-5 text-sm font-bold outline-none border-none shadow-sm" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">GSD (CM/PX)</label>
                      <input type="number" step="0.1" defaultValue="2.5" className="w-full bg-[#f8f9fc] rounded-2xl px-6 py-5 text-sm font-bold outline-none border-none shadow-sm" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                         <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Front Overlap %</label>
                         <input type="number" defaultValue="80" className="w-full bg-[#f8f9fc] rounded-2xl px-6 py-5 text-sm font-bold outline-none border-none shadow-sm" />
                       </div>
                       <div className="space-y-2">
                         <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Side Overlap %</label>
                         <input type="number" defaultValue="70" className="w-full bg-[#f8f9fc] rounded-2xl px-6 py-5 text-sm font-bold outline-none border-none shadow-sm" />
                       </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                   <div className="grid grid-cols-2 gap-12">
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Handheld Thermal Unit</label>
                        <select className="w-full bg-[#f8f9fc] rounded-2xl px-6 py-5 text-sm font-bold outline-none border-none shadow-sm">
                           <option>FLIR T1020 Professional</option>
                           <option>HIKMICRO M30 Series</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Inspection Angle</label>
                        <select className="w-full bg-[#f8f9fc] rounded-2xl px-6 py-5 text-sm font-bold outline-none border-none shadow-sm">
                           <option>Perpendicular (Direct)</option>
                           <option>Oblique</option>
                        </select>
                      </div>
                   </div>

                   <div className="border-2 border-dashed border-[#f1f5f9] p-10 rounded-[40px] space-y-8">
                      <p className="text-[11px] font-black text-blue-500 uppercase tracking-[0.2em] mb-4">Other Considerations (Environmental)</p>
                      <div className="grid grid-cols-2 gap-12">
                        <div className="space-y-2">
                           <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Solar Irradiance (W/m²)</label>
                           <input type="number" defaultValue="600" className="w-full bg-[#f8f9fc] rounded-2xl px-6 py-5 text-sm font-bold outline-none border-none shadow-sm" />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Weather Conditions</label>
                           <select className="w-full bg-[#f8f9fc] rounded-2xl px-6 py-5 text-sm font-bold outline-none border-none shadow-sm">
                              <option>Clear Sky</option>
                              <option>Partly Cloudy</option>
                           </select>
                        </div>
                      </div>
                   </div>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2">
              <div className="bg-[#0a0f1e] p-8 rounded-[32px] text-white flex justify-between items-center">
                <div>
                   <h4 className="font-black text-lg">Cluster Ingestion Pattern</h4>
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Files assigned sequentially: A1 → B1 → C1 → D1 → A2...</p>
                </div>
                <div className="text-center">
                   <p className="text-[11px] font-black text-blue-400 uppercase tracking-widest">Queue</p>
                   <p className="text-xl font-black">{Math.max(thermalPreviews.length, rgbPreviews.length)} ASSETS</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-10">
                <div className="space-y-4">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">1. Thermal IR Stack</label>
                  <div onClick={() => thermalInputRef.current?.click()} className="h-64 border-2 border-dashed border-slate-100 rounded-[32px] flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-all gap-4 group">
                    <span className="text-3xl grayscale group-hover:grayscale-0 transition-all">🌡️</span>
                    <p className="text-sm font-black text-slate-800">Select Thermal Folder</p>
                    <input type="file" ref={thermalInputRef} onChange={(e) => handleFiles(e, 'thermal')} className="hidden" multiple />
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">2. Visual RGB Stack</label>
                  <div onClick={() => rgbInputRef.current?.click()} className="h-64 border-2 border-dashed border-slate-100 rounded-[32px] flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-all gap-4 group">
                    <span className="text-3xl grayscale group-hover:grayscale-0 transition-all">📸</span>
                    <p className="text-sm font-black text-slate-800">Select Visual Folder</p>
                    <input type="file" ref={rgbInputRef} onChange={(e) => handleFiles(e, 'rgb')} className="hidden" multiple />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-12 border-t border-slate-50 flex justify-between items-center bg-white">
          <button 
            onClick={step === 1 ? onClose : prevStep} 
            className="text-[11px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors"
          >
            {step === 1 ? 'CANCEL' : 'PREVIOUS'}
          </button>
          
          <button 
            onClick={step === 3 ? handleSave : nextStep} 
            disabled={isProcessing}
            className="bg-[#2563eb] text-white px-16 py-6 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] shadow-2xl shadow-blue-600/30 hover:bg-blue-700 transition-all active:scale-95"
          >
            {isProcessing ? 'SYNCHRONIZING...' : step === 3 ? 'FINALIZED & SYNC' : step === 1 ? 'CONTINUE' : 'PROCEED TO SPECS →'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;
