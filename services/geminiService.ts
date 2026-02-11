
import { GoogleGenAI } from "@google/genai";
import { AttendanceAnalytics } from '../types';

// Fix: Use direct initialization from process.env.API_KEY as per coding guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAttendanceInsights = async (analyticsData: AttendanceAnalytics[]): Promise<string> => {
  // Fix: Assuming API_KEY is pre-configured and valid as per requirements
  const summary = analyticsData.map(d => `${d.date}: P:${d.presentCount}, A:${d.absentCount}, L:${d.lateCount}`).join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze this attendance data for trends, outliers, and recommendations. Provide a concise bulleted summary: \n\n${summary}`,
      config: {
        systemInstruction: "You are an expert educational data analyst. Be precise, encouraging, and provide actionable insights.",
      }
    });
    // Fix: Access response.text as a property (getter) instead of calling it
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating insights.";
  }
};
