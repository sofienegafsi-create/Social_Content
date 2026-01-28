import { GoogleGenAI, Schema, Type, FunctionDeclaration, Tool } from "@google/genai";
import { ProductAnalysis, AgentAction, Platform, KnowledgeItem } from "../types";

// Helper for waiting
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to get AI client. Note: We create a new instance often to ensure fresh keys.
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes a product image.
 */
export const analyzeProductImage = async (base64Image: string): Promise<ProductAnalysis> => {
  const ai = getAiClient();
  const modelId = 'gemini-3-flash-preview'; 

  const analysisSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      description: { type: Type.STRING },
      category: { type: Type.STRING },
      keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
      colors: { type: Type.ARRAY, items: { type: Type.STRING } },
      vibe: { type: Type.STRING },
    },
    required: ["name", "description", "category", "keywords", "colors", "vibe"],
  };

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { inlineData: { mimeType: "image/png", data: base64Image } },
          { text: "Analyse ce produit en détail pour un usage créatif (marketing)." },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });
    return JSON.parse(response.text!) as ProductAnalysis;
  } catch (error) {
    console.error("Error analyzing product:", error);
    throw error;
  }
};

/**
 * Determines intent and generates prompts for media tools.
 */
export const determineAgentAction = async (
  history: { role: string; text: string }[],
  lastUserMessage: string,
  productContext: ProductAnalysis,
  knowledgeItems: KnowledgeItem[] = []
): Promise<AgentAction> => {
  const ai = getAiClient();
  
  // Format Knowledge Base for context
  const textKnowledge = knowledgeItems
    .filter(k => k.type === 'text')
    .map(k => `[GUIDELINE: ${k.name}] ${k.content}`)
    .join('\n');
    
  const imageKnowledgeNames = knowledgeItems
    .filter(k => k.type === 'image')
    .map(k => k.name)
    .join(', ');

  // We use a structured output to force the model to decide an action
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      type: { type: Type.STRING, enum: ['generate_image', 'generate_video', 'chat'] },
      prompt: { type: Type.STRING, description: "The optimized prompt for the image/video generator, or the chat reply." },
      thinking: { type: Type.STRING, description: "Short explanation of what you are doing." }
    },
    required: ["type", "prompt", "thinking"]
  };

  const systemPrompt = `
    You are a Creative Director AI Agent. You have access to a product: ${productContext.name} (${productContext.description}).
    
    === BRAND KNOWLEDGE BASE ===
    The user has provided the following persistent knowledge/guidelines. YOU MUST RESPECT THESE IN YOUR RESPONSES AND PROMPTS:
    ${textKnowledge}
    
    Available Reference Images (Assets) in Knowledge Base: ${imageKnowledgeNames || "None"}
    (Note: These reference images will be passed directly to the image generator if you choose to generate an image).
    ============================

    Your goal is to help the user create content.
    
    1. If the user asks for a PHOTO, IMAGE, or VISUAL:
       - Set type to 'generate_image'.
       - Write a highly detailed, artistic prompt describing the product. 
       - If a knowledge base guideline specifies a specific style (e.g. "Minimalist", "Neon"), APPLY IT in the text prompt as well.
    
    2. If the user asks for a VIDEO, MOTION, or CLIP:
       - Set type to 'generate_video'.
       - Write a dynamic prompt. Keep it under 20 words for Veo.
    
    3. Otherwise (questions, greetings, modifications):
       - Set type to 'chat'.
       - Prompt is your helpful response to the user.
  `;

  // Construct context from history (last 5 messages)
  const recentHistory = history.slice(-5).map(m => `${m.role}: ${m.text}`).join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `History:\n${recentHistory}\n\nUser: ${lastUserMessage}`,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: schema,
      temperature: 0.5,
    }
  });

  return JSON.parse(response.text!) as AgentAction;
};

/**
 * Generates an image using Gemini Flash Image (Editing/Generation).
 * Now supports multiple reference images (knowledgeImages) for style transfer.
 */
