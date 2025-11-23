import { GoogleGenAI } from "@google/genai";
import { ArtStyle } from "../types";

// Helper to remove the data URL prefix (e.g., "data:image/png;base64,")
const stripBase64Prefix = (base64: string): string => {
  return base64.split(',')[1] || base64;
};

// Helper to get mime type
const getMimeType = (base64: string): string => {
  return base64.split(';')[0].split(':')[1] || 'image/jpeg';
}

export const generateInkPainting = async (
  base64Image: string,
  style: ArtStyle
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set the API_KEY environment variable.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Clean the base64 string
  const imageBytes = stripBase64Prefix(base64Image);
  const mimeType = getMimeType(base64Image);

  // Construct a prompt that enforces the "Pomo" (Splashed Ink) style
  // and strictly prohibits "Gongbi" (Meticulous/Detailed) style.
  let styleDescription = "";
  
  switch (style) {
    case ArtStyle.CLASSIC_INK:
      styleDescription = "traditional monochrome Chinese ink wash painting, heavy black ink splashes, stark contrast, misty mountains atmosphere, rough rice paper texture.";
      break;
    case ArtStyle.COLOR_SPLASH:
      styleDescription = "Zhang Daqian style splashed color landscape, vibrant mineral blue and green and crimson ink washes mixed with heavy black ink, dreamlike, ethereal.";
      break;
    case ArtStyle.ABSTRACT_ZEN:
      styleDescription = "Minimalist Zen art, extremely abstract, very few strokes, large areas of empty space (Liu Bai), sudden aggressive splashes of ink, emotional expression over form.";
      break;
  }

  const prompt = `
    Transform this image into a majestic Chinese 'Splashed Ink' (Pomo) watercolor painting.
    
    CRITICAL ARTISTIC DIRECTION (Xieyi over Gongbi):
    1. Style: ${styleDescription}
    2. Technique: Wet-on-wet ink application, spontaneous brushwork, spreading ink pools.
    3. Abstraction: High. Focus on the 'spirit' (Shen) rather than the 'form' (Xing). The result should look like ink spilled on paper.
    
    STRICT PROHIBITIONS (Anti-Gongbi):
    - NO 'Gongbi' style (Do not make it meticulous, tidy, or fine-lined).
    - NO thin, precise outlines around objects.
    - NO photorealism or realistic textures.
    - NO defined borders. 
    - The image must NOT look like a colored drawing or a cartoon. 
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: imageBytes
            }
          },
          {
            text: prompt
          }
        ]
      },
      config: {
        temperature: 1.0, // Increased creativity for more abstract results
      }
    });

    // Parse response for image
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("The spirit of the ink was lost (No image returned from API).");

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    throw new Error(error.message || "Failed to generate painting.");
  }
};