import React, { useEffect, useState } from 'react';
import { Settings, Key, HardDrive, Layers, Wrench, ShieldCheck, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { api } from '../api/client';
import { ApplicationSettings } from '../types';

export const SettingsPage: React.FC = () => {
  const { settings, setSettings } = useAppStore();
  const [compression, setCompression] = useState<'None' | '8bit' | '4bit'>('None');
  const [prefetching, setPrefetching] = useState<'Automatic' | 'Enabled' | 'Disabled'>('Automatic');
  const [profilingMode, setProfilingMode] = useState(false);
  const [deleteOriginal, setDeleteOriginal] = useState(false);
  const [hfToken, setHfToken] = useState('');
  const [layerShardsDir, setLayerShardsDir] = useState('');
  const [modelsDir, setModelsDir] = useState('');
  const [saving, setSaving] = useState(false);
  const [repairing, setRepairing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchSettings = async () => {
    try {
      const res = await api.getSettings();
      setSettings(res.data);
      setCompression(res.data.compression);
      setPrefetching(res.data.prefetching);
      setProfilingMode(res.data.profiling_mode);
      setDeleteOriginal(res.data.delete_original_model);
      setLayerShardsDir(res.data.layer_shards_dir);
      setModelsDir(res.data.models_dir);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await api.updateSettings({
        compression,
        prefetching,
        profiling_mode: profilingMode,
        delete_original_model: deleteOriginal,
        hf_token: hfToken.trim() || undefined,
        custom_layer_shards_dir: layerShardsDir.trim() || undefined,
        custom_models_dir: modelsDir.trim() || undefined
      });
      setSettings(res.data);
      setHfToken('');
      setStatusMsg({ type: 'success', text: 'Application settings saved successfully.' });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.response?.data?.detail || 'Failed to save settings.' });
    } finally {
      setSaving(false);
    }
  };

  const handleRepairEnvironment = async () => {
    if (!window.confirm('Run automated runtime repair? This will verify and repair Python dependencies.')) return;
    setRepairing(true);
    setStatusMsg(null);
    try {
      const res = await api.repairRuntime();
      setStatusMsg({ type: 'success', text: res.data.message || 'Runtime environment successfully repaired.' });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.response?.data?.detail || 'Repair failed.' });
    } finally {
      setRepairing(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
            <Settings className="w-8 h-8 text-cyan-400" />
            <span>Settings & Environment</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Configure AirLLM v3.1.0 engine parameters, storage locations, and Hugging Face tokens.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl transition-all flex items-center space-x-2 shadow-lg shadow-cyan-500/20"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-xl text-sm flex items-center space-x-2 border ${
            statusMsg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}
        >
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* AirLLM Parameters */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider flex items-center space-x-2">
            <Layers className="w-5 h-5 text-purple-400" />
            <span>AirLLM Engine Configuration</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Compression */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-200">Memory Compression</label>
              <select
                value={compression}
                onChange={(e) => setCompression(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-3 rounded-xl font-mono text-sm focus:outline-none focus:border-cyan-500"
              >
                <option value="None">None (Full Precision Shards)</option>
                <option value="8bit">8-bit Quantization (bitsandbytes)</option>
                <option value="4bit">4-bit Block Quantization (bitsandbytes)</option>
              </select>
              <p className="text-xs text-slate-400">
                4-bit and 8-bit compression reduce VRAM and layer storage requirements up to 3x.
              </p>
            </div>

            {/* Prefetching */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-200">Layer Prefetching</label>
              <select
                value={prefetching}
                onChange={(e) => setPrefetching(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-3 rounded-xl font-mono text-sm focus:outline-none focus:border-cyan-500"
              >
                <option value="Automatic">Automatic (Recommended)</option>
                <option value="Enabled">Enabled</option>
                <option value="Disabled">Disabled</option>
              </select>
              <p className="text-xs text-slate-400">
                Overlaps CPU-to-GPU layer transfer computation where supported.
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6 pt-2">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={profilingMode}
                onChange={(e) => setProfilingMode(e.target.checked)}
                className="accent-cyan-500 w-4 h-4 rounded"
              />
              <div>
                <span className="text-sm font-semibold text-slate-200">Enable Performance Profiling</span>
                <p className="text-xs text-slate-400">Collects detailed layer-by-layer timing logs.</p>
              </div>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={deleteOriginal}
                onChange={(e) => setDeleteOriginal(e.target.checked)}
                className="accent-cyan-500 w-4 h-4 rounded"
              />
              <div>
                <span className="text-sm font-semibold text-slate-200">Delete Original Model After Verification</span>
                <p className="text-xs text-slate-400">Recovers original model download disk space once layer shards are ready.</p>
              </div>
            </label>
          </div>
        </div>

        {/* Hugging Face Authentication */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider flex items-center space-x-2">
            <Key className="w-5 h-5 text-cyan-400" />
            <span>Hugging Face Authentication</span>
          </h3>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">Current Token Status:</span>
              <span className="text-emerald-400 font-bold">
                {settings?.hf_token_masked || 'Not Configured (Public Models Only)'}
              </span>
            </div>
            <input
              type="password"
              value={hfToken}
              onChange={(e) => setHfToken(e.target.value)}
              placeholder="Enter new Hugging Face Access Token (hf_...)"
              className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-cyan-500"
            />
            <p className="text-xs text-slate-400">
              Required for gated repositories (e.g., Llama 3, Gemma). Stored securely on your local PC. Never sent externally.
            </p>
          </div>
        </div>

        {/* Layer Shards Storage Directories */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider flex items-center space-x-2">
            <HardDrive className="w-5 h-5 text-emerald-400" />
            <span>Storage Paths</span>
          </h3>

          <div className="space-y-4 font-mono text-xs">
            <div>
              <label className="text-slate-300 block mb-1">Layer Shards Directory:</label>
              <input
                type="text"
                value={layerShardsDir}
                onChange={(e) => setLayerShardsDir(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Original Models Cache Directory:</label>
              <input
                type="text"
                value={modelsDir}
                onChange={(e) => setModelsDir(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Environment Repair */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Wrench className="w-5 h-5 text-amber-400" />
              <span>Repair Virtual Environment</span>
            </h3>
            <p className="text-xs text-slate-400">
              Scans for corrupted or missing AirLLM/PyTorch dependencies and performs automated pip repair.
            </p>
          </div>
          <button
            onClick={handleRepairEnvironment}
            disabled={repairing}
            className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 font-bold px-5 py-2.5 rounded-xl text-xs transition-all flex items-center space-x-2"
          >
            <span>{repairing ? 'Repairing...' : 'Repair Environment'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
