import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

export const checkApiKey = async (): Promise<boolean> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    return await win.aistudio.hasSelectedApiKey();
  }
  return false;
};

export const promptForApiKey = async (): Promise<void> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.openSelectKey) {
    await win.aistudio.openSelectKey();
  } else {
    console.error("AI Studio API Key selection not available in this environment.");
  }
};

export const generateVideo = async (
  prompt: string,
  aspectRatio: AspectRatio,
  onStatusUpdate: (status: string) => void
): Promise<string> => {
  // CRITICAL: Initialize GoogleGenAI immediately before use to grab the injected key
  // process.env.API_KEY is injected by the environment after selection
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please select a key first.");
  }

  const ai = new GoogleGenAI({ apiKey });

  onStatusUpdate("Initializing video generation...");

  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio
    }
  });

  onStatusUpdate("Video is generating. This may take a moment...");

  // Polling loop
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5 seconds
    onStatusUpdate("Rendering frames... (Still working)");
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  onStatusUpdate("Finalizing download...");

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;

  if (!videoUri) {
    throw new Error("No video URI returned from the API.");
  }

  // Fetch the actual video bytes using the key
  const response = await fetch(`${videoUri}&key=${apiKey}`);
  
  if (!response.ok) {
    throw new Error(`Failed to download video: ${response.statusText}`);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  return objectUrl;
};