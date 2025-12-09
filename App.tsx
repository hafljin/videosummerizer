import React, { useState } from 'react';
import { Header } from './components/Header';
import { InputArea } from './components/InputArea';
import { ResultsArea } from './components/ResultsArea';
import { generateSummary } from './services/geminiService';
import { ProcessStatus, SummaryData } from './types';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<ProcessStatus>(ProcessStatus.IDLE);
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [originalText, setOriginalText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleProcess = async (input: string | File) => {
    setStatus(ProcessStatus.PROCESSING);
    
    // Set display text based on input type
    if (typeof input === 'string') {
      setOriginalText(input);
    } else {
      setOriginalText(`[ファイル分析] ${input.name} (${(input.size / 1024 / 1024).toFixed(2)}MB)`);
    }
    
    setErrorMsg('');
    setSummaryData(null);

    try {
      const data = await generateSummary(input);
      setSummaryData(data);
      setStatus(ProcessStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      setStatus(ProcessStatus.ERROR);
      setErrorMsg("分析中にエラーが発生しました。ファイルサイズが大きすぎるか、APIキーの設定を確認してください。");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Header />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Error Notification */}
        {status === ProcessStatus.ERROR && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{errorMsg}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Input */}
          <div className="lg:col-span-5 space-y-6">
            <section>
              <InputArea onProcess={handleProcess} status={status} />
            </section>
            
            <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-700 rounded-full blur-3xl -mr-16 -mt-16 opacity-50"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-pink-600 rounded-full blur-2xl -ml-10 -mb-10 opacity-30"></div>
              
              <h3 className="font-bold text-lg mb-2 relative z-10">プロのヒント 💡</h3>
              <p className="text-indigo-100 text-sm leading-relaxed relative z-10">
                YouTube動画の概要欄にある「文字起こしを表示」からテキストをコピーするか、
                <strong>動画・音声ファイルを直接アップロード</strong>すると、AIが内容を分析します。
              </p>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7">
            {summaryData ? (
              <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <ResultsArea data={summaryData} originalText={originalText} />
              </section>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white rounded-2xl border border-dashed border-slate-300 text-slate-400 p-8 text-center">
                 {status === ProcessStatus.PROCESSING ? (
                   <div className="space-y-4">
                     <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
                     <p className="font-medium text-slate-600">AIが動画の内容を分析中...</p>
                     <p className="text-xs text-slate-400">長文や動画の場合、処理に時間がかかることがあります</p>
                   </div>
                 ) : (
                   <>
                     <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                       <span className="text-3xl">✨</span>
                     </div>
                     <h3 className="text-lg font-semibold text-slate-700 mb-2">まだ結果がありません</h3>
                     <p className="text-sm max-w-xs mx-auto">
                       左側のフォームからテキストまたはファイルを入力して「AIで要約を作成」ボタンを押してください。
                     </p>
                   </>
                 )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
