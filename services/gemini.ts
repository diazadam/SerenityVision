
import { GoogleGenAI, Type } from "@google/genai";
import { DesignOptions, SlopeAnalysis, ProjectSpecs, TimeOfDay } from "../types";

// Initialize the Gemini API client
// Note: API_KEY is grabbed from env, but for Veo we might need to re-instantiate after selection.
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Analyzes the terrain of the uploaded image for slope, grade, and retention needs.
 */
export const analyzeTerrain = async (base64Image: string): Promise<SlopeAnalysis> => {
  if (!apiKey) throw new Error("API Key not found");

  const cleanBase64 = base64Image.split(',')[1] || base64Image;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: `Analyze the topography and terrain in this backyard image for a swimming pool construction project. 
            
            1. Detect if there is a slope.
            2. Determine the "gradeDifficulty" (Low, Medium, High).
            3. Identify the DIRECTION of the slope (e.g., "Slopes down from left to right", "Steep drop-off in background", "Uphill grade").
            4. Determine exactly WHERE a retaining wall would be needed to flatten the area for a pool (e.g., "Along the rear fence line", "Curved wall on the left bank", "Tiered walls in foreground").
            
            Return ONLY a JSON object with this structure:
            {
              "hasSlope": boolean,
              "gradeDifficulty": "Low" | "Medium" | "High",
              "description": "A 1-sentence description of the terrain.",
              "recommendation": "A 1-sentence engineering recommendation.",
              "slopeDirection": "Short string describing slope direction",
              "wallLocation": "Short string describing specific location for retaining wall (or 'None')"
            }`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (!text) throw new Error("No analysis returned");
    return JSON.parse(text) as SlopeAnalysis;
  } catch (error) {
    console.error("Terrain Analysis Error:", error);
    return {
      hasSlope: false,
      gradeDifficulty: 'Low',
      description: "Could not analyze terrain automatically.",
      recommendation: "Proceed with standard site survey.",
      slopeDirection: "Unknown",
      wallLocation: "None"
    };
  }
};

/**
 * Generates a project estimation report (text/json) based on analysis and options.
 */
export const generateProjectSpecs = async (
    analysis: SlopeAnalysis | null,
    options: DesignOptions
): Promise<ProjectSpecs> => {
    if (!apiKey) throw new Error("API Key not found");

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                text: `You are a senior pool construction estimator. Based on these parameters, estimate the project scope.
                
                Terrain Difficulty: ${analysis?.gradeDifficulty || 'Low'}
                Slope Issue: ${analysis?.hasSlope ? 'Yes' : 'No'}
                Slope Details: ${analysis?.slopeDirection || 'Flat'}
                Required Wall Location: ${analysis?.wallLocation || 'None'}
                
                Pool Shape: ${options.shape}
                Style: ${options.style}
                Interior Finish: ${options.poolFinish}
                Decking: ${options.deckColor} ${options.deckMaterial}
                Features: ${options.waterFeatures.join(', ')}
                Hardscape: ${options.hardscape.join(', ')}
                
                Provide a realistic cost estimate range (USD), timeline, and construction notes.
                
                Return ONLY a JSON object with this structure:
                {
                    "costEstimate": "$XX,XXX - $XX,XXX",
                    "timeline": "X-Y weeks",
                    "constructionNotes": ["Note 1", "Note 2", "Note 3"],
                    "difficultyRating": number (1-10)
                }`
            },
            config: {
                responseMimeType: "application/json",
            }
        });

        const text = response.text;
        if (!text) throw new Error("No specs returned");
        return JSON.parse(text) as ProjectSpecs;
    } catch (error) {
        console.error("Spec Generation Error:", error);
        return {
            costEstimate: "$50,000 - $100,000",
            timeline: "8-12 weeks",
            constructionNotes: ["Standard excavation", "Standard plumbing"],
            difficultyRating: 5
        };
    }
};

/**
 * Generates the final visualization using the image editing/generation model.
 */
