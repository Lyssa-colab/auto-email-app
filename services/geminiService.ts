import { GoogleGenAI, Type } from "@google/genai";
import { Lead, GeneratedEmail } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const LEAD_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      company: { type: Type.STRING },
      role: { type: Type.STRING },
      email: { type: Type.STRING },
      industry: { type: Type.STRING },
      painPoints: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      matchScore: { type: Type.INTEGER },
    },
    required: ["name", "company", "role", "email", "industry", "painPoints", "matchScore"],
  },
};

const EMAIL_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    subject: { type: Type.STRING },
    body: { type: Type.STRING },
  },
  required: ["subject", "body"],
};

export const generateLeadsAI = async (niche: string, count: number = 5): Promise<Lead[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate ${count} realistic, hypothetical B2B leads for a marketing campaign targeting the "${niche}" industry. 
      Invent plausible names, companies, and roles. 
      For emails, use a fictional format like first.last@company.com.
      Identify 2-3 potential pain points for each lead related to their industry.
      Assign a match score (0-100) based on how well they fit the niche.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: LEAD_SCHEMA,
        temperature: 0.7,
      },
    });

    const rawLeads = JSON.parse(response.text || "[]");
    
    // Add client-side IDs and default status
    return rawLeads.map((lead: any) => ({
      ...lead,
      id: crypto.randomUUID(),
      status: 'new',
    }));
  } catch (error) {
    console.error("Error generating leads:", error);
    throw error;
  }
};

export const generateEmailDraft = async (lead: Lead, productDescription: string, senderName: string): Promise<GeneratedEmail> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Write a personalized cold email to ${lead.name}, who is the ${lead.role} at ${lead.company}.
      
      Context:
      - Their Industry: ${lead.industry}
      - Their Likely Pain Points: ${lead.painPoints.join(", ")}
      - My Product/Service: ${productDescription}
      - My Name: ${senderName}
      
      The email should be professional, concise, and persuasive. Focus on solving their specific pain points.
      Return the output as a JSON object with 'subject' and 'body' fields.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: EMAIL_SCHEMA,
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error generating email:", error);
    throw error;
  }
};