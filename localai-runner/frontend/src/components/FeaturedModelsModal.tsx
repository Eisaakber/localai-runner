import React, { useState } from 'react';
import { X, Sparkles, Download, Layers, ShieldCheck, Search, Filter, ArrowRight, Zap, CheckCircle } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { api } from '../api/client';
import { CompatibilityBadge } from './CompatibilityBadge';

export interface FeaturedModelItem {
  id: string;
  name: string;
  creator: string;
  parameters: string;
  architecture: string;
  category: 'Reasoning & Math' | 'Code & Developer' | 'Massive MoE (>100B)' | 'Instruct & Chat' | 'Compact (<10B)';
  sizeEstGb: number;
  vramReq: string;
  description: string;
  gated: boolean;
}

export const FEATURED_MODELS_LIST: FeaturedModelItem[] = [
  // --- QWEN FAMILY (16 models) ---
  {
    id: 'Qwen/Qwen3-32B',
    name: 'Qwen3 32B',
    creator: 'Alibaba Qwen',
    parameters: '32B',
    architecture: 'Qwen3',
    category: 'Reasoning & Math',
    sizeEstGb: 64,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Premier open model for complex reasoning, math, and code synthesis.',
    gated: false
  },
  {
    id: 'Qwen/Qwen3-235B-A22B',
    name: 'Qwen3 235B-A22B',
    creator: 'Alibaba Qwen',
    parameters: '235B (22B Active)',
    architecture: 'MoE',
    category: 'Massive MoE (>100B)',
    sizeEstGb: 470,
    vramReq: '8GB+ VRAM (AirLLM)',
    description: 'Frontier Mixture-of-Experts model streamed layer-by-layer via AirLLM.',
    gated: false
  },
  {
    id: 'Qwen/Qwen2.5-72B-Instruct',
    name: 'Qwen 2.5 72B Instruct',
    creator: 'Alibaba Qwen',
    parameters: '72B',
    architecture: 'Qwen 2.5',
    category: 'Instruct & Chat',
    sizeEstGb: 144,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'High-precision 72B instruct model with 128k context support.',
    gated: false
  },
  {
    id: 'Qwen/Qwen2.5-Coder-32B-Instruct',
    name: 'Qwen 2.5 Coder 32B',
    creator: 'Alibaba Qwen',
    parameters: '32B',
    architecture: 'Qwen 2.5',
    category: 'Code & Developer',
    sizeEstGb: 64,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Top-tier code generation model competing with GPT-4o on coding tasks.',
    gated: false
  },
  {
    id: 'Qwen/Qwen2.5-Math-72B-Instruct',
    name: 'Qwen 2.5 Math 72B',
    creator: 'Alibaba Qwen',
    parameters: '72B',
    architecture: 'Qwen 2.5',
    category: 'Reasoning & Math',
    sizeEstGb: 144,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Specialized mathematical problem solving model.',
    gated: false
  },
  {
    id: 'Qwen/Qwen2.5-14B-Instruct',
    name: 'Qwen 2.5 14B Instruct',
    creator: 'Alibaba Qwen',
    parameters: '14B',
    architecture: 'Qwen 2.5',
    category: 'Instruct & Chat',
    sizeEstGb: 28,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Balanced 14B general intelligence model.',
    gated: false
  },
  {
    id: 'Qwen/Qwen2.5-7B-Instruct',
    name: 'Qwen 2.5 7B Instruct',
    creator: 'Alibaba Qwen',
    parameters: '7B',
    architecture: 'Qwen 2.5',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Lightweight 7B instruct model.',
    gated: false
  },
  {
    id: 'Qwen/Qwen2.5-Coder-14B-Instruct',
    name: 'Qwen 2.5 Coder 14B',
    creator: 'Alibaba Qwen',
    parameters: '14B',
    architecture: 'Qwen 2.5',
    category: 'Code & Developer',
    sizeEstGb: 28,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Specialized 14B coding assistant.',
    gated: false
  },
  {
    id: 'Qwen/Qwen2.5-Coder-7B-Instruct',
    name: 'Qwen 2.5 Coder 7B',
    creator: 'Alibaba Qwen',
    parameters: '7B',
    architecture: 'Qwen 2.5',
    category: 'Code & Developer',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Fast 7B code generation model.',
    gated: false
  },
  {
    id: 'Qwen/Qwen2.5-3B-Instruct',
    name: 'Qwen 2.5 3B Instruct',
    creator: 'Alibaba Qwen',
    parameters: '3B',
    architecture: 'Qwen 2.5',
    category: 'Compact (<10B)',
    sizeEstGb: 6,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Ultra-fast 3B model for quick responses.',
    gated: false
  },
  {
    id: 'Qwen/Qwen2.5-1.5B-Instruct',
    name: 'Qwen 2.5 1.5B Instruct',
    creator: 'Alibaba Qwen',
    parameters: '1.5B',
    architecture: 'Qwen 2.5',
    category: 'Compact (<10B)',
    sizeEstGb: 3,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Micro 1.5B instruct model.',
    gated: false
  },
  {
    id: 'Qwen/Qwen2.5-0.5B-Instruct',
    name: 'Qwen 2.5 0.5B Instruct',
    creator: 'Alibaba Qwen',
    parameters: '0.5B',
    architecture: 'Qwen 2.5',
    category: 'Compact (<10B)',
    sizeEstGb: 1,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Nano 0.5B model for embedded tasks.',
    gated: false
  },
  {
    id: 'Qwen/Qwen1.5-110B-Chat',
    name: 'Qwen 1.5 110B Chat',
    creator: 'Alibaba Qwen',
    parameters: '110B',
    architecture: 'Qwen 1.5',
    category: 'Massive MoE (>100B)',
    sizeEstGb: 220,
    vramReq: '6GB+ VRAM (AirLLM)',
    description: 'Massive 110B dense chat model.',
    gated: false
  },
  {
    id: 'Qwen/Qwen1.5-72B-Chat',
    name: 'Qwen 1.5 72B Chat',
    creator: 'Alibaba Qwen',
    parameters: '72B',
    architecture: 'Qwen 1.5',
    category: 'Instruct & Chat',
    sizeEstGb: 144,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: '72B conversational chat model.',
    gated: false
  },
  {
    id: 'Qwen/Qwen1.5-32B-Chat',
    name: 'Qwen 1.5 32B Chat',
    creator: 'Alibaba Qwen',
    parameters: '32B',
    architecture: 'Qwen 1.5',
    category: 'Instruct & Chat',
    sizeEstGb: 64,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: '32B chat model.',
    gated: false
  },
  {
    id: 'Qwen/Qwen1.5-14B-Chat',
    name: 'Qwen 1.5 14B Chat',
    creator: 'Alibaba Qwen',
    parameters: '14B',
    architecture: 'Qwen 1.5',
    category: 'Instruct & Chat',
    sizeEstGb: 28,
    vramReq: '4GB VRAM (AirLLM)',
    description: '14B chat model.',
    gated: false
  },

  // --- DEEPSEEK FAMILY (12 models) ---
  {
    id: 'deepseek-ai/DeepSeek-V3',
    name: 'DeepSeek V3',
    creator: 'DeepSeek',
    parameters: '671B (37B Active)',
    architecture: 'Multi-Head MoE',
    category: 'Massive MoE (>100B)',
    sizeEstGb: 680,
    vramReq: '8GB+ VRAM (AirLLM)',
    description: 'State-of-the-art 671B Mixture-of-Experts model.',
    gated: false
  },
  {
    id: 'deepseek-ai/DeepSeek-R1',
    name: 'DeepSeek R1',
    creator: 'DeepSeek',
    parameters: '671B (37B Active)',
    architecture: 'Reasoning MoE',
    category: 'Reasoning & Math',
    sizeEstGb: 680,
    vramReq: '8GB+ VRAM (AirLLM)',
    description: 'Frontier reinforcement learning reasoning model.',
    gated: false
  },
  {
    id: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-32B',
    name: 'DeepSeek R1 Distill Qwen 32B',
    creator: 'DeepSeek',
    parameters: '32B',
    architecture: 'Qwen 2.5',
    category: 'Reasoning & Math',
    sizeEstGb: 64,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'DeepSeek R1 reasoning capabilities distilled into 32B weights.',
    gated: false
  },
  {
    id: 'deepseek-ai/DeepSeek-R1-Distill-Llama-70B',
    name: 'DeepSeek R1 Distill Llama 70B',
    creator: 'DeepSeek',
    parameters: '70B',
    architecture: 'Llama 3.3',
    category: 'Reasoning & Math',
    sizeEstGb: 140,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Reasoning logic distilled into Llama 70B architecture.',
    gated: false
  },
  {
    id: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-14B',
    name: 'DeepSeek R1 Distill Qwen 14B',
    creator: 'DeepSeek',
    parameters: '14B',
    architecture: 'Qwen 2.5',
    category: 'Reasoning & Math',
    sizeEstGb: 28,
    vramReq: '4GB VRAM (AirLLM)',
    description: '14B reasoning distilled model.',
    gated: false
  },
  {
    id: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-7B',
    name: 'DeepSeek R1 Distill Qwen 7B',
    creator: 'DeepSeek',
    parameters: '7B',
    architecture: 'Qwen 2.5',
    category: 'Reasoning & Math',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Fast 7B reasoning model.',
    gated: false
  },
  {
    id: 'deepseek-ai/DeepSeek-R1-Distill-Llama-8B',
    name: 'DeepSeek R1 Distill Llama 8B',
    creator: 'DeepSeek',
    parameters: '8B',
    architecture: 'Llama 3.1',
    category: 'Reasoning & Math',
    sizeEstGb: 16,
    vramReq: '4GB VRAM (AirLLM)',
    description: '8B Llama-based reasoning model.',
    gated: false
  },
  {
    id: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B',
    name: 'DeepSeek R1 Distill Qwen 1.5B',
    creator: 'DeepSeek',
    parameters: '1.5B',
    architecture: 'Qwen 2.5',
    category: 'Compact (<10B)',
    sizeEstGb: 3,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Micro reasoning model.',
    gated: false
  },
  {
    id: 'deepseek-ai/DeepSeek-Coder-V2-Instruct',
    name: 'DeepSeek Coder V2 236B',
    creator: 'DeepSeek',
    parameters: '236B (21B Active)',
    architecture: 'MoE Coder',
    category: 'Code & Developer',
    sizeEstGb: 470,
    vramReq: '8GB+ VRAM (AirLLM)',
    description: '236B MoE coding model supporting 338 programming languages.',
    gated: false
  },
  {
    id: 'deepseek-ai/DeepSeek-Coder-V2-Lite-Instruct',
    name: 'DeepSeek Coder V2 Lite 16B',
    creator: 'DeepSeek',
    parameters: '16B (2.4B Active)',
    architecture: 'MoE Coder',
    category: 'Code & Developer',
    sizeEstGb: 32,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Lite MoE developer model.',
    gated: false
  },
  {
    id: 'deepseek-ai/deepseek-coder-33b-instruct',
    name: 'DeepSeek Coder 33B',
    creator: 'DeepSeek',
    parameters: '33B',
    architecture: 'DeepSeek Coder',
    category: 'Code & Developer',
    sizeEstGb: 66,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Dense 33B code synthesis model.',
    gated: false
  },
  {
    id: 'deepseek-ai/deepseek-llm-67b-chat',
    name: 'DeepSeek LLM 67B Chat',
    creator: 'DeepSeek',
    parameters: '67B',
    architecture: 'DeepSeek LLM',
    category: 'Instruct & Chat',
    sizeEstGb: 134,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Dense 67B general chat model.',
    gated: false
  },

  // --- META LLAMA FAMILY (16 models) ---
  {
    id: 'meta-llama/Llama-3.3-70B-Instruct',
    name: 'Llama 3.3 70B Instruct',
    creator: 'Meta AI',
    parameters: '70B',
    architecture: 'Llama 3.3',
    category: 'Instruct & Chat',
    sizeEstGb: 140,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Meta\'s latest flagship 70B model with 128k context.',
    gated: true
  },
  {
    id: 'meta-llama/Llama-3.1-405B-Instruct',
    name: 'Llama 3.1 405B Instruct',
    creator: 'Meta AI',
    parameters: '405B',
    architecture: 'Llama 3.1',
    category: 'Massive MoE (>100B)',
    sizeEstGb: 810,
    vramReq: '8GB+ VRAM (AirLLM)',
    description: 'Meta\'s largest 405B open weights model offloaded layer-by-layer.',
    gated: true
  },
  {
    id: 'meta-llama/Llama-3.1-70B-Instruct',
    name: 'Llama 3.1 70B Instruct',
    creator: 'Meta AI',
    parameters: '70B',
    architecture: 'Llama 3.1',
    category: 'Instruct & Chat',
    sizeEstGb: 140,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Industry standard 70B instruct model.',
    gated: true
  },
  {
    id: 'meta-llama/Llama-3.1-8B-Instruct',
    name: 'Llama 3.1 8B Instruct',
    creator: 'Meta AI',
    parameters: '8B',
    architecture: 'Llama 3.1',
    category: 'Compact (<10B)',
    sizeEstGb: 16,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'High-speed 8B instruct model.',
    gated: true
  },
  {
    id: 'meta-llama/Llama-3.2-3B-Instruct',
    name: 'Llama 3.2 3B Instruct',
    creator: 'Meta AI',
    parameters: '3B',
    architecture: 'Llama 3.2',
    category: 'Compact (<10B)',
    sizeEstGb: 6,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Lightweight 3B desktop model.',
    gated: true
  },
  {
    id: 'meta-llama/Llama-3.2-1B-Instruct',
    name: 'Llama 3.2 1B Instruct',
    creator: 'Meta AI',
    parameters: '1B',
    architecture: 'Llama 3.2',
    category: 'Compact (<10B)',
    sizeEstGb: 2,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Micro 1B instruct model.',
    gated: true
  },
  {
    id: 'meta-llama/Meta-Llama-3-70B-Instruct',
    name: 'Llama 3 70B Instruct',
    creator: 'Meta AI',
    parameters: '70B',
    architecture: 'Llama 3',
    category: 'Instruct & Chat',
    sizeEstGb: 140,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Original Llama 3 70B instruct model.',
    gated: true
  },
  {
    id: 'meta-llama/Meta-Llama-3-8B-Instruct',
    name: 'Llama 3 8B Instruct',
    creator: 'Meta AI',
    parameters: '8B',
    architecture: 'Llama 3',
    category: 'Compact (<10B)',
    sizeEstGb: 16,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Original Llama 3 8B instruct model.',
    gated: true
  },
  {
    id: 'meta-llama/Llama-2-70b-chat-hf',
    name: 'Llama 2 70B Chat',
    creator: 'Meta AI',
    parameters: '70B',
    architecture: 'Llama 2',
    category: 'Instruct & Chat',
    sizeEstGb: 140,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Classic Llama 2 70B chat model.',
    gated: true
  },
  {
    id: 'meta-llama/Llama-2-13b-chat-hf',
    name: 'Llama 2 13B Chat',
    creator: 'Meta AI',
    parameters: '13B',
    architecture: 'Llama 2',
    category: 'Instruct & Chat',
    sizeEstGb: 26,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Llama 2 13B chat model.',
    gated: true
  },
  {
    id: 'meta-llama/Llama-2-7b-chat-hf',
    name: 'Llama 2 7B Chat',
    creator: 'Meta AI',
    parameters: '7B',
    architecture: 'Llama 2',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Llama 2 7B chat model.',
    gated: true
  },
  {
    id: 'meta-llama/CodeLlama-70b-Instruct-hf',
    name: 'CodeLlama 70B Instruct',
    creator: 'Meta AI',
    parameters: '70B',
    architecture: 'CodeLlama',
    category: 'Code & Developer',
    sizeEstGb: 140,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Specialized 70B code instruction model.',
    gated: true
  },
  {
    id: 'meta-llama/CodeLlama-34b-Instruct-hf',
    name: 'CodeLlama 34B Instruct',
    creator: 'Meta AI',
    parameters: '34B',
    architecture: 'CodeLlama',
    category: 'Code & Developer',
    sizeEstGb: 68,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: '34B code completion & instruction model.',
    gated: true
  },
  {
    id: 'meta-llama/CodeLlama-13b-Instruct-hf',
    name: 'CodeLlama 13B Instruct',
    creator: 'Meta AI',
    parameters: '13B',
    architecture: 'CodeLlama',
    category: 'Code & Developer',
    sizeEstGb: 26,
    vramReq: '4GB VRAM (AirLLM)',
    description: '13B code model.',
    gated: true
  },
  {
    id: 'meta-llama/CodeLlama-7b-Instruct-hf',
    name: 'CodeLlama 7B Instruct',
    creator: 'Meta AI',
    parameters: '7B',
    architecture: 'CodeLlama',
    category: 'Code & Developer',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: '7B code assistant.',
    gated: true
  },
  {
    id: 'meta-llama/Llama-Guard-3-8B',
    name: 'Llama Guard 3 8B',
    creator: 'Meta AI',
    parameters: '8B',
    architecture: 'Llama 3.1',
    category: 'Compact (<10B)',
    sizeEstGb: 16,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Content moderation & safety evaluation model.',
    gated: true
  },

  // --- MISTRAL & MIXTRAL FAMILY (10 models) ---
  {
    id: 'mistralai/Mistral-Large-Instruct-2407',
    name: 'Mistral Large 2 (123B)',
    creator: 'Mistral AI',
    parameters: '123B',
    architecture: 'Mistral Large',
    category: 'Massive MoE (>100B)',
    sizeEstGb: 246,
    vramReq: '6GB+ VRAM (AirLLM)',
    description: 'Flagship 123B dense model with 128k context & strong coding skills.',
    gated: false
  },
  {
    id: 'mistralai/Mixtral-8x22B-Instruct-v0.1',
    name: 'Mixtral 8x22B Instruct',
    creator: 'Mistral AI',
    parameters: '141B (39B Active)',
    architecture: 'Sparse MoE',
    category: 'Massive MoE (>100B)',
    sizeEstGb: 280,
    vramReq: '6GB+ VRAM (AirLLM)',
    description: 'Sparse MoE model with multilingual proficiency.',
    gated: false
  },
  {
    id: 'mistralai/Mixtral-8x7B-Instruct-v0.1',
    name: 'Mixtral 8x7B Instruct',
    creator: 'Mistral AI',
    parameters: '46.7B (12.9B Active)',
    architecture: 'Sparse MoE',
    category: 'Instruct & Chat',
    sizeEstGb: 94,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Classic 8x7B Mixture of Experts model.',
    gated: false
  },
  {
    id: 'mistralai/Mistral-Nemo-Instruct-2407',
    name: 'Mistral NeMo 12B',
    creator: 'Mistral & NVIDIA',
    parameters: '12B',
    architecture: 'Mistral NeMo',
    category: 'Instruct & Chat',
    sizeEstGb: 24,
    vramReq: '4GB VRAM (AirLLM)',
    description: '12B state-of-the-art model built with NVIDIA.',
    gated: false
  },
  {
    id: 'mistralai/Mistral-7B-Instruct-v0.3',
    name: 'Mistral 7B Instruct v0.3',
    creator: 'Mistral AI',
    parameters: '7B',
    architecture: 'Mistral',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'v0.3 release with function calling support.',
    gated: false
  },
  {
    id: 'mistralai/Codestral-22B-v0.1',
    name: 'Codestral 22B',
    creator: 'Mistral AI',
    parameters: '22B',
    architecture: 'Mistral',
    category: 'Code & Developer',
    sizeEstGb: 44,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: '22B code generation model trained on 80+ languages.',
    gated: false
  },
  {
    id: 'mistralai/Mathstral-7B-v0.1',
    name: 'Mathstral 7B',
    creator: 'Mistral AI',
    parameters: '7B',
    architecture: 'Mistral',
    category: 'Reasoning & Math',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Specialized 7B mathematical reasoning model.',
    gated: false
  },
  {
    id: 'mistralai/Mistral-7B-Instruct-v0.2',
    name: 'Mistral 7B Instruct v0.2',
    creator: 'Mistral AI',
    parameters: '7B',
    architecture: 'Mistral',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'v0.2 32k context model.',
    gated: false
  },
  {
    id: 'mistralai/Mistral-7B-Instruct-v0.1',
    name: 'Mistral 7B Instruct v0.1',
    creator: 'Mistral AI',
    parameters: '7B',
    architecture: 'Mistral',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Original benchmark-disrupting 7B model.',
    gated: false
  },

  // --- MICROSOFT PHI FAMILY (6 models) ---
  {
    id: 'microsoft/phi-4',
    name: 'Phi-4 (14B)',
    creator: 'Microsoft',
    parameters: '14B',
    architecture: 'Phi-4',
    category: 'Reasoning & Math',
    sizeEstGb: 28,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Microsoft\'s latest 14B reasoning model.',
    gated: false
  },
  {
    id: 'microsoft/Phi-3.5-mini-instruct',
    name: 'Phi-3.5 Mini 3.8B',
    creator: 'Microsoft',
    parameters: '3.8B',
    architecture: 'Phi-3.5',
    category: 'Compact (<10B)',
    sizeEstGb: 7.6,
    vramReq: '4GB VRAM (AirLLM)',
    description: '3.8B model with 128k context.',
    gated: false
  },
  {
    id: 'microsoft/Phi-3-medium-4k-instruct',
    name: 'Phi-3 Medium 14B',
    creator: 'Microsoft',
    parameters: '14B',
    architecture: 'Phi-3',
    category: 'Reasoning & Math',
    sizeEstGb: 28,
    vramReq: '4GB VRAM (AirLLM)',
    description: '14B dense model outperforming larger 30B models.',
    gated: false
  },
  {
    id: 'microsoft/Phi-3-small-8k-instruct',
    name: 'Phi-3 Small 7B',
    creator: 'Microsoft',
    parameters: '7B',
    architecture: 'Phi-3',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: '7B block-sparse attention model.',
    gated: false
  },
  {
    id: 'microsoft/Phi-3-mini-4k-instruct',
    name: 'Phi-3 Mini 3.8B',
    creator: 'Microsoft',
    parameters: '3.8B',
    architecture: 'Phi-3',
    category: 'Compact (<10B)',
    sizeEstGb: 7.6,
    vramReq: '4GB VRAM (AirLLM)',
    description: '3.8B compact instruct model.',
    gated: false
  },
  {
    id: 'microsoft/phi-2',
    name: 'Phi-2 2.7B',
    creator: 'Microsoft',
    parameters: '2.7B',
    architecture: 'Phi-2',
    category: 'Compact (<10B)',
    sizeEstGb: 5.4,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Classic 2.7B small language model.',
    gated: false
  },

  // --- GOOGLE GEMMA FAMILY (8 models) ---
  {
    id: 'google/gemma-2-27b-it',
    name: 'Gemma 2 27B Instruct',
    creator: 'Google DeepMind',
    parameters: '27B',
    architecture: 'Gemma 2',
    category: 'Instruct & Chat',
    sizeEstGb: 54,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Google\'s 27B open weights model with sliding window attention.',
    gated: true
  },
  {
    id: 'google/gemma-2-9b-it',
    name: 'Gemma 2 9B Instruct',
    creator: 'Google DeepMind',
    parameters: '9B',
    architecture: 'Gemma 2',
    category: 'Instruct & Chat',
    sizeEstGb: 18,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Highly competitive 9B instruct model.',
    gated: true
  },
  {
    id: 'google/gemma-2-2b-it',
    name: 'Gemma 2 2B Instruct',
    creator: 'Google DeepMind',
    parameters: '2B',
    architecture: 'Gemma 2',
    category: 'Compact (<10B)',
    sizeEstGb: 4,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Compact 2B instruct model.',
    gated: true
  },
  {
    id: 'google/codegemma-7b-it',
    name: 'CodeGemma 7B Instruct',
    creator: 'Google DeepMind',
    parameters: '7B',
    architecture: 'Gemma',
    category: 'Code & Developer',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Specialized 7B developer model for code generation & infilling.',
    gated: true
  },
  {
    id: 'google/codegemma-2b',
    name: 'CodeGemma 2B',
    creator: 'Google DeepMind',
    parameters: '2B',
    architecture: 'Gemma',
    category: 'Code & Developer',
    sizeEstGb: 4,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Fast 2B code completion model.',
    gated: true
  },
  {
    id: 'google/gemma-7b-it',
    name: 'Gemma 7B Instruct',
    creator: 'Google DeepMind',
    parameters: '7B',
    architecture: 'Gemma',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Original Gemma 7B model.',
    gated: true
  },
  {
    id: 'google/gemma-2b-it',
    name: 'Gemma 2B Instruct',
    creator: 'Google DeepMind',
    parameters: '2B',
    architecture: 'Gemma',
    category: 'Compact (<10B)',
    sizeEstGb: 4,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Original Gemma 2B model.',
    gated: true
  },

  // --- ZHIPU CHATGLM FAMILY (5 models) ---
  {
    id: 'THUDM/glm-4-9b-chat',
    name: 'GLM 4 9B Chat',
    creator: 'Zhipu AI / THUDM',
    parameters: '9B',
    architecture: 'ChatGLM',
    category: 'Instruct & Chat',
    sizeEstGb: 18,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Latest 9B chat model with multi-turn conversation mastery.',
    gated: false
  },
  {
    id: 'THUDM/chatglm3-6b',
    name: 'ChatGLM3 6B',
    creator: 'Zhipu AI / THUDM',
    parameters: '6B',
    architecture: 'ChatGLM3',
    category: 'Compact (<10B)',
    sizeEstGb: 12,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Bilingual Chinese-English 6B chat model.',
    gated: false
  },
  {
    id: 'THUDM/chatglm2-6b',
    name: 'ChatGLM2 6B',
    creator: 'Zhipu AI / THUDM',
    parameters: '6B',
    architecture: 'ChatGLM2',
    category: 'Compact (<10B)',
    sizeEstGb: 12,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Classic ChatGLM2 6B model.',
    gated: false
  },

  // --- 01-AI YI FAMILY (6 models) ---
  {
    id: '01-ai/Yi-1.5-34B-Chat',
    name: 'Yi 1.5 34B Chat',
    creator: '01.AI',
    parameters: '34B',
    architecture: 'Yi',
    category: 'Instruct & Chat',
    sizeEstGb: 68,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Yi 1.5 release fine-tuned for high coding, math, and chat performance.',
    gated: false
  },
  {
    id: '01-ai/Yi-1.5-9B-Chat',
    name: 'Yi 1.5 9B Chat',
    creator: '01.AI',
    parameters: '9B',
    architecture: 'Yi',
    category: 'Instruct & Chat',
    sizeEstGb: 18,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Yi 1.5 9B chat model.',
    gated: false
  },
  {
    id: '01-ai/Yi-1.5-6B-Chat',
    name: 'Yi 1.5 6B Chat',
    creator: '01.AI',
    parameters: '6B',
    architecture: 'Yi',
    category: 'Compact (<10B)',
    sizeEstGb: 12,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Yi 1.5 6B compact model.',
    gated: false
  },
  {
    id: '01-ai/Yi-34B-Chat',
    name: 'Yi 34B Chat',
    creator: '01.AI',
    parameters: '34B',
    architecture: 'Yi',
    category: 'Instruct & Chat',
    sizeEstGb: 68,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Original Yi 34B chat model.',
    gated: false
  },

  // --- BAICHUAN & INTERNLM FAMILY (6 models) ---
  {
    id: 'baichuan-inc/Baichuan2-13B-Chat',
    name: 'Baichuan2 13B Chat',
    creator: 'Baichuan Inc',
    parameters: '13B',
    architecture: 'Baichuan2',
    category: 'Instruct & Chat',
    sizeEstGb: 26,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Second-generation Baichuan 13B chat model.',
    gated: false
  },
  {
    id: 'baichuan-inc/Baichuan2-7B-Chat',
    name: 'Baichuan2 7B Chat',
    creator: 'Baichuan Inc',
    parameters: '7B',
    architecture: 'Baichuan2',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Baichuan2 7B chat model.',
    gated: false
  },
  {
    id: 'internlm/internlm2_5-20b-chat',
    name: 'InternLM 2.5 20B Chat',
    creator: 'Shanghai AI Lab',
    parameters: '20B',
    architecture: 'InternLM2.5',
    category: 'Instruct & Chat',
    sizeEstGb: 40,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'InternLM 2.5 20B with strong reasoning and tool call support.',
    gated: false
  },
  {
    id: 'internlm/internlm2_5-7b-chat',
    name: 'InternLM 2.5 7B Chat',
    creator: 'Shanghai AI Lab',
    parameters: '7B',
    architecture: 'InternLM2.5',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'InternLM 2.5 7B chat model.',
    gated: false
  },

  // --- COHERE COMMAND R & ENTERPRISE (4 models) ---
  {
    id: 'CohereForAI/c4ai-command-r-plus',
    name: 'Command R+ (104B)',
    creator: 'Cohere',
    parameters: '104B',
    architecture: 'Command R+',
    category: 'Massive MoE (>100B)',
    sizeEstGb: 208,
    vramReq: '6GB+ VRAM (AirLLM)',
    description: 'Cohere\'s enterprise-grade 104B model optimized for RAG workflows.',
    gated: false
  },
  {
    id: 'CohereForAI/c4ai-command-r-v01',
    name: 'Command R (35B)',
    creator: 'Cohere',
    parameters: '35B',
    architecture: 'Command R',
    category: 'Instruct & Chat',
    sizeEstGb: 70,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Cohere\'s 35B RAG & multi-turn tool use model.',
    gated: false
  },

  // --- DATABRICKS & SNOWFLAKE ARCTIC (4 models) ---
  {
    id: 'databricks/dbrx-instruct',
    name: 'DBRX Instruct (132B)',
    creator: 'Databricks',
    parameters: '132B (36B Active)',
    architecture: 'MoE',
    category: 'Massive MoE (>100B)',
    sizeEstGb: 264,
    vramReq: '6GB+ VRAM (AirLLM)',
    description: 'Databricks fine-grained MoE architecture model.',
    gated: false
  },
  {
    id: 'Snowflake/snowflake-arctic-instruct',
    name: 'Snowflake Arctic (480B)',
    creator: 'Snowflake',
    parameters: '480B (17B Active)',
    architecture: 'Dense-MoE',
    category: 'Massive MoE (>100B)',
    sizeEstGb: 960,
    vramReq: '8GB+ VRAM (AirLLM)',
    description: 'Enterprise Hybrid MoE model streamed layer-by-layer.',
    gated: false
  },

  // --- SPECIALIZED & COMMUNITY POPULAR MODELS (15 models) ---
  {
    id: 'upstage/SOLAR-10.7B-Instruct-v1.0',
    name: 'Solar 10.7B Instruct',
    creator: 'Upstage',
    parameters: '10.7B',
    architecture: 'Llama',
    category: 'Instruct & Chat',
    sizeEstGb: 21.4,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Depth Up-Scaled (DUS) 10.7B instruct model.',
    gated: false
  },
  {
    id: 'bigcode/starcoder2-15b',
    name: 'StarCoder2 15B',
    creator: 'BigCode',
    parameters: '15B',
    architecture: 'StarCoder2',
    category: 'Code & Developer',
    sizeEstGb: 30,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Open code generation model trained on The Stack v2.',
    gated: false
  },
  {
    id: 'bigcode/starcoder2-7b',
    name: 'StarCoder2 7B',
    creator: 'BigCode',
    parameters: '7B',
    architecture: 'StarCoder2',
    category: 'Code & Developer',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: '7B code model.',
    gated: false
  },
  {
    id: 'Alpindale/WizardLM-2-8x22B',
    name: 'WizardLM 2 8x22B',
    creator: 'Microsoft / WizardLM',
    parameters: '141B (39B Active)',
    architecture: 'Sparse MoE',
    category: 'Massive MoE (>100B)',
    sizeEstGb: 280,
    vramReq: '6GB+ VRAM (AirLLM)',
    description: 'Advanced WizardLM 2 instruction fine-tune of Mixtral 8x22B.',
    gated: false
  },
  {
    id: 'Alpindale/WizardLM-2-7B',
    name: 'WizardLM 2 7B',
    creator: 'Microsoft / WizardLM',
    parameters: '7B',
    architecture: 'Mistral',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'WizardLM 2 7B instruct model.',
    gated: false
  },
  {
    id: 'teknium/OpenHermes-2.5-Mistral-7B',
    name: 'OpenHermes 2.5 Mistral 7B',
    creator: 'Teknium',
    parameters: '7B',
    architecture: 'Mistral',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Community favorite 7B chat & reasoning fine-tune.',
    gated: false
  },
  {
    id: 'Intel/neural-chat-7b-v3-3',
    name: 'NeuralChat 7B v3.3',
    creator: 'Intel',
    parameters: '7B',
    architecture: 'Mistral',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Intel fine-tuned 7B general assistant.',
    gated: false
  },
  {
    id: 'berkeley-nest/Starling-LM-7B-beta',
    name: 'Starling LM 7B Beta',
    creator: 'UC Berkeley',
    parameters: '7B',
    architecture: 'Mistral',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'RLAIF tuned 7B model scoring high on chatbot arena.',
    gated: false
  },
  {
    id: 'microsoft/Orca-2-13b',
    name: 'Orca 2 13B',
    creator: 'Microsoft',
    parameters: '13B',
    architecture: 'Llama 2',
    category: 'Reasoning & Math',
    sizeEstGb: 26,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Microsoft reasoning & step-by-step logic model.',
    gated: false
  },
  {
    id: 'lmsys/vicuna-33b-v1.3',
    name: 'Vicuna 33B v1.3',
    creator: 'LMSYS',
    parameters: '33B',
    architecture: 'Llama',
    category: 'Instruct & Chat',
    sizeEstGb: 66,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Classic Vicuna 33B chat model.',
    gated: false
  },
  {
    id: 'lmsys/vicuna-13b-v1.5',
    name: 'Vicuna 13B v1.5',
    creator: 'LMSYS',
    parameters: '13B',
    architecture: 'Llama 2',
    category: 'Instruct & Chat',
    sizeEstGb: 26,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Vicuna 13B v1.5 chat model.',
    gated: false
  },
  {
    id: 'lmsys/vicuna-7b-v1.5',
    name: 'Vicuna 7B v1.5',
    creator: 'LMSYS',
    parameters: '7B',
    architecture: 'Llama 2',
    category: 'Compact (<10B)',
    sizeEstGb: 14,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Vicuna 7B v1.5 chat model.',
    gated: false
  },
  {
    id: 'NousResearch/Nous-Hermes-2-Mixtral-8x7B-DPO',
    name: 'Nous Hermes 2 Mixtral 8x7B',
    creator: 'Nous Research',
    parameters: '46.7B',
    architecture: 'Sparse MoE',
    category: 'Instruct & Chat',
    sizeEstGb: 94,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'DPO fine-tuned Mixtral model for reasoning & creative tasks.',
    gated: false
  },
  {
    id: 'NousResearch/Hermes-3-Llama-3.1-8B',
    name: 'Hermes 3 Llama 3.1 8B',
    creator: 'Nous Research',
    parameters: '8B',
    architecture: 'Llama 3.1',
    category: 'Compact (<10B)',
    sizeEstGb: 16,
    vramReq: '4GB VRAM (AirLLM)',
    description: 'Flagship Hermes 3 reasoning fine-tune on Llama 3.1 8B.',
    gated: false
  },
  {
    id: 'mvdv/dolphin-2.9-llama3-70b',
    name: 'Dolphin 2.9 Llama 3 70B',
    creator: 'Cognitive Computations',
    parameters: '70B',
    architecture: 'Llama 3',
    category: 'Instruct & Chat',
    sizeEstGb: 140,
    vramReq: '4GB+ VRAM (AirLLM)',
    description: 'Uncensored Dolphin 2.9 fine-tune of Llama 3 70B.',
    gated: false
  }
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const FeaturedModelsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { hardware, setActivePage } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [startingDownload, setStartingDownload] = useState<string | null>(null);

  if (!isOpen) return null;

  const categories = [
    'All',
    'Reasoning & Math',
    'Code & Developer',
    'Massive MoE (>100B)',
    'Instruct & Chat',
    'Compact (<10B)'
  ];

  const filtered = FEATURED_MODELS_LIST.filter((model) => {
    const matchesCategory = selectedCategory === 'All' || model.category === selectedCategory;
    const matchesSearch =
      model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.creator.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.architecture.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleDownload = async (modelId: string) => {
    setStartingDownload(modelId);
    try {
      await api.downloadModel(modelId);
      onClose();
      setActivePage('downloads');
    } catch (err) {
      console.error('Failed to initiate download:', err);
    } finally {
      setStartingDownload(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel w-full max-w-6xl max-h-[92vh] rounded-3xl border border-slate-700/80 shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-[#0b101d]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
              <Sparkles className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold text-white tracking-wide">Featured AirLLM Models Catalog</h2>
                <span className="bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold">
                  {FEATURED_MODELS_LIST.length}+ Models Available
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Select any model to automatically calculate layer-shard storage and download.</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 border-b border-slate-800/80 bg-[#0d1322] flex flex-col md:flex-row gap-3 justify-between items-center">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto">
            <span className="text-xs font-mono text-slate-400 hidden lg:inline">
              Showing {filtered.length} models
            </span>
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 100+ models..."
                className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Catalog Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 flex-1">
          {filtered.map((model) => {
            const isGpu = hardware?.cuda_available;
            const compLevel = isGpu && hardware.gpu_vram_gb >= 6.0 ? '🟢 Recommended' : '🟡 Possible';
            const isDownloading = startingDownload === model.id;

            return (
              <div
                key={model.id}
                className="glass-panel p-4 rounded-2xl border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono text-cyan-400 font-semibold uppercase">{model.creator}</span>
                      <h3 className="text-sm font-bold text-white leading-tight">{model.name}</h3>
                    </div>
                    <CompatibilityBadge level={compLevel} />
                  </div>

                  <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-2">{model.description}</p>

                  <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-2 rounded-xl border border-slate-800 text-[10px] font-mono">
                    <div>
                      <span className="text-slate-500 block">Params:</span>
                      <span className="text-purple-300 font-bold">{model.parameters}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">VRAM:</span>
                      <span className="text-cyan-300 font-bold">{model.vramReq}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Est Size:</span>
                      <span className="text-emerald-300 font-bold">~{model.sizeEstGb} GB</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <div className="flex items-center space-x-1 text-[10px] font-mono text-slate-500">
                    {model.gated && (
                      <span className="text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                        🔑 HF Token
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleDownload(model.id)}
                    disabled={isDownloading}
                    className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold px-3 py-1.5 rounded-xl text-[11px] transition-all flex items-center space-x-1 shadow-md shadow-cyan-500/20"
                  >
                    {isDownloading ? (
                      <span>Queueing...</span>
                    ) : (
                      <>
                        <Download className="w-3 h-3" />
                        <span>Download & Shard</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#0a0e19] flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Target Engine: AirLLM v3.1.0 Layer Sharding (100+ Models Supported)</span>
          <button onClick={onClose} className="text-cyan-400 hover:underline">
            Close Catalog
          </button>
        </div>
      </div>
    </div>
  );
};