export const generatePoolVisualization = async (
  base64Image: string, 
  options: DesignOptions,
  analysis: SlopeAnalysis | null
): Promise<string> => {
  if (!apiKey) throw new Error("API Key not found");

  const cleanBase64 = base64Image.split(',')[1] || base64Image;

  // Advanced Prompt Construction based on new DesignOptions
  let lightingPrompt = "";
  switch (options.timeOfDay) {
      case TimeOfDay.Sunset:
          lightingPrompt = `Golden hour lighting, long dramatic shadows, warm sun glow. Turn on ${options.lightingColor} LED pool lights for a soft glow.`;
          break;
      case TimeOfDay.Night:
          lightingPrompt = `Night time, luxury ambiance. The pool must be glowing with ${options.lightingColor} LED underwater lights. Landscape accent lighting on trees. Fire features lit. Dark ambient sky. High contrast.`;
          break;
      default:
          lightingPrompt = "Bright sunny day, clear blue sky, high visibility, crisp shadows.";
  }

  let prompt = `Transform this backyard photo into a photorealistic architectural rendering. 
  
  CORE DESIGN:
  - Install a luxurious ${options.shape} swimming pool. 
  - Interior Finish: ${options.poolFinish} (ensure the water color reflects this material).
  - Surrounding Deck: ${options.deckColor} ${options.deckMaterial} with realistic texture and pattern.
  - Landscape Style: ${options.style}.
  
  FEATURES:
  - Water Features: ${options.waterFeatures.join(', ')}.
  - Hardscaping: ${options.hardscape.join(', ')}.
  
  ATMOSPHERE & LIGHTING:
  - ${lightingPrompt}
  
  IMPORTANT CONTEXT:
  - Maintain the exact perspective, camera angle, and house structure of the original photo.
  - The pool and landscaping must be superimposed realistically onto the ground.
  - Water reflections must match the sky and environment.
  `;

  // INTELLIGENT SLOPE HANDLING
  if (analysis?.hasSlope) {
    prompt += `\n\nTERRAIN ENGINEERING INSTRUCTION (MANDATORY):
    - The site has a slope: ${analysis.slopeDirection}.
    - You MUST construct a structural retaining wall at this location: ${analysis.wallLocation}.
    - The pool must be visually terraced into the grade, not floating. 
    - Show the retaining wall (stone/concrete matching the decking) clearly supporting the pool or the earth around it.
    - Use the retaining wall to create a flat pad for the pool.`;
  }

  if (options.notes) {
    prompt += `\n- User Request: ${options.notes}`;
  }

  prompt += `\n- High resolution, 8k, highly detailed, architectural digest quality.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: prompt
          }
        ]
      }
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
        for (const part of parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }
    
    throw new Error("No image generated in response");

  } catch (error) {
    console.error("Image Generation Error:", error);
    throw error;
  }
};

/**
 * Generates a 3D Drone Flyover Video using Veo.
 * Requires explicit user API Key selection.
 */
export const generateDroneFlyover = async (base64Image: string): Promise<string> => {
    // 1. Check/Request API Key
    // @ts-ignore - window.aistudio is injected
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
    }

    // Helper function to encapsulate the generation logic with retry capability
    const executeGeneration = async (retry = false): Promise<string> => {
        // 2. Create FRESH instance with the potentially new key
        const freshAi = new GoogleGenAI({ apiKey: process.env.API_KEY });

        // 3. Parse Image Data
        const match = base64Image.match(/^data:(.+);base64,(.+)$/);
        const mimeType = match ? match[1] : 'image/png';
        const imageBytes = match ? match[2] : base64Image;

        try {
            // 4. Call Veo
            let operation = await freshAi.models.generateVideos({
                model: 'veo-3.1-fast-generate-preview',
                prompt: 'Cinematic drone camera circling around a luxurious swimming pool and backyard oasis, photorealistic, 3D architectural visualization, smooth motion, 4k high quality, slow pan.',
                image: {
                    imageBytes: imageBytes,
                    mimeType: mimeType,
                },
                config: {
                    numberOfVideos: 1,
                    resolution: '720p', // 720p is faster for preview
                    aspectRatio: '16:9'
                }
            });

            // 5. Poll for completion
            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 5000)); // Check every 5s
                operation = await freshAi.operations.getVideosOperation({ operation: operation });
            }

            // 6. Extract Result
            const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
            if (!videoUri) throw new Error("Video generation failed");

            // 7. Fetch Blob for playback
            // We must fetch it here to avoid CORS/Auth issues in the <video> tag
            const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
            const blob = await response.blob();
            return URL.createObjectURL(blob);

        } catch (error: any) {
            // Handle "Requested entity was not found" -> Re-prompt for key
            if (!retry && error.toString().includes("Requested entity was not found")) {
                console.warn("API Key invalid for Veo. Requesting new key selection...");
                // @ts-ignore
                await window.aistudio.openSelectKey();
                return executeGeneration(true); // Retry once
            }
            throw error;
        }
    };

    return executeGeneration();
};
