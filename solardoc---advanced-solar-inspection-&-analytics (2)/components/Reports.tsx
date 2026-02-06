
import React from 'react';
import { Finding } from '../types';

interface ReportsProps {
  selectedSite?: string;
  findings: Finding[];
  userRole?: 'admin' | 'client';
}

const Reports: React.FC<ReportsProps> = ({ selectedSite, findings }) => {
  return (
    <div className="p-10 space-y-12 animate-in fade-in h-full bg-[#f8fafc] pb-32">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-4xl font-black text-slate-900 tracking-tight">Site Inspection Report</h1>
           <p className="text-slate-400 font-bold text-lg">{selectedSite || 'General Asset'} • {new Date().toLocaleDateString()}</p>
        </div>
        <button className="bg-[#2563eb] text-white px-10 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-600/20 hover:bg-blue-700 transition-all">
          Export PDF
        </button>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-10 border-b border-slate-50">
           <h3 className="text-xl font-black text-slate-800">Dynamic Findings Log</h3>
        </div>
        
        <div className="overflow-x-auto">
           <table className="w-full text-left">
              <thead className="bg-[#f8fafc] text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                 <tr>
                    <th className="px-10 py-6">Component</th>
                    <th className="px-6 py-6">Type</th>
                    <th className="px-6 py-6">Visual Observation</th>
                    <th className="px-6 py-6 text-center">Severity</th>
                    <th className="px-6 py-6 text-center">Delta T</th>
                    <th className="px-10 py-6 text-right">Action</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                 {findings.length > 0 ? findings.map((f, i) => (
                    <tr key={i} className="hover:bg-slate-50/50 transition-all">
                       <td className="px-10 py-8 font-black text-slate-900">{f.componentId}</td>
                       <td className="px-6 py-8 flex items-center gap-3">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: f.color }} />
                          <span className="font-bold text-slate-700">{f.type}</span>
                       </td>
                       <td className="px-6 py-8">
                          <p className="font-black text-slate-800 text-xs">{f.visualObservation}</p>
                          <p className="text-[10px] text-slate-400 font-bold mt-1">{f.observationDetails || 'No additional details logged.'}</p>
                       </td>
                       <td className="px-6 py-8 text-center">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                             f.severity === 'Critical' ? 'bg-red-50 text-red-600' : 
                             f.severity === 'High' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                          }`}>
                             {f.severity}
                          </span>
                       </td>
                       <td className="px-6 py-8 text-center font-bold text-slate-500 text-sm">
                          +{f.deltaT || '0'}°C
                       </td>
                       <td className="px-10 py-8 text-right font-bold text-slate-400 text-xs">
                          {f.action}
                       </td>
                    </tr>
                 )) : (
                    <tr>
                       <td colSpan={6} className="px-10 py-20 text-center text-slate-300 font-bold uppercase tracking-widest text-xs">
                          No anomalous findings detected in current dataset.
                       </td>
                    </tr>
                 )}
              </tbody>
           </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
