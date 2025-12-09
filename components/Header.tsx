import React from 'react';
import { Bot, Youtube } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">VideoSummarizer AI</h1>
            <p className="text-xs text-slate-500 font-medium">1分で動画の内容を把握</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center space-x-2 text-sm text-slate-500">
          <Youtube className="w-4 h-4 text-red-500" />
          <span>YouTube対応 (字幕貼り付け)</span>
        </div>
      </div>
    </header>
  );
};
