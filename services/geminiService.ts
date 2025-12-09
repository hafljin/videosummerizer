import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SummaryData } from "../types";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    threeLineSummary: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "動画の内容を簡潔にまとめた3行の要約",
    },
    fiveLineSummary: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "動画の主要なポイントを網羅した5行の要約",
    },
    detailedSummary: {
      type: Type.STRING,
      description: "動画全体の詳細な議事録・要約（マークダウン形式）",
    },
    actionItems: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "動画から抽出された具体的なアクションアイテムやタスク",
    },
  },
  required: ["threeLineSummary", "fiveLineSummary", "detailedSummary", "actionItems"],
};

// Helper to convert File to Base64
async function fileToGenerativePart(file: File): Promise<{ inlineData: { data: string; mimeType: string } }> {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
}

export const generateSummary = async (input: string | File): Promise<SummaryData> => {
  if (!apiKey) {
    throw new Error("API Key is missing via process.env.API_KEY");
  }

  try {
    let parts: any[] = [];
    let promptText = "";

    if (typeof input === 'string') {
      // Text input case
      promptText = `あなたは優秀な議事録作成アシスタントです。
以下のテキスト（動画の字幕や会議ログ）をもとに、情報を整理してJSON形式で出力してください。
日本語で出力してください。

対象テキスト:
${input}`;
      parts = [{ text: promptText }];
    } else {
      // File input case (Video/Audio)
      const filePart = await fileToGenerativePart(input);
      promptText = `あなたは優秀な議事録作成アシスタントです。
提供された動画/音声ファイルの内容を分析し、情報を整理してJSON形式で出力してください。
日本語で出力してください。`;
      parts = [filePart, { text: promptText }];
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: parts
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "ユーザーはビジネスパーソンや学生です。要点は明瞭かつ具体的に記述してください。",
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response from AI");
    }

    return JSON.parse(responseText) as SummaryData;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
