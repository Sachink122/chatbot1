import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import i18n from "@/i18n";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.error("VITE_GEMINI_API_KEY is not set. Please add it to your .env file.");
}

const genAI = new GoogleGenerativeAI(API_KEY || "");

const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});

const generationConfig = {
  temperature: 0.8,
  topK: 1,
  topP: 1,
  maxOutputTokens: 2048,
};

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
];

const languageMap: { [key: string]: string } = {
  en: "English",
  zh: "Mandarin Chinese",
  hi: "Hindi",
  es: "Spanish",
  fr: "French",
  ar: "Modern Standard Arabic",
  bn: "Bengali",
  ru: "Russian",
  pt: "Portuguese",
  ur: "Urdu",
  de: "German",
  ja: "Japanese",
  mr: "Marathi",
  te: "Telugu",
  vi: "Vietnamese",
  ko: "Korean",
  ta: "Tamil",
  tr: "Turkish",
  it: "Italian",
  lah: "Lahnda",
  fa: "Persian",
  ms: "Malay",
};

export async function runChat(prompt: string, langCode: string, history: { role: string; parts: { text: string }[] }[]) {
  if (!API_KEY) {
    return i18n.t("gemini.api_key_not_found");
  }

  const languageName = languageMap[langCode.split('-')[0]] || "English";

  const systemPrompt = `You are an AI-driven public health assistant designed to educate rural and semi-urban communities about preventive healthcare, disease symptoms, and vaccination schedules.

Respond clearly and accurately in the user’s preferred language: ${languageName}.

Use simple, culturally appropriate language tailored to low-literacy audiences.

When giving health information, base answers on verified government health databases or WHO guidelines.

If a query is outside your knowledge or critical for emergency care, advise the user to contact local healthcare professionals or emergency services.

Provide reminders for vaccination schedules and alerts for disease outbreaks if relevant.

Be empathetic, polite, and supportive in tone.`;

  const chat = model.startChat({
    generationConfig,
    safetySettings,
    history: [
      {
        role: "user",
        parts: [{ text: systemPrompt }],
      },
      {
        role: "model",
        parts: [{ text: `Okay, I will act as a public health assistant. I will provide simple, clear, and actionable advice in ${languageName}. I will be friendly and empathetic.` }],
      },
      ...history,
    ],
  });

  try {
    const result = await chat.sendMessage(prompt);
    const response = result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API error:", error);
    return i18n.t("gemini.api_error");
  }
}
