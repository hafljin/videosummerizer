import React, { useState, useRef } from 'react';
import { Sparkles, FileText, ClipboardPaste, UploadCloud, Video, Mic } from 'lucide-react';
import { ProcessStatus } from '../types';

interface InputAreaProps {
  onProcess: (input: string | File) => void;
  status: ProcessStatus;
}

type InputMode = 'text' | 'file';

export const InputArea: React.FC<InputAreaProps> = ({ onProcess, status }) => {
  const [mode, setMode] = useState<InputMode>('text');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const isYoutubeUrl = youtubeUrl.trim().startsWith('https://www.youtube.com/') || youtubeUrl.trim().startsWith('https://youtu.be/');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'text') {
      if (isYoutubeUrl) {
        onProcess(youtubeUrl.trim());
      } else if (text.trim()) {
        onProcess(text);
      }
    } else if (mode === 'file' && file) {
      onProcess(file);
    }
  };

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setText(clipboardText);
    } catch (err) {
      console.error('Failed to read clipboard contents: ', err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const isProcessing = status === ProcessStatus.PROCESSING;
  const isReady = mode === 'text' ? (!!text.trim() || isYoutubeUrl) : !!file;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setMode('text')}
          className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
            mode === 'text' ? 'bg-slate-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          テキスト入力
        </button>
        <button
          onClick={() => setMode('file')}
          className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
            mode === 'file' ? 'bg-slate-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          ファイルアップロード
        </button>
      </div>

      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          {mode === 'text' ? (
            <>
              <FileText className="w-5 h-5 text-indigo-600" />
              議事録・字幕データの入力
            </>
          ) : (
            <>
              <Video className="w-5 h-5 text-indigo-600" />
              動画・音声ファイルの分析
            </>
          )}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {mode === 'text' 
            ? 'YouTubeの文字起こしや、会議のログテキストを貼り付けてください。'
            : '会議の録画データ(mp4)や録音データ(mp3)を直接アップロードして解析します。'
          }
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-6">
        {mode === 'text' ? (
          <>
            <div className="mb-4">
              <input
                type="text"
                value={youtubeUrl}
                onChange={e => setYoutubeUrl(e.target.value)}
                placeholder="YouTube動画のURLを入力してください"
                className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm mb-2"
                disabled={isProcessing}
              />
              {youtubeUrl && !isYoutubeUrl && (
                <p className="text-xs text-red-500">有効なYouTube URLを入力してください</p>
              )}
            </div>
            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="ここにテキストを貼り付けてください..."
                className="w-full h-48 p-4 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none text-sm leading-relaxed placeholder:text-slate-400"
                disabled={isProcessing}
              />
              {!text && (
                <button
                  type="button"
                  onClick={handlePaste}
                  className="absolute top-4 right-4 text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors flex items-center gap-1"
                >
                  <ClipboardPaste className="w-3 h-3" />
                  貼り付け
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="h-48 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 flex flex-col items-center justify-center hover:bg-slate-100 transition-colors relative">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="video/*,audio/*"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              disabled={isProcessing}
            />
            {file ? (
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  {file.type.startsWith('video') ? <Video className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </div>
                <p className="text-sm font-medium text-slate-800 truncate max-w-xs">{file.name}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="mt-3 text-xs text-red-500 hover:text-red-700 font-medium z-10 relative"
                  disabled={isProcessing}
                >
                  削除して選び直す
                </button>
              </div>
            ) : (
              <div className="text-center pointer-events-none">
                <UploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-600">
                  クリックしてファイルを選択
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  MP4, MOV, MP3, WAVなど
                </p>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={!isReady || isProcessing}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all shadow-md
              ${!isReady || isProcessing 
                ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'}
            `}
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>分析中...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>AIで要約を作成</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
