import React from 'react';
import {
  LayoutDashboard,
  Box,
  Compass,
  MessageSquare,
  DownloadCloud,
  Stethoscope,
  Activity,
  Terminal,
  Settings,
  Cpu
} from 'lucide-react';
import { useAppStore, PageName } from '../stores/useAppStore';

interface NavItem {
  id: PageName;
  label: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'models', label: 'Models', icon: Box },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'downloads', label: 'Downloads', icon: DownloadCloud },
  { id: 'diagnostics', label: 'Diagnostics', icon: Stethoscope },
  { id: 'performance', label: 'Performance', icon: Activity },
  { id: 'logs', label: 'Logs', icon: Terminal },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export const Navbar: React.FC = () => {
  const { activePage, setActivePage, downloads, modelStatus } = useAppStore();

  const activeDownloads = downloads.filter((d) => d.status === 'DOWNLOADING').length;
  const isRunning = modelStatus?.status === 'RUNNING';

  return (
    <aside className="w-64 bg-[#0d1322] border-r border-slate-800 flex flex-col justify-between h-screen sticky top-0 z-20">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800/60 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white tracking-wide leading-none">LocalAI</h1>
            <span className="text-xs font-mono text-cyan-400 font-medium">AirLLM v3.1.0</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-medium text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/10 text-cyan-300 border border-cyan-500/30 shadow-md shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>

                {/* Badge counters */}
                {item.id === 'downloads' && activeDownloads > 0 && (
                  <span className="bg-cyan-500 text-black font-bold text-xs px-2 py-0.5 rounded-full animate-pulse">
                    {activeDownloads}
                  </span>
                )}
                {item.id === 'chat' && isRunning && (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50 animate-pulse"></span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800/60 bg-[#0a0e19]">
        <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>HOST: 127.0.0.1</span>
          <span className="text-emerald-400 font-semibold">✓ LOCALHOST</span>
        </div>
      </div>
    </aside>
  );
};
