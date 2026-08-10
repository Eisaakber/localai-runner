import React, { useState } from 'react';
import { Terminal, Trash2, Copy, Filter } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

export const LogsPage: React.FC = () => {
  const { logs, clearLogs } = useAppStore();
  const [filter, setFilter] = useState<'ALL' | 'INFO' | 'WARNING' | 'ERROR'>('ALL');

  const filteredLogs = logs.filter((log) => {
    if (filter === 'ALL') return true;
    return log.type === filter;
  });

  const handleCopy = () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.type}] ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <Terminal className="w-8 h-8 text-cyan-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">System & AirLLM Logs</h1>
            <p className="text-xs text-slate-400">Real-time WebSocket event logs from FastAPI backend.</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-mono">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="bg-transparent text-slate-200 focus:outline-none"
            >
              <option value="ALL">Severity: ALL</option>
              <option value="INFO">INFO</option>
              <option value="WARNING">WARNING</option>
              <option value="ERROR">ERROR</option>
            </select>
          </div>

          <button
            onClick={handleCopy}
            className="p-2 text-slate-400 hover:text-cyan-400 bg-slate-900 border border-slate-800 rounded-xl transition-all"
            title="Copy Logs"
          >
            <Copy className="w-4 h-4" />
          </button>

          <button
            onClick={clearLogs}
            className="p-2 text-slate-400 hover:text-rose-400 bg-slate-900 border border-slate-800 rounded-xl transition-all"
            title="Clear Logs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-[#050810] border border-slate-800 rounded-2xl p-4 font-mono text-xs overflow-y-auto space-y-1.5 selection:bg-cyan-500 selection:text-black">
        {filteredLogs.length === 0 ? (
          <div className="text-slate-600 text-center py-12">No logs recorded.</div>
        ) : (
          filteredLogs.map((log, idx) => (
            <div key={idx} className="flex items-start space-x-3 hover:bg-slate-900/60 p-1 rounded">
              <span className="text-slate-500 select-none">{log.timestamp}</span>
              <span
                className={`font-bold uppercase px-1.5 py-0.5 rounded text-[10px] ${
                  log.type === 'ERROR'
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : log.type === 'WARNING'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                }`}
              >
                {log.type}
              </span>
              <span className="text-slate-300 break-all">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
