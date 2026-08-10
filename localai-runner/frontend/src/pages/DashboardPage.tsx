import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Zap,
  HardDrive,
  CheckCircle2,
  AlertCircle,
  Search,
  Layers,
  ArrowRight,
  Sparkles,
  ShieldAlert,
  DownloadCloud
} from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { api } from '../api/client';
import { ModelAnalysisResult } from '../types';
import { CompatibilityBadge } from '../components/CompatibilityBadge';
import { FeaturedModelsModal } from '../components/FeaturedModelsModal';

export const DashboardPage: React.FC = () => {
  const { hardware, localModels, setActivePage } = useAppStore();
  const [modelInput, setModelInput] = useState('Qwen/Qwen3-32B');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ModelAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedCompression, setSelectedCompression] = useState<string>('None');
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);

  // Auto-open download catalog modal if no local models are installed on first visit
  useEffect(() => {
    if (localModels && localModels.length === 0) {
      const timer = setTimeout(() => setIsCatalogModalOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, [localModels]);

  const handleAnalyze = async () => {
    if (!modelInput.trim()) return;
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const res = await api.analyzeModel(modelInput.trim(), selectedCompression);
      setAnalysisResult(res.data);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Failed to analyze model ID or path.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStartDownload = async () => {
    if (!analysisResult) return;
    try {
      await api.downloadModel(analysisResult.model_id);
      setActivePage('downloads');
    } catch (err: any) {
      setErrorMsg('Failed to queue model download.');
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Download Featured Models Modal */}
      <FeaturedModelsModal
        isOpen={isCatalogModalOpen}
        onClose={() => setIsCatalogModalOpen(false)}
      />

      {/* Hero Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
            <span>LOCALAI RUNNER</span>
            <span className="text-xs bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 px-2.5 py-1 rounded-full font-mono font-normal">
              AirLLM v3.1.0 Engine
            </span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Run massive 30B - 235B+ LLMs locally on consumer hardware using layer-wise offloading.
          </p>
        </div>

        <button
          onClick={() => setIsCatalogModalOpen(true)}
          className="flex items-center space-x-2.5 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 text-slate-950 font-black px-6 py-3 rounded-2xl shadow-xl shadow-cyan-500/25 transition-all transform active:scale-95"
        >
          <DownloadCloud className="w-5 h-5" />
          <span>Browse Models Catalog to Download</span>
        </button>
      </div>

      {/* Hardware Specs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">GPU / Accelerator</span>
            <Zap className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white leading-tight">
              {hardware?.gpu_name || 'Detecting GPU...'}
            </h3>
            <p className="text-2xl font-black text-cyan-400 mt-1 font-mono">
              {hardware?.gpu_vram_gb ? `${hardware.gpu_vram_gb} GB VRAM` : '0 GB (CPU Mode)'}
            </p>
          </div>
          <div className="text-xs text-slate-400 font-mono">Driver: {hardware?.gpu_driver || 'N/A'}</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">System RAM</span>
            <Cpu className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white leading-tight">
              {hardware?.ram_available_gb ? `${hardware.ram_available_gb} GB Available` : '...'}
            </h3>
            <p className="text-2xl font-black text-purple-400 mt-1 font-mono">
              {hardware?.ram_total_gb ? `${hardware.ram_total_gb} GB Total` : '...'}
            </p>
          </div>
          <div className="text-xs text-slate-400 font-mono">{hardware?.cpu_cores} Cores / {hardware?.cpu_threads} Threads</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Layer Storage</span>
            <HardDrive className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white leading-tight">
              {hardware?.disk_free_gb ? `${hardware.disk_free_gb} GB Available` : '...'}
            </h3>
            <p className="text-2xl font-black text-emerald-400 mt-1 font-mono">
              {hardware?.disk_total_gb ? `${hardware.disk_total_gb} GB Total` : '...'}
            </p>
          </div>
          <div className="text-xs text-slate-400 font-mono">%LOCALAPPDATA%\LocalAIRunner</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Engine Status</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="space-y-1 text-sm font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">CUDA:</span>
              <span className={hardware?.cuda_available ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                {hardware?.cuda_available ? '✓ Available' : 'CPU Mode'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">PyTorch:</span>
              <span className="text-slate-200">✓ {hardware?.pytorch_version || 'Installed'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">AirLLM:</span>
              <span className="text-cyan-400 font-bold">✓ v3.1.0</span>
            </div>
          </div>
        </div>
      </div>

      {/* Model Input & Analyzer Box */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Enter Hugging Face Model ID or Local Path</h2>
            <p className="text-xs text-slate-400">
              Analyze disk layer-shard storage, parameter size, and AirLLM compatibility before loading.
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            value={modelInput}
            onChange={(e) => setModelInput(e.target.value)}
            placeholder="e.g. Qwen/Qwen3-32B, deepseek-ai/DeepSeek-V3, meta-llama/Llama-3.3-70B-Instruct..."
            className="flex-1 bg-slate-900 border border-slate-700/80 focus:border-cyan-500 rounded-xl px-4 py-3 text-white placeholder-slate-500 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all"
          />

          <select
            value={selectedCompression}
            onChange={(e) => setSelectedCompression(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 text-slate-200 px-4 py-3 rounded-xl font-mono text-sm focus:outline-none focus:border-cyan-500"
          >
            <option value="None">Compression: None</option>
            <option value="8bit">Compression: 8-bit</option>
            <option value="4bit">Compression: 4-bit</option>
          </select>

          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold px-6 py-3 rounded-xl transition-all flex items-center justify-center space-x-2"
          >
            {analyzing ? (
              <span>Analyzing...</span>
            ) : (
              <>
                <span>Analyze Model</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Model Analysis Results Card */}
        {analysisResult && (
          <div className="mt-6 border border-slate-700/60 rounded-2xl bg-slate-900/80 p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 gap-4">
              <div>
                <h3 className="text-xl font-bold text-white">{analysisResult.model_name}</h3>
                <p className="text-xs font-mono text-slate-400 mt-0.5">{analysisResult.model_id}</p>
              </div>
              <div className="flex items-center space-x-3">
                <CompatibilityBadge level={analysisResult.compatibility_level} />
                <span className="text-xs font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 px-3 py-1 rounded-lg">
                  {analysisResult.parameter_count_b}B Parameters
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider font-mono mb-3 flex items-center space-x-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>AirLLM Multi-Tier Storage Analysis</span>
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800 text-sm">
                <div>
                  <span className="text-xs text-slate-400 block">Original Download</span>
                  <span className="font-bold text-white font-mono">{analysisResult.disk_analysis.original_download_gb} GB</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">AirLLM Layer Shards</span>
                  <span className="font-bold text-cyan-400 font-mono">{analysisResult.disk_analysis.airllm_transformed_gb} GB</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Recommended Free</span>
                  <span className="font-bold text-purple-400 font-mono">{analysisResult.disk_analysis.recommended_free_space_gb} GB</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Available Disk</span>
                  <span className={`font-bold font-mono ${analysisResult.disk_analysis.enough_space ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {analysisResult.disk_analysis.available_free_space_gb} GB
                  </span>
                </div>
              </div>
            </div>

            {!analysisResult.disk_analysis.enough_space && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm flex items-center space-3">
                <ShieldAlert className="w-6 h-6 flex-shrink-0" />
                <div>
                  <span className="font-bold block">✕ Insufficient Disk Storage</span>
                  <span>You need approximately {analysisResult.disk_analysis.missing_space_gb} GB more free space on your layer shards drive.</span>
                </div>
              </div>
            )}

            {analysisResult.special_dependencies.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-mono text-slate-400 uppercase">Special Requirements</span>
                <div className="space-y-1">
                  {analysisResult.special_dependencies.map((dep, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      <span className="font-mono text-slate-200">{dep.name}</span>
                      <span className={dep.installed ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                        {dep.installed ? '✓ Installed' : '⚠️ Missing (Will install)'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={handleStartDownload}
                disabled={!analysisResult.disk_analysis.enough_space}
                className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-40 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm transition-all"
              >
                Download & Shard Model
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
