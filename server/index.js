// シンプルなExpressサーバーでAI要約APIをラップ
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { GoogleGenAI, Type, Schema } = require('@google/genai');

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error('API_KEY is not set in .env');
  process.exit(1);
}
const ai = new GoogleGenAI({ apiKey });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    threeLineSummary: { type: Type.ARRAY, items: { type: Type.STRING } },
    fiveLineSummary: { type: Type.ARRAY, items: { type: Type.STRING } },
    detailedSummary: { type: Type.STRING },
    actionItems: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['threeLineSummary', 'fiveLineSummary', 'detailedSummary', 'actionItems'],
};

app.post('/api/summary', async (req, res) => {
  try {
    const { transcript, file } = req.body;
    let parts = [];
    let promptText = '';
    if (transcript) {
      promptText = `あなたは優秀な議事録作成アシスタントです。\n以下のテキスト（動画の字幕や会議ログ）をもとに、情報を整理してJSON形式で出力してください。\n日本語で出力してください。\n\n対象テキスト:\n${transcript}`;
      parts = [{ text: promptText }];
    } else if (file) {
      parts = [file, { text: 'あなたは優秀な議事録作成アシスタントです。提供された動画/音声ファイルの内容を分析し、情報を整理してJSON形式で出力してください。日本語で出力してください。' }];
    } else {
      return res.status(400).json({ error: 'transcript or file is required' });
    }
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts }],
      config: {
        responseMimeType: 'application/json',
        responseSchema,
        systemInstruction: 'ユーザーはビジネスパーソンや学生です。要点は明瞭かつ具体的に記述してください。',
      },
    });
    const responseText = response.text;
    if (!responseText) throw new Error('Empty response from AI');
    res.json(JSON.parse(responseText));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'AI要約APIエラー' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
