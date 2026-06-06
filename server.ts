import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client to prevent crashing if GEMINI_API_KEY is not defined at startup
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set. Please configure it in your Settings > Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API endpoint to generate custom quizzes
app.post("/api/generate-quiz", async (req: Request, res: Response): Promise<void> => {
  try {
    const { topic, difficulty } = req.body;
    if (!topic) {
      res.status(400).json({ error: "Topic is required" });
      return;
    }

    const ai = getGeminiClient();
    const systemPrompt = `Bạn là chuyên gia thiết kế câu hỏi trắc nghiệm Tin học tiểu học hàng đầu Việt Nam. 
Hãy tạo đúng 3 câu đố vui trắc nghiệm phù hợp với học sinh tiểu học (mức độ: ${difficulty || "medium"}) về chủ đề: "${topic}".
Các phương án trả lời cần sinh động, vui vẻ, có kèm emoji dễ thương để thu hút trẻ nhỏ học tập.
Yêu cầu trả về cấu trúc mảng JSON chính xác theo schema đã quy định.`;

    const userPrompt = `Hãy soạn đề đố vui 3 câu bằng tiếng Việt về chủ đề: "${topic}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING, description: "Luôn đặt giá trị là 'mcq'" },
              questionText: { type: Type.STRING, description: "Câu hỏi trắc nghiệm tiếng Việt dễ thương cho bé" },
              options: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Định danh tự chọn, ví dụ: 'A', 'B', 'C', 'D'" },
                    text: { type: Type.STRING, description: "Nội dung câu trả lời kèm emoji" }
                  },
                  required: ["id", "text"]
                }
              },
              correctAnswer: { type: Type.STRING, description: "ID của đáp án đúng lý tưởng nhất, ví dụ: 'A'" },
              explanation: { type: Type.STRING, description: "Lời giải thích khoa học sư phạm siêu dễ thương từ robot mèo Mio kêu gọi bé học tập tốt hơn" }
            },
            required: ["type", "questionText", "options", "correctAnswer", "explanation"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini model.");
    }

    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Error generating quiz:", error);
    res.status(500).json({ 
      error: error.message || "Failed to generate quiz",
      fallback: true 
    });
  }
});

// API endpoint to generate movie/animated scripts
app.post("/api/generate-script", async (req: Request, res: Response): Promise<void> => {
  try {
    const { topic } = req.body;
    if (!topic) {
      res.status(400).json({ error: "Topic is required" });
      return;
    }

    const ai = getGeminiClient();
    const systemPrompt = `Bạn là đạo diễn phim hoạt hình Tin học thiếu nhi hàng đầu Việt Nam. 
Hãy viết một kịch bản phim giảng dạy ngắn chi tiết gồm đúng 2 phân cảnh dạy học sinh tiểu học về chủ đề: "${topic}".
Phim có sự xuất hiện của hai nhân vật xuyên suốt:
- Cậu bé Bi: Tò mò, hóm hỉnh, thích đặt câu hỏi.
- Robot mèo thông thái Mio (Robo-Mio): Thân thiện, chu đáo, hiểu biết rộng, giải đáp khúc mắc kèm theo lời khuyên dễ thương.
Đối thoại giữa các nhân vật bằng tiếng Việt mẫu mực, thân thiện với trẻ em.
Cung cấp trường 'image_generation_prompt' làm Prompt bằng tiếng Anh chất lượng cao để giáo viên có thể dán vào trợ lý Midjourney tạo ảnh minh họa 3D Pixar sắc nét.`;

    const userPrompt = `Hãy thiết kế kịch bản hoạt ảnh hoạt hình 2 phân cảnh cho chủ đề: "${topic}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING, description: "Tên chủ đề bài học hoạt hình" },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  scene_number: { type: Type.INTEGER, description: "Số thứ tự phân cảnh" },
                  description: { type: Type.STRING, description: "Mô tả bối cảnh hoạt họa, biểu cảm nhân vật" },
                  dialogue: { type: Type.STRING, description: "Lời đối thoại giữa Bi và Robo-Mio một cách vui vẻ" },
                  voice_over: { type: Type.STRING, description: "Tiếng thuyết minh nền sư phạm thu hút" },
                  image_generation_prompt: { type: Type.STRING, description: "Prompt tiếng Anh cho AI tạo ảnh Midjourney/Stable Diffusion vẽ hình phong cách Pixar 3D" }
                },
                required: ["scene_number", "description", "dialogue", "voice_over", "image_generation_prompt"]
              }
            }
          },
          required: ["topic", "scenes"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini model.");
    }

    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Error generating script:", error);
    res.status(500).json({ 
      error: error.message || "Failed to generate script",
      fallback: true 
    });
  }
});

// Setup static serving or Vite development middleware
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Tin Học Hoạt Hình AI] Full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
