import React from 'react';
import { Activity, Zap, Cpu, HardDrive, Gauge } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

export const PerformancePage: React.FC = () => {
  const { metrics, hardware } = useAppStore();

  const vramPercent = metrics?.vram_total_gb
    ? Math.min(100, Math.round((metrics.vram_used_gb / metrics.vram_total_gb) * 100))
    : 0;

  const ramPercent = metrics?.ram_total_gb
    ? Math.min(100, Math.round((metrics.ram_used_gb / metrics.ram_total_gb) * 100))
    : 0;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
          <Activity className="w-8 h-8 text-cyan-400" />
          <span>Performance Monitor</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Real-time hardware utilization during AirLLM layer-sharding inference.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* VRAM Gauge */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center space-x-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>VRAM Usage</span>
            </span>
            <span className="text-lg font-mono font-bold text-cyan-400">{vramPercent}%</span>
          </div>

          <div className="w-full bg-slate-900 rounded-full h-4 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-cyan-500 to-purple-500 h-full transition-all duration-300"
              style={{ width: `${vramPercent}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>Used: {metrics?.vram_used_gb || 0} GB</span>
            <span>Total: {metrics?.vram_total_gb || hardware?.gpu_vram_gb || 0} GB</span>
          </div>
        </div>

        {/* RAM Gauge */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-purple-400" />
              <span>System RAM Usage</span>
            </span>
            <span className="text-lg font-mono font-bold text-purple-400">{ramPercent}%</span>
          </div>

          <div className="w-full bg-slate-900 rounded-full h-4 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-300"
              style={{ width: `${ramPercent}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>Used: {metrics?.ram_used_gb || 0} GB</span>
            <span>Total: {metrics?.ram_total_gb || hardware?.ram_total_gb || 0} GB</span>
          </div>
        </div>

        {/* CPU Utilization */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center space-x-2">
              <Gauge className="w-4 h-4 text-emerald-400" />
              <span>CPU Utilization</span>
            </span>
            <span className="text-lg font-mono font-bold text-emerald-400">
              {metrics?.cpu_utilization_percent || 0}%
            </span>
          </div>

          <div className="w-full bg-slate-900 rounded-full h-4 overflow-hidden border border-slate-800">
            <div
              className="bg-emerald-500 h-full transition-all duration-300"
              style={{ width: `${metrics?.cpu_utilization_percent || 0}%` }}
            ></div>
          </div>
        </div>

        {/* AirLLM Streaming Notes */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
            AirLLM Layer Offloading Memory Model
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            AirLLM processes LLM parameters block-by-block. Rather than keeping all 70B+ weights in VRAM simultaneously,
            layers are dynamically streamed from SSD to system RAM and VRAM during generation pass.
          </p>
        </div>
      </div>
    </div>
  );
};
