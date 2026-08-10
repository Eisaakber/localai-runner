import axios from 'axios';
import {
  HardwareSpecs,
  ModelAnalysisResult,
  ModelStatusResponse,
  DownloadTaskInfo,
  DiagnosticReport,
  ApplicationSettings,
  RuntimeHealthReport,
  ChatMessage
} from '../types';

const API_BASE = '/api';

export const api = {
  // System
  getHealth: () => axios.get(`${API_BASE}/health`),
  getSystemHardware: () => axios.get<HardwareSpecs>(`${API_BASE}/system`),
  getRuntimeStatus: () => axios.get<RuntimeHealthReport>(`${API_BASE}/runtime`),
  generateDiagnostics: () => axios.post<DiagnosticReport>(`${API_BASE}/system/diagnostics`),

  // Models
  analyzeModel: (model_id: string, compression = 'None') =>
    axios.post<ModelAnalysisResult>(`${API_BASE}/models/analyze`, { model_id, compression }),
  listLocalModels: () => axios.get<string[]>(`${API_BASE}/models`),
  getActiveModelStatus: () => axios.get<ModelStatusResponse>(`${API_BASE}/models/status`),
  downloadModel: (model_id: string) =>
    axios.post<DownloadTaskInfo>(`${API_BASE}/models/download`, { model_id }),
  prepareModel: (model_id: string, compression = 'None') =>
    axios.post(`${API_BASE}/models/prepare`, { model_id, compression }),
  startModel: (model_id: string, options: { compression?: string; prefetching?: string; delete_original?: boolean }) =>
    axios.post(`${API_BASE}/models/start`, {
      model_id,
      compression: options.compression,
      prefetching: options.prefetching,
      delete_original: options.delete_original
    }),
  stopModel: () => axios.post(`${API_BASE}/models/stop`),
  deleteModel: (modelId: string) => axios.delete(`${API_BASE}/models/${modelId}`),

  // Chat
  sendChat: (prompt: string, max_new_tokens = 128, temperature = 0.7) =>
    axios.post<{ model_id: string; response: string }>(`${API_BASE}/chat`, {
      prompt,
      max_new_tokens,
      temperature
    }),
  stopChat: () => axios.post(`${API_BASE}/chat/stop`),

  // Downloads
  listDownloads: () => axios.get<DownloadTaskInfo[]>(`${API_BASE}/downloads`),
  cancelDownload: (taskId: string) => axios.post(`${API_BASE}/downloads/${taskId}/cancel`),

  // Settings & Repair
  getSettings: () => axios.get<ApplicationSettings>(`${API_BASE}/settings`),
  updateSettings: (payload: Partial<ApplicationSettings> & { hf_token?: string }) =>
    axios.post<ApplicationSettings>(`${API_BASE}/settings`, payload),
  repairRuntime: () => axios.post(`${API_BASE}/runtime/repair`)
};

// WebSocket Service
export class WebSocketClient {
  private ws: WebSocket | null = null;
  private listeners: Array<(data: any) => void> = [];

  connect() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws`;

    this.ws = new WebSocket(wsUrl);

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.listeners.forEach((cb) => cb(data));
      } catch (err) {
        console.error('Failed to parse WS payload:', err);
      }
    };

    this.ws.onclose = () => {
      setTimeout(() => this.connect(), 3000);
    };
  }

  subscribe(callback: (data: any) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }
}

export const wsClient = new WebSocketClient();
