
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { RoofEstimationResult } from "./types";
import { GEMINI_MODEL } from "./constants";

const ROOF_ESTIMATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    roof_area_attributes: {
      type: Type.OBJECT,
      properties: {
        total_roof_area_sqft: { type: Type.NUMBER },
        predominant_pitch: { type: Type.STRING },
        squares: { type: Type.NUMBER },
        stories: { type: Type.INTEGER },
        roof_type: { type: Type.STRING },
        complexity: { type: Type.STRING },
        waste_percent: { type: Type.STRING },
        waste_estimate_sqft: { type: Type.NUMBER },
      },
      required: ["total_roof_area_sqft", "predominant_pitch", "squares", "stories", "roof_type", "complexity", "waste_percent", "waste_estimate_sqft"],
    },
    roof_measurements_ft: {
      type: Type.OBJECT,
      properties: {
        hips: { type: Type.NUMBER },
        total_rakes: { type: Type.NUMBER },
        ridges: { type: Type.NUMBER },
        total_eaves: { type: Type.NUMBER },
        total_hips_ridges: { type: Type.NUMBER },
        total_valleys_walls: { type: Type.NUMBER },
        ridge_vent: { type: Type.STRING },
        all_black_shingles: { type: Type.STRING },
      },
      required: ["hips", "total_rakes", "ridges", "total_eaves", "total_hips_ridges", "total_valleys_walls", "ridge_vent", "all_black_shingles"],
    },
    flashing_and_components: {
      type: Type.OBJECT,
      properties: {
        pipe_jacks_count: { type: Type.INTEGER },
        mushroom_vents_count: { type: Type.INTEGER },
        pipe_jacks_6_inch_count: { type: Type.INTEGER },
        turtle_vents_count: { type: Type.INTEGER },
        pipe_jacks_split_count: { type: Type.INTEGER },
        chimney: { type: Type.STRING },
      },
      required: ["pipe_jacks_count", "mushroom_vents_count", "pipe_jacks_6_inch_count", "turtle_vents_count", "pipe_jacks_split_count", "chimney"],
    },
    gutters_and_screens: {
      type: Type.OBJECT,
      properties: {
        gutters_present: { type: Type.STRING },
        gutter_length_ft: { type: Type.NUMBER },
        damage_assessment_completed: { type: Type.STRING },
        downspouts_quantity: { type: Type.INTEGER },
      },
      required: ["gutters_present", "gutter_length_ft", "damage_assessment_completed", "downspouts_quantity"],
    },
    detailed_topology_description: { type: Type.STRING },
  },
  required: ["roof_area_attributes", "roof_measurements_ft", "flashing_and_components", "gutters_and_screens", "detailed_topology_description"],
};

export const performRoofEstimation = async (
  imageB64: string,
  telemetry: string
): Promise<RoofEstimationResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const prompt = `
    Act as a Professional Roof Estimator and Photogrammetry Expert.
    
    Input Data:
    Telemetry: ${telemetry}
    
    Instructions:
    1. Calibrate Scale: Use rel_alt (relative altitude) and focal_len (focal length) from the telemetry data to determine the real-world dimensions of the objects in the image.
    2. Analyze Topology: Identify the roof type (Gable, Hip, etc.), the number of stories, and the presence of components (pipes, vents, chimneys).
    3. Measurements: Calculate the total area (sqft), ridge lengths, eaves, rakes, hips, and valleys based on the calibrated pixel data.
    4. Pitch Estimation: Based on the perspective, shadows, and known house dimensions, estimate the predominant roof pitch (e.g., 6/12).
    5. Waste Estimate: Calculate a waste estimate based on the roof complexity (usually 10-15%).
    6. Components: Count pipes, vents, and describe chimneys.
    7. Gutters: Assess presence and approximate length.

    Provide your findings in the specified JSON format.
  `;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: imageB64.split(',')[1] || imageB64 } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: ROOF_ESTIMATION_SCHEMA,
    },
  });

  if (!response.text) {
    throw new Error("No response text received from Gemini API");
  }

  return JSON.parse(response.text.trim()) as RoofEstimationResult;
};
