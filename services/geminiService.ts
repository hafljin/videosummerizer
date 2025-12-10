import { SummaryData } from "../types";
// YouTube字幕取得（簡易版: 外部API例）
async function fetchYoutubeTranscript(youtubeUrl: string): Promise<string> {
  // 例: https://yt.lemnoslife.com/noKey/videos?part=player&id=動画ID などのAPIや、
  // 独自サーバー/OSS利用も可。ここでは未認証API例（実運用は要注意）
  try {
    const videoIdMatch = youtubeUrl.match(/[?&]v=([\w-]{11})/) || youtubeUrl.match(/youtu\.be\/([\w-]{11})/);
    const videoId = videoIdMatch ? videoIdMatch[1] : null;
    if (!videoId) throw new Error("YouTube動画IDが取得できません");
    // 例: 字幕API（OSSや自作APIに置き換え可）
    const res = await fetch(`https://yt.lemnoslife.com/noKey/captions?videoId=${videoId}`);
    if (!res.ok) throw new Error("YouTube字幕API取得失敗");
    const data = await res.json();
    // 英語例: data.captions[0].segments.map(s => s.text).join('\n')
    // 日本語字幕がある場合はlanguageCodeで選択
    const jaCaption = data.captions.find((c: any) => c.languageCode === 'ja');
    if (!jaCaption) throw new Error("日本語字幕が見つかりません");
    return jaCaption.segments.map((s: any) => s.text).join('\n');
  } catch (e) {
    console.error("YouTube字幕取得エラー", e);
    throw e;
  }
}


// Helper to convert File to Base64 (for API送信)
async function fileToBase64(file: File): Promise<{ data: string; mimeType: string }> {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return { data: await base64EncodedDataPromise, mimeType: file.type };
}

export const generateSummary = async (input: string | File): Promise<SummaryData> => {
  try {
    let transcript = '';
    let fileData = null;
    if (typeof input === 'string') {
      const isYoutubeUrl = input.trim().startsWith('https://www.youtube.com/') || input.trim().startsWith('https://youtu.be/');
      transcript = isYoutubeUrl ? await fetchYoutubeTranscript(input.trim()) : input;
    } else {
      fileData = await fileToBase64(input);
    }

    const res = await fetch('/api/summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transcript ? { transcript } : { file: fileData }),
    });
    if (!res.ok) throw new Error('AI要約APIリクエスト失敗');
    return await res.json();
  } catch (error) {
    console.error('AI要約API Error:', error);
    throw error;
  }
};
