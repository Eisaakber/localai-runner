export interface HardwareSpecs {
  os_name: string;
  os_version: string;
  cpu_name: string;
  cpu_cores: number;
  cpu_threads: number;
  ram_total_gb: number;
  ram_available_gb: number;
  gpu_name: string;
  gpu_vram_gb: number;
  gpu_driver: string;
  cuda_available: boolean;
  cuda_version?: string;
  pytorch_version: string;
  python_version: string;
  airllm_version: string;
  disk_total_gb: number;
  disk_free_gb: number;
}

export interface DiskRequirementAnalysis {
  original_download_gb: number;
  airllm_transformed_gb: number;
  temporary_working_gb: number;
  recommended_free_space_gb: number;
  available_free_space_gb: number;
  enough_space: boolean;
  missing_space_gb: number;
}

export interface SpecialRequirement {
  name: string;
  required: boolean;
  installed: boolean;
  description: string;
}

export interface ModelAnalysisResult {
  model_id: string;
  model_name: string;
  creator: string;
  architecture: string;
  parameter_count_b: number;
  model_files_count: number;
  total_file_size_gb: number;
  model_format: string;
  license: string;
  gated_status: boolean;
  requires_auth: boolean;
  likely_airllm_support: boolean;
  special_dependencies: SpecialRequirement[];
  disk_analysis: DiskRequirementAnalysis;
  compatibility_level: string;
  inference_speed_estimate: string;
}

export interface ModelStatusResponse {
  model_id: string | null;
  status: 'STOPPED' | 'DOWNLOADING' | 'VERIFYING' | 'TRANSFORMING' | 'READY' | 'LOADING' | 'RUNNING' | 'UNLOADING';
  backend: string;
  airllm_version: string;
  compression: 'None' | '8bit' | '4bit';
  prefetching: 'Automatic' | 'Enabled' | 'Disabled';
  device: string;
  current_layer: number;
  total_layers: number;
  error?: string | null;
}

export interface DownloadTaskInfo {
  task_id: string;
  model_id: string;
  status: 'QUEUED' | 'DOWNLOADING' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
  downloaded_bytes: number;
  total_bytes: number;
  progress_percentage: number;
  download_speed_mbps: number;
  eta_seconds: number;
  current_file: string;
  error_message?: string | null;
}

export interface PerformanceMetrics {
  gpu_utilization_percent: number;
  vram_used_gb: number;
  vram_total_gb: number;
  ram_used_gb: number;
  ram_total_gb: number;
  cpu_utilization_percent: number;
  tokens_per_second: number;
  generated_tokens_count: number;
  generation_time_seconds: number;
}

export interface DiagnosticReport {
  timestamp: string;
  os_info: string;
  cpu_info: string;
  ram_info: string;
  gpu_info: string;
  vram_info: string;
  driver_info: string;
  cuda_info: string;
  python_info: string;
  pytorch_info: string;
  airllm_info: string;
  transformers_info: string;
  bitsandbytes_info: string;
  flash_attn_info: string;
  compressed_tensors_info: string;
  storage_info: string;
  hf_connectivity: boolean;
  installed_models: string[];
  layer_shards_location: string;
}

export interface ApplicationSettings {
  compression: 'None' | '8bit' | '4bit';
  prefetching: 'Automatic' | 'Enabled' | 'Disabled';
  profiling_mode: boolean;
  delete_original_model: boolean;
  offline_mode: boolean;
  hf_token_masked?: string | null;
  models_dir: string;
  cache_dir: string;
  layer_shards_dir: string;
  custom_models_dir?: string;
  custom_cache_dir?: string;
  custom_layer_shards_dir?: string;
}

export interface DependencyStatus {
  name: string;
  installed: boolean;
  version: string;
  required_by: string;
  notes: string;
}

export interface RuntimeHealthReport {
  python_version: string;
  pytorch_version: string;
  cuda_available: boolean;
  airllm_version: string;
  dependencies: DependencyStatus[];
  all_healthy: boolean;
  repair_needed: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
}
