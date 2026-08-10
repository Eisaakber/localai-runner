import React, { useEffect, useState } from 'react';
import { Box, Play, Square, Trash2, Layers, Cpu, Settings2, RefreshCw } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { api } from '../api/client';

export const ModelsPage: React.FC = () => {
  const { localModels, setLocalModels, modelStatus, setModelStatus, setActivePage } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [selectedCompression, setSelectedCompression] = useState<'None' | '8bit' | '4bit'>('None');
  const [deleteOriginal, setDeleteOriginal] = useState(false);

  const fetchModels = async () => {
    setLoading(true);
    try {
      const res = await api.listLocalModels();
      setLocalModels(res.data);
      const statusRes = await api.getActiveModelStatus();
      setModelStatus(statusRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
  }, []);

  const handleStartModel = async (modelId: string) => {
    try {
      await api.startModel(modelId, {
        compression: selectedCompression,
        prefetching: 'Automatic',
        delete_original: deleteOriginal
      });
      setActivePage('chat');
    } catch (err) {
      console.error('Failed to start model:', err);
    }
  };

  const handleStopModel = async () => {
    try {
      await api.stopModel();
      fetchModels();
    } catch (err) {
      console.error('Failed to stop model:', err);
    }
  };

  const handleDeleteModel = async (modelId: string) => {
    if (!window.confirm(`Permanently delete local files and layer shards for ${modelId}?`)) return;
    try {
      await api.deleteModel(modelId);
      fetchModels();
    } catch (err) {
      console.error('Failed to delete model:', err);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
            <Box className="w-8 h-8 text-cyan-400" />
            <span>Installed Models</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your local Hugging Face models and AirLLM layer-sharded models.
          </p>
        </div>
        <button
          onClick={fetchModels}
          className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-sm font-medium transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Global AirLLM Load Settings Bar */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Settings2 className="w-5 h-5 text-purple-400" />
          <span className="text-sm font-bold text-white">AirLLM Load Configuration:</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
          <div className="flex items-center space-x-2">
            <span className="text-slate-400">Compression:</span>
            <select
              value={selectedCompression}
              onChange={(e) => setSelectedCompression(e.target.value as any)}
              className="bg-slate-900 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg focus:outline-none focus:border-cyan-500"
            >
              <option value="None">None (Standard)</option>
              <option value="8bit">8-bit Quantized</option>
              <option value="4bit">4-bit Quantized</option>
            </select>
          </div>

          <label className="flex items-center space-x-2 cursor-pointer text-slate-300">
            <input
              type="checkbox"
              checked={deleteOriginal}
              onChange={(e) => setDeleteOriginal(e.target.checked)}
              className="accent-cyan-500 rounded"
            />
            <span>Delete original HF download after transformation</span>
          </label>
        </div>
      </div>

      {/* Models List */}
      {localModels.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center space-y-4">
          <Layers className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-300">No Models Installed Yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Analyze and download models from the Dashboard or explore our recommended models library.
          </p>
          <button
            onClick={() => setActivePage('explore')}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm transition-all inline-block"
          >
            Explore Models
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {localModels.map((modelId) => {
            const isLoaded = modelStatus?.model_id === modelId && modelStatus?.status === 'RUNNING';
            return (
              <div
                key={modelId}
                className={`glass-panel p-6 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isLoaded ? 'border-cyan-500/50 bg-cyan-500/5' : 'border-slate-800'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="text-lg font-bold text-white">{modelId}</h3>
                    {isLoaded && (
                      <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold">
                        ACTIVE IN MEMORY
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-slate-400">
                    AirLLM Layer Sharded Directory: %LOCALAPPDATA%\LocalAIRunner\layer_shards\{modelId.replace('/', '--')}
                  </p>
                </div>

                <div className="flex items-center space-x-3">
                  {isLoaded ? (
                    <button
                      onClick={handleStopModel}
                      className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 px-5 py-2 rounded-xl text-sm font-semibold flex items-center space-x-2 transition-all"
                    >
                      <Square className="w-4 h-4 fill-rose-300" />
                      <span>Unload Model</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartModel(modelId)}
                      className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-slate-950 font-bold px-6 py-2 rounded-xl text-sm flex items-center space-x-2 transition-all shadow-md shadow-cyan-500/20"
                    >
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>Load AirLLM</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleDeleteModel(modelId)}
                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-all"
                    title="Delete Model & Shards"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
