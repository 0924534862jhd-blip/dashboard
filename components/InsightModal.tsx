import React from 'react';
import { X, Sparkles, Leaf, Bot } from 'lucide-react';

interface InsightModalProps {
  isOpen: boolean;
  isLoading: boolean;
  content: string;
  onClose: () => void;
}

const InsightModal: React.FC<InsightModalProps> = ({ isOpen, isLoading, content, onClose }) => {
  if (!isOpen) return null;

  // Simple Markdown Parser for Bold text (**text**)
  const renderContent = (text: string) => {
    return text.split('\n').map((line, index) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={index} className="mb-2 text-slate-700 leading-relaxed">
          {parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={i} className="text-emerald-800 font-bold">{part.slice(2, -2)}</strong>;
            }
            return part;
          })}
        </p>
      );
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={!isLoading ? onClose : undefined}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in duration-300">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-4 border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Sparkles className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">AI Eco-Analyst</h3>
              <p className="text-xs text-emerald-600 font-medium">Powered by Gemini 2.5</p>
            </div>
          </div>
          {!isLoading && (
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/50 rounded-full transition-colors text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar bg-white">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin"></div>
                <Bot className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-emerald-500 animate-pulse" />
              </div>
              <p className="text-slate-500 font-medium animate-pulse">Analyzing patterns & calculating impact...</p>
            </div>
          ) : (
            <div className="prose prose-emerald max-w-none">
              {renderContent(content)}
              
              <div className="mt-6 p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-start space-x-3">
                 <Leaf className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                 <p className="text-sm text-emerald-800 italic">
                   "Small changes in daily habits can lead to massive environmental savings over time."
                 </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 bg-white border border-slate-200 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default InsightModal;