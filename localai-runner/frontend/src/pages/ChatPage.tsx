import React, { useState } from 'react';
import { MessageSquare, Send, Square, Bot, User, Cpu, Zap, SlidersHorizontal, AlertCircle } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { api } from '../api/client';
import { ChatMessage } from '../types';

export const ChatPage: React.FC = () => {
  const { modelStatus, metrics } = useAppStore();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'assistant',
      text: 'Hello! I am your local AI assistant running via AirLLM. Send a prompt to begin local inference on your hardware.',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [maxTokens, setMaxTokens] = useState(128);
  const [temperature, setTemperature] = useState(0.7);

  const isModelRunning = modelStatus?.status === 'RUNNING';

  const handleSend = async () => {
    if (!inputPrompt.trim() || generating) return;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputPrompt.trim(),
      timestamp: new Date().toLocaleTimeString()
    };
    setMessages((prev) => [...prev, userMsg]);
    const currentPrompt = inputPrompt.trim();
    setInputPrompt('');
    setGenerating(true);

    try {
      const res = await api.sendChat(currentPrompt, maxTokens, temperature);
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: res.data.response,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'system',
        text: `Error: ${err.response?.data?.detail || err.message || 'Inference failed.'}`,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setGenerating(false);
    }
  };

  const handleStop = async () => {
    try {
      await api.stopChat();
      setGenerating(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 h-[calc(100vh-4rem)] flex flex-col max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div className="flex items-center space-x-3">
          <MessageSquare className="w-6 h-6 text-cyan-400" />
          <h1 className="text-xl font-bold text-white">Local Inference Chat</h1>
        </div>

        {/* Real-time Ticker */}
        <div className="flex items-center space-x-4 text-xs font-mono bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl">
          <div className="flex items-center space-x-1.5 text-cyan-400">
            <Zap className="w-3.5 h-3.5" />
            <span>VRAM: {metrics?.vram_used_gb || 0} / {metrics?.vram_total_gb || 0} GB</span>
          </div>
          <div className="flex items-center space-x-1.5 text-purple-400">
            <Cpu className="w-3.5 h-3.5" />
            <span>RAM: {metrics?.ram_used_gb || 0} / {metrics?.ram_total_gb || 0} GB</span>
          </div>
        </div>
      </div>

      {/* Model Not Loaded Warning */}
      {!isModelRunning && (
        <div className="p-4 mb-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>No AirLLM model is active in memory. Load a model to start generating responses.</span>
          </div>
        </div>
      )}

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start space-x-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div
              className={`max-w-2xl rounded-2xl p-4 text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-slate-950 font-medium'
                  : msg.sender === 'system'
                  ? 'bg-rose-500/10 border border-rose-500/30 text-rose-300 font-mono text-xs'
                  : 'glass-panel border-slate-800 text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-1 text-[10px] opacity-70 font-mono">
                <span>{msg.sender.toUpperCase()}</span>
                <span>{msg.timestamp}</span>
              </div>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
            {msg.sender === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center flex-shrink-0 mt-1">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {generating && (
          <div className="flex items-center space-x-3 text-cyan-400 font-mono text-xs animate-pulse p-2">
            <Bot className="w-4 h-4" />
            <span>AirLLM generating tokens layer-by-layer...</span>
          </div>
        )}
      </div>

      {/* Input controls & settings */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center space-x-4 text-xs font-mono text-slate-400 border-b border-slate-800 pb-2">
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Max New Tokens:</span>
            <input
              type="number"
              value={maxTokens}
              onChange={(e) => setMaxTokens(parseInt(e.target.value) || 64)}
              className="w-16 bg-slate-900 border border-slate-700 px-2 py-0.5 rounded text-white text-center"
            />
          </div>
          <div className="flex items-center space-x-2">
            <span>Temperature:</span>
            <input
              type="number"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value) || 0.7)}
              className="w-16 bg-slate-900 border border-slate-700 px-2 py-0.5 rounded text-white text-center"
            />
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <textarea
            rows={2}
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={isModelRunning ? 'Type your prompt here... (Shift+Enter for newline)' : 'Load an AirLLM model first...'}
            disabled={!isModelRunning || generating}
            className="flex-1 bg-slate-900 border border-slate-700/80 focus:border-cyan-500 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none resize-none"
          />

          {generating ? (
            <button
              onClick={handleStop}
              className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 p-3 rounded-xl transition-all"
              title="Stop Generation"
            >
              <Square className="w-5 h-5 fill-rose-300" />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!isModelRunning || !inputPrompt.trim()}
              className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-bold p-3.5 rounded-xl transition-all shadow-lg shadow-cyan-500/20"
            >
              <Send className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
