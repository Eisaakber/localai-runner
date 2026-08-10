import React from 'react';
import { Compass, Sparkles, Layers, Download, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { CompatibilityBadge } from '../components/CompatibilityBadge';
import { api } from '../api/client';

interface CuratedModel {
  id: string;
  name: string;
  creator: string;
  parameters: string;
  architecture: string;
  description: string;
  vramRecommended: string;
}

const RECOMMENDED_MODELS: CuratedModel[] = [
  {
    id: 'Qwen/Qwen3-32B',
    name: 'Qwen3 32B',
    creator: 'Qwen / Alibaba',
    parameters: '32B',
    architecture: 'Qwen3',
    description: 'State-of-the-art reasoning and code synthesis model. Excellent layer sharding efficiency with AirLLM.',
    vramRecommended: '4GB+ VRAM via AirLLM'
  },
  {
    id: 'Qwen/Qwen3-235B-A22B',
    name: 'Qwen3 235B-A22B',
    creator: 'Qwen / Alibaba',
    parameters: '235B (22B Active)',
    architecture: 'MoE',
    description: 'Ultra-high-capacity Mixture-of-Experts model. Runs offloaded layer shards smoothly on single consumer GPU.',
    vramRecommended: '8GB+ VRAM via AirLLM'
  },
  {
    id: 'deepseek-ai/DeepSeek-V3',
    name: 'DeepSeek V3',
    creator: 'DeepSeek',
    parameters: '671B (37B Active)',
    architecture: 'MoE Multi-Head',
    description: 'Frontier open-weights intelligence. AirLLM streams layers directly from high-speed SSD storage.',
    vramRecommended: '8GB+ VRAM via AirLLM'
  },
  {
    id: 'meta-llama/Llama-3.1-70B-Instruct',
    name: 'Llama 3.1 70B Instruct',
    creator: 'Meta AI',
    parameters: '70B',
    architecture: 'Llama 3',
    description: 'Versatile general knowledge, conversational, and analytical benchmark leader.',
    vramRecommended: '4GB+ VRAM via AirLLM'
  },
  {
    id: 'mistralai/Mixtral-8x22B-Instruct-v0.1',
    name: 'Mixtral 8x22B Instruct',
    creator: 'Mistral AI',
    parameters: '141B',
    architecture: 'Sparse MoE',
    description: 'High-throughput sparse Mixture of Experts model offering fast specialized token generation.',
    vramRecommended: '6GB+ VRAM via AirLLM'
  },
  {
    id: 'microsoft/Phi-3-medium-4k-instruct',
    name: 'Phi-3 Medium',
    creator: 'Microsoft',
    parameters: '14B',
    architecture: 'Phi-3',
    description: 'Compact highly-curated model designed for maximum efficiency on modest desktop setups.',
    vramRecommended: '4GB VRAM via AirLLM'
  }
];

export const ExplorePage: React.FC = () => {
  const { hardware, setActivePage } = useAppStore();

  const getCompatibilityLevel = (params: string) => {
    if (!hardware?.cuda_available) return '🟠 Experimental';
    if (hardware.gpu_vram_gb >= 6.0) return '🟢 Recommended';
    return '🟡 Possible';
  };

  const handleSelectModel = async (modelId: string) => {
    try {
      await api.downloadModel(modelId);
      setActivePage('downloads');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
          <Compass className="w-8 h-8 text-purple-400" />
          <span>Explore LLM Library</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Hand-curated models tested for AirLLM v3.1.0 layer-shard offloading performance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {RECOMMENDED_MODELS.map((model) => {
          const compLevel = getCompatibilityLevel(model.parameters);
          return (
            <div
              key={model.id}
              className="glass-panel glass-panel-hover p-6 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono text-cyan-400 font-semibold uppercase">{model.creator}</span>
                    <h3 className="text-xl font-bold text-white leading-tight">{model.name}</h3>
                  </div>
                  <CompatibilityBadge level={compLevel} />
                </div>

                <p className="text-slate-400 text-xs leading-relaxed">{model.description}</p>

                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs font-mono">
                  <div>
                    <span className="text-slate-500 block">Params:</span>
                    <span className="text-purple-300 font-semibold">{model.parameters}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Required VRAM:</span>
                    <span className="text-cyan-300 font-semibold">{model.vramRecommended}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                <span className="text-xs font-mono text-slate-500">{model.id}</span>
                <button
                  onClick={() => handleSelectModel(model.id)}
                  className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download & Shard</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
