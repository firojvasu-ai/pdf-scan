import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export async function suggestDocumentTitle(base64Image: string): Promise<string> {
  try {
    const imageData = base64Image.split(',')[1];
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: "Analyze this image of a document. Suggest a short, professional filename (e.g., 'Invoice_April_2024') for a PDF of this document. Return only the filename without extension. If unclear, return 'Scanned_Document'." },
            { inlineData: { data: imageData, mimeType: "image/jpeg" } }
          ]
        }
      ]
    });

    return response.text || "Scanned_Document";
  } catch (error: any) {
    console.error("AI Error:", error?.message || "Unknown error");
    return "Scanned_Document";
  }
}
