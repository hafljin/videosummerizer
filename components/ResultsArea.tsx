import React, { useState } from 'react';
import { SummaryData, SummaryType } from '../types';
import { CheckCircle2, List, AlignLeft, FileText, CheckSquare, Copy } from 'lucide-react';

interface ResultsAreaProps {
  data: SummaryData;
  originalText: string;
}

export const ResultsArea: React.FC<ResultsAreaProps> = ({ data, originalText }) => {
  const [activeTab, setActiveTab] = useState<SummaryType>('3-line');
  const [copied, setCopied] = useState(false);

  const tabs: { id: SummaryType; label: string; icon: React.ReactNode }[] = [
    { id: '3-line', label: '3行要約', icon: <List className="w-4 h-4" /> },
    { id: '5-line', label: '5行要約', icon: <AlignLeft className="w-4 h-4" /> },
    { id: 'detail', label: '詳細議事録', icon: <FileText className="w-4 h-4" /> },
    { id: 'action', label: 'アクション', icon: <CheckSquare className="w-4 h-4" /> },
  ];

  const handleCopy = () => {
    let content = '';
    switch (activeTab) {
      case '3-line':
        content = data.threeLineSummary.map(l => `・${l}`).join('\n');
        break;
      case '5-line':
        content = data.fiveLineSummary.map(l => `・${l}`).join('\n');
        break;
      case 'detail':
        content = data.detailedSummary;
        break;
      case 'action':
        content = data.actionItems.map(l => `・${l}`).join('\n');
        break;
    }
    
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col h-full min-h-[400px]">
      <div className="border-b border-slate-200">
        <div className="flex overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center gap-2 px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2
                ${activeTab === tab.id 
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}
              `}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 flex-1 bg-slate-50/30 overflow-y-auto">
        <div className="max-w-none prose prose-slate prose-sm">
          {activeTab === '3-line' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs">要点</span>
                超短縮まとめ
              </h3>
              <ul className="space-y-3">
                {data.threeLineSummary.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="text-slate-700 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === '5-line' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs">詳細</span>
                ポイント5選
              </h3>
              <ul className="space-y-3">
                {data.fiveLineSummary.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-700 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'detail' && (
            <div>
              <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm whitespace-pre-wrap leading-relaxed text-slate-700">
                {data.detailedSummary}
              </div>
            </div>
          )}

          {activeTab === 'action' && (
            <div className="space-y-4">
               <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs">To-Do</span>
                ネクストアクション
              </h3>
              {data.actionItems.length > 0 ? (
                <ul className="grid grid-cols-1 gap-3">
                  {data.actionItems.map((item, i) => (
                    <li key={i} className="flex items-center gap-3 bg-white p-4 rounded-xl border-l-4 border-orange-400 shadow-sm hover:shadow-md transition-shadow">
                      <input type="checkbox" className="w-5 h-5 rounded border-slate-300 text-orange-500 focus:ring-orange-500" />
                      <span className="text-slate-800 font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
                  アクションアイテムは見つかりませんでした
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-slate-200 bg-white flex justify-end">
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          {copied ? (
             <>
               <CheckCircle2 className="w-4 h-4" />
               コピーしました
             </>
          ) : (
             <>
               <Copy className="w-4 h-4" />
               内容をコピー
             </>
          )}
        </button>
      </div>
    </div>
  );
};
