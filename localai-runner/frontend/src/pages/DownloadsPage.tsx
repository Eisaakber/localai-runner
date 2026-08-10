import React, { useEffect } from 'react';
import { DownloadCloud, XCircle, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { api } from '../api/client';

export const DownloadsPage: React.FC = () => {
  const { downloads, setDownloads } = useAppStore();

  const fetchDownloads = async () => {
    try {
      const res = await api.listDownloads();
      setDownloads(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDownloads();
    const timer = setInterval(fetchDownloads, 2000);
    return () => clearInterval(timer);
  }, []);

  const handleCancel = async (taskId: string) => {
    try {
      await api.cancelDownload(taskId);
      fetchDownloads();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
            <DownloadCloud className="w-8 h-8 text-cyan-400" />
            <span>Download Manager</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time Hugging Face snapshot download queue and progress.
          </p>
        </div>
        <button
          onClick={fetchDownloads}
          className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-sm font-medium transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {downloads.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center space-y-3">
          <DownloadCloud className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-300">No Active Downloads</h3>
          <p className="text-sm text-slate-400">
            Start a download by entering a model ID on the Dashboard or selecting from Explore.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {downloads.map((task) => (
            <div
              key={task.task_id}
              className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{task.model_id}</h3>
                  <p className="text-xs font-mono text-slate-400">{task.current_file}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span
                    className={`px-3 py-1 rounded-lg text-xs font-bold font-mono ${
                      task.status === 'COMPLETED'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : task.status === 'DOWNLOADING'
                        ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 animate-pulse'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {task.status}
                  </span>

                  {task.status === 'DOWNLOADING' && (
                    <button
                      onClick={() => handleCancel(task.task_id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg transition-all"
                      title="Cancel Download"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              {task.status === 'DOWNLOADING' && (
                <div className="space-y-2">
                  <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-purple-500 h-full transition-all duration-300"
                      style={{ width: `${task.progress_percentage || 100}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-slate-400">
                    <span>Downloading via Hugging Face Hub...</span>
                    <span>Active Worker</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
