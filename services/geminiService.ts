
import { GoogleGenAI } from "@google/genai";
import { fileToBase64 } from "../utils/fileUtils";
import { ExtractedData } from "../types";

// Helper to get the AI client lazily.
// This prevents "Uncaught ReferenceError: process is not defined" if the module loads 
// before the environment is fully shimmed or if run in a browser without a bundler replacing process.env.
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const SYSTEM_INSTRUCTION = `
You are a strict data entry automation system for schools. 
Your job is to transcribe student data from images into JSON.

TASK:
Extract student academic and fee data from this image.

STRICT RULES:
- Do not guess
- Do not correct
- Do not modify values
- Preserve original spelling and numbers
- "fees_balance" refers to fees owed.
- If unreadable, return null for that field.

OUTPUT JSON FORMAT (Array of Objects):
[
  {
    "student_id": "string",
    "student_name": "string",
    "grade": "string",
    "class": "string",
    "class_position": number,
    "subjects": ["string"],
    "marks": [number],
    "grade_symbols": ["string"],
    "teacher_comments": ["string"],
    "term": "string",
    "fees_balance": number
  }
]
`;

/**
 * Analyzes an image to extract structured Student Data.
 */
export const extractStudentData = async (file: File): Promise<ExtractedData> => {
  try {
    const base64Data = await fileToBase64(file);
    const modelId = 'gemini-3-pro-preview';
    const ai = getAiClient();

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { inlineData: { mimeType: file.type, data: base64Data } },
          { text: "Extract student data following the strict JSON schema provided." }
        ]
      },
      config: {
        temperature: 0.0, // Zero for maximum factual accuracy
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from AI");

    const parsed = JSON.parse(text);
    
    // Normalize output to ensure it is an array
    let rawStudents = [];
    if (Array.isArray(parsed)) {
      rawStudents = parsed;
    } else if (parsed.students && Array.isArray(parsed.students)) {
      rawStudents = parsed.students;
    } else {
      rawStudents = [parsed];
    }

    // Map raw JSON to our Strict Student Interface
    const students = rawStudents.map((s: any) => {
      // Handle parallel arrays for academic records
      // Ensure all arrays are the same length as subjects
      const subjects = Array.isArray(s.subjects) ? s.subjects : [];
      const marks = Array.isArray(s.marks) ? s.marks : [];
      const symbols = Array.isArray(s.grade_symbols) ? s.grade_symbols : [];
      const comments = Array.isArray(s.teacher_comments) ? s.teacher_comments : [];

      const academicRecords = subjects.map((sub: string, idx: number) => ({
        id: `SUB-${Math.random().toString(36).substr(2, 9)}`,
        subjectName: sub,
        mark: parseFloat(marks[idx]) || 0,
        gradeSymbol: symbols[idx] || '',
        teacherComment: comments[idx] || ''
      }));

      return {
        id: s.student_id || `UNK-${Math.random().toString(36).substr(2,5)}`,
        name: s.student_name || "Unknown",
        balance: typeof s.fees_balance === 'number' ? s.fees_balance : (parseFloat(s.fees_balance) || 0),
        className: s.class || 'Unassigned',
        gradeLevel: s.grade || '',
        classPosition: typeof s.class_position === 'number' ? s.class_position : undefined,
        academicRecords: academicRecords,
        lastUpdated: Date.now()
      };
    });

    return { students };

  } catch (error) {
    console.error("Gemini Extraction Failed:", error);
    throw new Error("Failed to extract data. Please ensure the image is clear.");
  }
};

/**
 * Legacy text analysis (kept for generic use if needed)
 */
export const analyzeImageWithGemini = async (
  file: File,
  prompt: string = "Analyze this image."
): Promise<string> => {
  const base64Data = await fileToBase64(file);
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: file.type, data: base64Data } },
        { text: prompt }
      ]
    }
  });
  return response.text || "";
};
