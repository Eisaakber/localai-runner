import React from 'react';
import { Cpu, HardDrive, ShieldCheck, Zap, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

export const Header: React.FC = () => {
  const { hardware, modelStatus } = useAppStore();

  const isGpu = hardware?.cuda_available;
  const statusColor =
    modelStatus?.status === 'RUNNING'
      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
      : modelStatus?.status === 'TRANSFORMING' || modelStatus?.status === 'LOADING'
      ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
      : 'bg-slate-800 text-slate-400 border-slate-700';

  return (
    <header className="h-16 border-b border-slate-800/80 bg-[#0d1322]/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center space-x-4">
        {/* Hardware Status Pill */}
        <div className="flex items-center space-x-2 bg-slate-900/90 border border-slate-700/60 rounded-xl px-3 py-1.5 text-xs font-mono">
          <Zap className={`w-4 h-4 ${isGpu ? 'text-cyan-400' : 'text-amber-400'}`} />
          <span className="text-slate-300 font-semibold">{hardware?.gpu_name || 'Detecting GPU...'}</span>
          <span className="text-slate-500">|</span>
          <span className="text-cyan-400">{hardware?.gpu_vram_gb ? `${hardware.gpu_vram_gb} GB VRAM` : 'RAM Mode'}</span>
        </div>

        {/* System Disk Pill */}
        <div className="flex items-center space-x-2 bg-slate-900/90 border border-slate-700/60 rounded-xl px-3 py-1.5 text-xs font-mono text-slate-300">
          <HardDrive className="w-4 h-4 text-purple-400" />
          <span>{hardware?.disk_free_gb ? `${hardware.disk_free_gb} GB Free` : '...'}</span>
        </div>
      </div>

      {/* Active Model Pill */}
      <div className="flex items-center space-x-3">
        <div className={`flex items-center space-x-2 border rounded-xl px-3 py-1.5 text-xs font-medium ${statusColor}`}>
          <div
            className={`w-2 h-2 rounded-full ${
              modelStatus?.status === 'RUNNING'
                ? 'bg-emerald-400 animate-ping'
                : modelStatus?.status === 'TRANSFORMING'
                ? 'bg-amber-400 animate-spin'
                : 'bg-slate-500'
            }`}
          ></div>
          <span className="font-mono uppercase tracking-wider">{modelStatus?.status || 'STOPPED'}</span>
          {modelStatus?.model_id && (
            <span className="font-semibold text-slate-200 border-l border-slate-700 pl-2">
              {modelStatus.model_id}
            </span>
          )}
        </div>

        {/* Security Indicator */}
        <div className="flex items-center space-x-1.5 text-xs text-emerald-400 bg-emerald-500/5 border border-emerald-500/20 px-2.5 py-1.5 rounded-xl font-mono">
          <ShieldCheck className="w-4 h-4" />
          <span>100% LOCAL</span>
        </div>
      </div>
    </header>
  );
};
