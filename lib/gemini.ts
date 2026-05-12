import { GoogleGenAI, Type } from "@google/genai";
import { Transaction } from "@/types/transaction";

export async function generateFinancialAdvice(transactions: Transaction[]) {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing NEXT_PUBLIC_GEMINI_API_KEY environment variable. Please configure it in the Secrets panel.");
  }

  if (transactions.length === 0) return "No transactions found to analyze.";

  const summary = transactions.map(t => `${t.date} | ${t.type} | ${t.category} | ${t.amount} BDT`).join('\n');

  const prompt = `You are a helpful, expert financial advisor for a user in Bangladesh. Here is their recent transaction history:

${summary}

Analyze their spending and income. Provide 3 short, actionable bullet points of financial advice ("ki koroniyo") about what they should do next to save money or spend smarter. Keep the advice entirely in casual, conversational Bengali (Bengal alphabet). Make it sound like a friendly financial planner.

CRITICAL Rule: Ensure the response is ONLY a list of bullet points starting with "- ", without markdown wrappers or conversational filler outside the bullet points.`;

  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        temperature: 0.7
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    return text;
  } catch (err) {
    console.error("Advice generation failed:", err);
    throw new Error("Failed to get insights");
  }
}

export async function analyzeReceipt(base64Image: string, mimeType: string, customDescription?: string) {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing NEXT_PUBLIC_GEMINI_API_KEY environment variable. Please configure it in the Secrets panel.");
  }
  
  const ai = new GoogleGenAI({ apiKey });

  // Clean data: MIME prefix sometimes needs to be stripped.
  const cleanBase64 = base64Image.replace(/^data:([^;]+);base64,/, "");

  const imagePart = {
    inlineData: {
      mimeType,
      data: cleanBase64,
    },
  };

  const textPart = { 
    text: `Analyze this receipt, payment screenshot, or transaction screenshot. First determine if it's an Income (money received/added) or an Expense (money spent/deducted/sent). Extract the key details.
CRITICAL: 
1. Date: Extract the transaction date.
2. Description: Look specifically for a "Reference", "Ref", "Note", or "Purpose" field. If it exists, use its EXACT value as the description. If it does not exist, leave the description EMPTY ("").
Please return the data in JSON.`
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: {
              type: Type.STRING,
              description: "Transaction type: 'income' for money received/added, 'expense' for money spent/sent/deducted.",
              enum: ["income", "expense"]
            },
            merchant: {
              type: Type.STRING,
              description: "Name of the merchant, receiver, or sender.",
            },
            amount: {
              type: Type.NUMBER,
              description: "The total transaction amount (positive number).",
            },
            date: {
              type: Type.STRING,
              description: "The date of the transaction in YYYY-MM-DD format.",
            },
            description: {
              type: Type.STRING,
              description: "The exact text from the 'Reference', 'Ref', 'Note', or 'Purpose' field. If none is found, return an empty string.",
            }
          },
          required: ["type", "merchant", "amount", "date", "description"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from model");
    }
    
    return JSON.parse(text);
  } catch (err) {
    console.error("Gemini Vision failed:", err);
    throw new Error("Failed to analyze the receipt. Ensure your API key is valid and the image is clear.");
  }
}
