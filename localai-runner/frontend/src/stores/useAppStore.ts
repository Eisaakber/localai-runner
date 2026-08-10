import { create } from 'zustand';
import {
  HardwareSpecs,
  ModelStatusResponse,
  DownloadTaskInfo,
  PerformanceMetrics,
  ApplicationSettings
} from '../types';

export type PageName =
  | 'dashboard'
  | 'models'
  | 'explore'
  | 'chat'
  | 'downloads'
  | 'diagnostics'
  | 'performance'
  | 'logs'
  | 'settings';

interface AppState {
  activePage: PageName;
  setActivePage: (page: PageName) => void;

  hardware: HardwareSpecs | null;
  setHardware: (hardware: HardwareSpecs) => void;

  modelStatus: ModelStatusResponse | null;
  setModelStatus: (status: ModelStatusResponse) => void;

  localModels: string[];
  setLocalModels: (models: string[]) => void;

  downloads: DownloadTaskInfo[];
  setDownloads: (downloads: DownloadTaskInfo[]) => void;

  metrics: PerformanceMetrics | null;
  setMetrics: (metrics: PerformanceMetrics) => void;

  settings: ApplicationSettings | null;
  setSettings: (settings: ApplicationSettings) => void;

  logs: Array<{ timestamp: string; type: string; message: string }>;
  addLog: (type: string, message: string) => void;
  clearLogs: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  activePage: 'dashboard',
  setActivePage: (page) => set({ activePage: page }),

  hardware: null,
  setHardware: (hardware) => set({ hardware }),

  modelStatus: null,
  setModelStatus: (modelStatus) => set({ modelStatus }),

  localModels: [],
  setLocalModels: (localModels) => set({ localModels }),

  downloads: [],
  setDownloads: (downloads) => set({ downloads }),

  metrics: null,
  setMetrics: (metrics) => set({ metrics }),

  settings: null,
  setSettings: (settings) => set({ settings }),

  logs: [
    {
      timestamp: new Date().toLocaleTimeString(),
      type: 'INFO',
      message: 'LocalAI Runner v3.1.0 initializing with AirLLM engine...'
    }
  ],
  addLog: (type, message) =>
    set((state) => ({
      logs: [
        ...state.logs.slice(-200),
        {
          timestamp: new Date().toLocaleTimeString(),
          type,
          message
        }
      ]
    })),
  clearLogs: () => set({ logs: [] })
}));