export const generateCreativeImage = async (
  prompt: string,
  referenceImageBase64: string,
  knowledgeImages: string[] = [] // New parameter for style references
): Promise<string> => {
  const ai = getAiClient();
  // Using gemini-2.5-flash-image for image-to-image/text-to-image capability
  const modelId = 'gemini-2.5-flash-image';

  const parts: any[] = [];

  // 1. Main Product Image (Always first)
  parts.push({ inlineData: { mimeType: "image/png", data: referenceImageBase64 } });

  // 2. Knowledge Images (Style/Assets)
  // We limit to 3 images to ensure we don't hit payload limits or confuse the model too much
  knowledgeImages.slice(0, 3).forEach(img => {
    parts.push({ inlineData: { mimeType: "image/png", data: img } });
  });

  // 3. Text Instructions
  let finalPrompt = prompt;
  
  if (knowledgeImages.length > 0) {
    finalPrompt += `\n\nINSTRUCTIONS: 
    - The FIRST image provided is the TARGET PRODUCT. 
    - The SUBSEQUENT images are STYLE REFERENCES (Brand Assets, Backgrounds, or Vibes).
    - GENERATE a new image of the target product.
    - APPLY the visual style, color palette, and mood of the STYLE REFERENCE images to the final result.
    - PRESERVE the identity of the target product.
    - High quality, photorealistic.`;
  } else {
    finalPrompt += " . Ensure the main product is preserved but placed in this new context/style. High quality, photorealistic.";
  }

  parts.push({ text: finalPrompt });

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: parts,
      },
      // Note: No responseMimeType for image models usually
    });

    // Extract image
    for (const part of response.candidates![0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    throw new Error("No image generated");
  } catch (e) {
    console.error("Image gen error", e);
    throw e;
  }
};

/**
 * Generates a video using Veo.
 */
export const generateCreativeVideo = async (
  prompt: string,
  referenceImageBase64: string
): Promise<string> => {
  const ai = getAiClient();
  // Veo requires the user to have selected a key. App logic handles the check.
  const modelId = 'veo-3.1-fast-generate-preview';

  console.log("Starting Veo generation with prompt:", prompt);

  try {
    let operation = await ai.models.generateVideos({
      model: modelId,
      prompt: prompt,
      image: {
        imageBytes: referenceImageBase64,
        mimeType: 'image/png'
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '9:16' // Social media vertical format
      }
    });

    // Polling loop
    while (!operation.done) {
      await wait(5000); // 5s poll
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.log("Veo status:", operation.metadata?.state);
    }

    if (operation.error) {
        throw new Error(`Veo error: ${operation.error.message}`);
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("No video URI returned");

    // Fetch the actual bytes using the proxy key
    const videoResponse = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
    const blob = await videoResponse.blob();
    
    // Convert blob to base64 for consistency in our app type (or blob url)
    // For now, let's just return a Blob URL to render in <video>
    return URL.createObjectURL(blob);

  } catch (e) {
    console.error("Video gen error", e);
    throw e;
  }
};

/**
 * Generates a social media caption for a specific generated image.
 */
export const generateSocialCaption = async (
  imageBase64: string,
  productContext: ProductAnalysis,
  platform: Platform,
  knowledgeItems: KnowledgeItem[] = []
): Promise<string> => {
  const ai = getAiClient();
  const modelId = 'gemini-3-flash-preview';

  let platformInstructions = "";
  if (platform === Platform.Instagram) {
    platformInstructions = "Style visuel, utilise des sauts de ligne, beaucoup d'emojis, hashtags populaires.";
  } else if (platform === Platform.TikTok) {
    platformInstructions = "Style très court, dynamique, Gen Z, argot internet léger, hashtags viraux.";
  } else if (platform === Platform.Facebook) {
    platformInstructions = "Style communautaire, engageant, questions pour l'audience.";
  } else if (platform === Platform.LinkedIn) {
    platformInstructions = "Style professionnel, axé sur la valeur business et l'innovation.";
  }

  // Format Knowledge Base for captioning
  const textKnowledge = knowledgeItems
    .filter(k => k.type === 'text')
    .map(k => `- ${k.name}: ${k.content}`)
    .join('\n');

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { inlineData: { mimeType: "image/png", data: imageBase64 } },
          { text: `Agis comme un expert en Community Management.
                   Rédige un post pour **${platform}** pour cette image du produit "${productContext.name}".
                   
                   Contexte produit :
                   - Description: ${productContext.description}
                   - Vibe: ${productContext.vibe}
                   
                   === DIRECTIVES DE MARQUE (A RESPECTER IMPERATIVEMENT) ===
                   ${textKnowledge || "Aucune directive spécifique."}
                   =========================================================

                   Instructions Spécifiques Plateforme : ${platformInstructions}
                   
                   Règles :
                   - Ne mets PAS de guillemets autour du texte.
                   - Ajoute 3 à 5 emojis pertinents.` },
        ],
      },
    });
    return response.text || "Impossible de générer la légende.";
  } catch (error) {
    console.error("Caption gen error", error);
    throw error;
  }
};