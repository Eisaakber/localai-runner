import React, { useState } from 'react';
import { Stethoscope, CheckCircle2, XCircle, RefreshCw, FileText, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import { DiagnosticReport } from '../types';

export const DiagnosticsPage: React.FC = () => {
  const [report, setReport] = useState<DiagnosticReport | null>(null);
  const [loading, setLoading] = useState(false);

  const runDiagnostics = async () => {
    setLoading(true);
    try {
      const res = await api.generateDiagnostics();
      setReport(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
            <Stethoscope className="w-8 h-8 text-cyan-400" />
            <span>Diagnostics & Health</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Full diagnostic report for local OS, hardware accelerators, PyTorch, and AirLLM runtime.
          </p>
        </div>
        <button
          onClick={runDiagnostics}
          disabled={loading}
          className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm transition-all flex items-center space-x-2 shadow-lg shadow-cyan-500/20"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Run Diagnostic Scan</span>
        </button>
      </div>

      {report ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs font-mono">
            <span className="text-slate-400">Scan Timestamp: {report.timestamp}</span>
            <span className="text-emerald-400 font-bold flex items-center space-x-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Token Protected (Excluded from report)</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-xs font-mono text-slate-400 uppercase">Operating System</span>
              <p className="text-sm font-bold text-white font-mono">{report.os_info}</p>
            </div>
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-xs font-mono text-slate-400 uppercase">CPU & Cores</span>
              <p className="text-sm font-bold text-white font-mono">{report.cpu_info}</p>
            </div>
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-xs font-mono text-slate-400 uppercase">System RAM</span>
              <p className="text-sm font-bold text-purple-400 font-mono">{report.ram_info}</p>
            </div>
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-xs font-mono text-slate-400 uppercase">GPU Device</span>
              <p className="text-sm font-bold text-cyan-400 font-mono">{report.gpu_info} ({report.vram_info})</p>
            </div>
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-xs font-mono text-slate-400 uppercase">CUDA Status</span>
              <p className="text-sm font-bold text-emerald-400 font-mono">{report.cuda_info}</p>
            </div>
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-xs font-mono text-slate-400 uppercase">Storage</span>
              <p className="text-sm font-bold text-slate-200 font-mono">{report.storage_info}</p>
            </div>
          </div>

          {/* Software Environment Dependencies */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider">
              Python & AI Libraries Status
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">Python</span>
                <span className="text-white font-bold">{report.python_info}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">PyTorch</span>
                <span className="text-white font-bold">{report.pytorch_info}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">AirLLM</span>
                <span className="text-cyan-400 font-bold">{report.airllm_info}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">Transformers</span>
                <span className="text-slate-300 font-bold">{report.transformers_info}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">bitsandbytes</span>
                <span className="text-slate-300 font-bold">{report.bitsandbytes_info}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">flash-attn</span>
                <span className="text-slate-300 font-bold">{report.flash_attn_info}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">compressed-tensors</span>
                <span className="text-slate-300 font-bold">{report.compressed_tensors_info}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">Hugging Face Hub</span>
                <span className={report.hf_connectivity ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                  {report.hf_connectivity ? '✓ Connected' : '✕ Offline'}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center space-y-4">
          <Stethoscope className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-300">Run Diagnostics</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Click the button above to perform a full system scan of PyTorch, CUDA, AirLLM, and dependencies.
          </p>
        </div>
      )}
    </div>
  );
};
