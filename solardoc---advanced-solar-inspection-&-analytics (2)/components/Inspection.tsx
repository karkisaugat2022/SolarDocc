
import React, { useState, useRef } from 'react';
import { analyzePanelImage } from '../services/geminiService';

const Inspection: React.FC = () => {
  const [thermalImage, setThermalImage] = useState<string | null>(null);
  const [visualImage, setVisualImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  
  const [method, setMethod] = useState<'drone' | 'handheld'>('drone');
  const [specs, setSpecs] = useState({
    droneModel: 'DJI Mavic 3 Thermal',
    altitude: '45',
    angle: 'perpendicular',
    cameraUnit: 'Unit 2 (Radiometric)',
    irradiance: '750',
    ambientTemp: '24',
    humidity: '45',
    windSpeed: '4.2',
    cloudCover: 'Clear',
    emissivity: '0.95',
    gsd: '2.3',
    frontOverlap: '85',
    sideOverlap: '75',
    distanceToSubject: '3.5'
  });

  const thermalInputRef = useRef<HTMLInputElement>(null);
  const visualInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'thermal' | 'visual') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'thermal') setThermalImage(reader.result as string);
        else setVisualImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStartAnalysis = async () => {
    if (!thermalImage) return;
    setAnalyzing(true);
    try {
      const tData = thermalImage.split(',')[1];
      const vData = visualImage ? visualImage.split(',')[1] : undefined;
      const analysis = await analyzePanelImage(tData, vData);
      setResult(analysis || 'Analysis failed. Please try again.');
    } catch (err) {
      console.error(err);
      setResult('AI Engine Error: Multispectral alignment failure.');
    } finally {
      setAnalyzing(false);
    }
  };

  const reset = () => {
    setThermalImage(null);
    setVisualImage(null);
    setResult(null);
  };

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-32">
      <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm">
        <div className="flex flex-col items-center text-center space-y-3 mb-12">
          <div className="w-16 h-16 bg-blue-600 text-white rounded-[24px] flex items-center justify-center text-3xl shadow-xl shadow-blue-200">🔬</div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Multispectral Diagnostic Lab</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Fifty Hertz Technology Pipeline</p>
          </div>
        </div>

        <div className="mb-12 bg-slate-100 p-2 rounded-3xl border border-slate-200 flex gap-2 max-w-sm mx-auto shadow-inner">
          <button onClick={() => setMethod('drone')} className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${method === 'drone' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}>Drone Survey</button>
          <button onClick={() => setMethod('handheld')} className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${method === 'handheld' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}>Handheld Audit</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-12">
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Thermal IR Layer</label>
              {!thermalImage ? (
                <div onClick={() => thermalInputRef.current?.click()} className="border-2 border-dashed border-slate-200 rounded-[40px] p-8 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-slate-50 transition-all h-80">
                  <div className="w-14 h-14 bg-slate-50 rounded-3xl flex items-center justify-center text-2xl text-slate-200">🌡</div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Thermal Data</p>
                  <input type="file" ref={thermalInputRef} onChange={(e) => handleFileChange(e, 'thermal')} className="hidden" accept="image/*" />
                </div>
              ) : (
                <div className="relative rounded-[40px] overflow-hidden border border-slate-200 h-80 bg-black">
                  <img src={thermalImage} className="w-full h-full object-cover grayscale brightness-110 contrast-125" />
                  <button onClick={() => setThermalImage(null)} className="absolute top-4 right-4 bg-white/90 backdrop-blur w-10 h-10 rounded-full shadow-lg flex items-center justify-center text-slate-400 hover:text-red-500 transition-all font-bold">✕</button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Visual RGB Layer</label>
              {!visualImage ? (
                <div onClick={() => visualInputRef.current?.click()} className="border-2 border-dashed border-slate-200 rounded-[40px] p-8 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-slate-50 transition-all h-80">
                  <div className="w-14 h-14 bg-slate-50 rounded-3xl flex items-center justify-center text-2xl text-slate-200">📷</div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Visual Data</p>
                  <input type="file" ref={visualInputRef} onChange={(e) => handleFileChange(e, 'visual')} className="hidden" accept="image/*" />
                </div>
              ) : (
                <div className="relative rounded-[40px] overflow-hidden border border-slate-200 h-80 bg-slate-100">
                  <img src={visualImage} className="w-full h-full object-cover" />
                  <button onClick={() => setVisualImage(null)} className="absolute top-4 right-4 bg-white/90 backdrop-blur w-10 h-10 rounded-full shadow-lg flex items-center justify-center text-slate-400 hover:text-red-500 transition-all font-bold">✕</button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-50/50 p-8 rounded-[40px] border border-slate-100 space-y-6 flex flex-col overflow-y-auto max-h-[600px] shadow-sm">
            <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-4">Inspection Specifications</h4>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-400 uppercase">Irradiance (W/m²)</label>
                  <input type="number" value={specs.irradiance} onChange={e => setSpecs({...specs, irradiance: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-400 uppercase">Amb Temp (°C)</label>
                  <input type="number" value={specs.ambientTemp} onChange={e => setSpecs({...specs, ambientTemp: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-400 uppercase">Humidity (%)</label>
                  <input type="number" value={specs.humidity} onChange={e => setSpecs({...specs, humidity: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-400 uppercase">Wind (m/s)</label>
                  <input type="number" value={specs.windSpeed} onChange={e => setSpecs({...specs, windSpeed: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase">Cloud Cover</label>
                <select value={specs.cloudCover} onChange={e => setSpecs({...specs, cloudCover: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold">
                  <option>Clear Sky</option>
                  <option>Scattered Clouds</option>
                  <option>Overcast</option>
                  <option>Fog/Haze</option>
                </select>
              </div>

              <div className="h-px bg-slate-200" />

              {method === 'drone' ? (
                <>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase">Drone Model</label>
                    <input type="text" value={specs.droneModel} onChange={e => setSpecs({...specs, droneModel: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase">Altitude (m)</label>
                      <input type="number" value={specs.altitude} onChange={e => setSpecs({...specs, altitude: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase">GSD (cm/px)</label>
                      <input type="number" value={specs.gsd} onChange={e => setSpecs({...specs, gsd: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold" />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase">Thermal Unit</label>
                    <select value={specs.cameraUnit} onChange={e => setSpecs({...specs, cameraUnit: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none">
                      <option>Unit 1 (Primary)</option>
                      <option>Unit 2 (High-Res)</option>
                      <option>Unit 3 (Radiometric)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase">Emissivity Factor</label>
                    <input type="number" step="0.01" value={specs.emissivity} onChange={e => setSpecs({...specs, emissivity: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none" />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <button 
          onClick={handleStartAnalysis} 
          disabled={analyzing || !thermalImage} 
          className="w-full bg-slate-900 text-white font-black py-6 rounded-3xl shadow-2xl shadow-slate-900/20 hover:bg-slate-800 disabled:opacity-50 transition-all flex items-center justify-center gap-4 text-[11px] tracking-[0.3em] uppercase"
        >
          {analyzing ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Running Neural Alignment...
            </>
          ) : 'Run Advanced Diagnostic Pipeline'}
        </button>
      </div>

      {result && (
        <div className="bg-white p-12 rounded-[50px] border border-slate-200 shadow-2xl animate-in slide-in-from-bottom-8 duration-700">
          <div className="flex items-center gap-5 mb-10">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-[20px] flex items-center justify-center text-xl shadow-inner">📋</div>
            <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tight">AI Engineering Report</h4>
          </div>
          <div className="whitespace-pre-wrap text-slate-700 text-sm leading-relaxed bg-slate-50/50 p-10 rounded-[40px] border border-slate-100 font-medium shadow-inner">
            {result}
          </div>
          <button onClick={reset} className="mt-10 w-full py-5 border border-slate-200 text-slate-400 font-black rounded-[30px] text-[10px] uppercase tracking-[0.4em] hover:bg-slate-50 transition-all">New Inspection Cycle</button>
        </div>
      )}
    </div>
  );
};

export default Inspection;
