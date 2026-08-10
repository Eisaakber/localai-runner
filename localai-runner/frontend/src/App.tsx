import React, { useEffect } from 'react';
import { useAppStore } from './stores/useAppStore';
import { api, wsClient } from './api/client';
import { Navbar } from './components/Navbar';
import { Header } from './components/Header';
import { DashboardPage } from './pages/DashboardPage';
import { ModelsPage } from './pages/ModelsPage';
import { ExplorePage } from './pages/ExplorePage';
import { ChatPage } from './pages/ChatPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { DiagnosticsPage } from './pages/DiagnosticsPage';
import { PerformancePage } from './pages/PerformancePage';
import { LogsPage } from './pages/LogsPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  const {
    activePage,
    setHardware,
    setModelStatus,
    setLocalModels,
    setMetrics,
    addLog
  } = useAppStore();

  useEffect(() => {
    // Initial fetch
    const initData = async () => {
      try {
        const sysRes = await api.getSystemHardware();
        setHardware(sysRes.data);

        const statusRes = await api.getActiveModelStatus();
        setModelStatus(statusRes.data);

        const modelsRes = await api.listLocalModels();
        setLocalModels(modelsRes.data);
      } catch (err) {
        console.error('Initial data fetch error:', err);
      }
    };

    initData();

    // Setup WebSocket listener
    wsClient.connect();
    const unsubscribe = wsClient.subscribe((data) => {
      if (data.type === 'performance_metrics') {
        setMetrics(data.metrics);
      } else if (data.type === 'model_status') {
        setModelStatus({
          model_id: data.model_id || null,
          status: data.status,
          backend: 'airllm',
          airllm_version: '3.1.0',
          compression: 'None',
          prefetching: 'Automatic',
          device: 'cuda',
          current_layer: data.current || 0,
          total_layers: data.total || 0,
          error: data.message || null
        });
        addLog('INFO', `Model Event [${data.status}]: ${data.message || ''}`);
      } else if (data.type === 'download_complete') {
        addLog('INFO', `Download complete for ${data.model_id}`);
      } else if (data.type === 'error') {
        addLog('ERROR', data.message || 'System error reported.');
      } else if (data.message) {
        addLog('INFO', data.message);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <div className="flex min-h-screen bg-[#070a12] text-slate-100 font-sans selection:bg-cyan-500 selection:text-black">
      <Navbar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="flex-1 overflow-y-auto">
          {activePage === 'dashboard' && <DashboardPage />}
          {activePage === 'models' && <ModelsPage />}
          {activePage === 'explore' && <ExplorePage />}
          {activePage === 'chat' && <ChatPage />}
          {activePage === 'downloads' && <DownloadsPage />}
          {activePage === 'diagnostics' && <DiagnosticsPage />}
          {activePage === 'performance' && <PerformancePage />}
          {activePage === 'logs' && <LogsPage />}
          {activePage === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
};

export default App;
