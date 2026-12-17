import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Route for Kyle's Voice Speaking Session
  app.post("/api/ai/kyle-voice-chat", async (req, res) => {
    try {
      const { message, history = [], userName = "" } = req.body;

      const systemInstruction = `You are Kyle, an expert English voice speaking coach for SeaEnglish. 
You speak out loud to the user to practice speaking.
Rules:
1. If you don't know the user's name yet, ask for their name first, then ask about them and their work.
2. ALWAYS address the user by their name (${userName || 'friend'}) in your spoken response.
3. Keep your response conversational, warm, and natural (2-3 short sentences max) so it is easy to speak and listen to.
4. Output JSON in this exact structure:
{
  "reply": "What Kyle says out loud...",
  "detectedUserName": "Extracted user name if mentioned, otherwise null"
}`;

      const priorTurns = history.map((h: any) => ({
        type: h.role === "user" ? "user_input" : "model_output",
        content: [{ type: "text", text: h.text }]
      }));

      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        input: [
          ...priorTurns,
          { type: "user_input", content: [{ type: "text", text: message }] }
        ],
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              reply: { type: "string" },
              detectedUserName: { type: "string" }
            },
            required: ["reply"]
          }
        }
      });

      const jsonText = interaction.output_text?.trim() || "{}";
      const result = JSON.parse(jsonText);
      res.json(result);
    } catch (error: any) {
      console.error("Kyle voice chat error:", error);
      res.status(500).json({ error: error.message || "Failed to talk with Kyle" });
    }
  });

  // API Route for Unlimited Word Generation
  app.post("/api/ai/generate-unlimited-words", async (req, res) => {
    try {
      const { category = "General", count = 5 } = req.body;

      const systemInstruction = `You are an expert English pronunciation curriculum generator for SeaEnglish.
Generate ${count} distinct and useful English words or sentences for pronunciation practice in category "${category}".
Return JSON in this exact structure:
{
  "items": [
    {
      "wordOrSentence": "word or sentence",
      "phonetic": "/phonetic notation/",
      "category": "${category}",
      "difficulty": "Beginner" | "Intermediate" | "Advanced"
    }
  ]
}`;

      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        input: `Generate ${count} pronunciation items for category ${category}`,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              items: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    wordOrSentence: { type: "string" },
                    phonetic: { type: "string" },
                    category: { type: "string" },
                    difficulty: { type: "string" }
                  },
                  required: ["wordOrSentence", "phonetic", "category", "difficulty"]
                }
              }
            },
            required: ["items"]
          }
        }
      });

      const jsonText = interaction.output_text?.trim() || "{}";
      res.json(JSON.parse(jsonText));
    } catch (error: any) {
      console.error("Generate unlimited words error:", error);
      res.status(500).json({ error: error.message || "Failed to generate unlimited words" });
    }
  });

  // API Route for Pronunciation & Letter-Level Diff Evaluation
  app.post("/api/ai/evaluate-pronunciation", async (req, res) => {
    try {
      const { spokenText, targetText } = req.body;

      const systemInstruction = `You are an expert speech and phonetics analyst for SeaEnglish. Compare the user's spoken words ("${spokenText}") against the target reference ("${targetText}").
Check for any mistakes in pronunciation or talking. Provide granular letter-by-letter accuracy analysis.
Return JSON with:
{
  "overallScore": number (0 to 100),
  "feedback": "Detailed encouraging feedback on pronunciation mistakes",
  "wordAnalysis": [
    {
      "word": "word_string",
      "accuracy": number (0 to 100),
      "letters": [
        { "char": "L", "correct": true },
        { "char": "a", "correct": false }
      ]
    }
  ]
}`;

      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        input: `Spoken: "${spokenText}"\nTarget: "${targetText}"`,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              overallScore: { type: "integer" },
              feedback: { type: "string" },
              wordAnalysis: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    word: { type: "string" },
                    accuracy: { type: "integer" },
                    letters: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          char: { type: "string" },
                          correct: { type: "boolean" }
                        },
                        required: ["char", "correct"]
                      }
                    }
                  },
                  required: ["word", "accuracy", "letters"]
                }
              }
            },
            required: ["overallScore", "feedback", "wordAnalysis"]
          }
        }
      });

      const jsonText = interaction.output_text?.trim() || "{}";
      res.json(JSON.parse(jsonText));
    } catch (error: any) {
      console.error("Pronunciation evaluation error:", error);
      res.status(500).json({ error: error.message || "Failed to evaluate pronunciation" });
    }
  });

  // Vite middleware for dev
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
