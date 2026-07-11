import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy Gemini Initialization
let aiClient: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not configured. Please add it to your secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. API: AI Category Detection
app.post("/api/gemini/category-detect", async (req, res) => {
  try {
    const { merchant, upiId } = req.body;
    if (!merchant && !upiId) {
      return res.status(400).json({ error: "Merchant or UPI ID is required" });
    }

    let ai;
    try {
      ai = getAI();
    } catch (e: any) {
      // Fallback response if API key is not configured yet
      return res.json({
        category: fallbackCategoryDetect(merchant, upiId),
        confidence: 85,
        explanation: "Running in local simulation mode (Gemini API key is not configured yet).",
        merchantPrettyName: prettyName(merchant || upiId)
      });
    }

    const prompt = `Analyze this transaction merchant/recipient name and UPI ID. Identify the correct financial category and clean pretty merchant name.
Merchant Input: "${merchant || ''}"
UPI ID Input: "${upiId || ''}"

Choose the single most appropriate category from this exact list:
- Food & Drinks
- Shopping
- Travel
- Bills
- Rent
- Health
- Entertainment
- Education
- Subscription
- Investment
- Business
- Other

Return the response in JSON format matching the schema exactly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: "The matching category from the permitted list.",
            },
            confidence: {
              type: Type.INTEGER,
              description: "Confidence percentage (0 to 100).",
            },
            explanation: {
              type: Type.STRING,
              description: "Brief reason why this category was selected.",
            },
            merchantPrettyName: {
              type: Type.STRING,
              description: "A clean, nicely formatted human readable name for the merchant (e.g. 'Uber' from 'uber.ind@okaxis' or 'Starbucks' from 'starbucks@upi').",
            }
          },
          required: ["category", "confidence", "explanation", "merchantPrettyName"]
        }
      }
    });

    const result = JSON.parse(response.text.trim());
    res.json(result);

  } catch (error: any) {
    console.error("AI Category detection error:", error);
    res.status(500).json({ error: error.message || "Failed to detect category" });
  }
});

// 2. API: AI Advisor Chat & Insights
app.post("/api/gemini/advisor", async (req, res) => {
  try {
    const { messages, transactions, budgetConfig, stats } = req.body;

    let ai;
    try {
      ai = getAI();
    } catch (e: any) {
      return res.json({
        text: `### AI Financial Advisor (Local Offline Simulation)
It looks like your **GEMINI_API_KEY** is not configured yet in the Settings secrets panel. 
However, I can still provide some offline financial guidance:
* Based on your current transactions (${transactions?.length || 0} logged), your biggest expenses are likely under Food & Drinks or Shopping.
* Your current Safe Daily Spend is **₹${stats?.safeDailySpend || '---'}**.
* Make sure your budget mode (**${budgetConfig?.budgetMode || 'Balanced'}**) aligns with your long-term savings goal (**${budgetConfig?.savingsGoal || 'Balanced'}**).

*Configure your API key in Secrets to activate real-time Gemini intelligence!*`,
        insights: [
          {
            id: "local-insight-1",
            title: "Check budget allocations",
            description: "Your safe daily spend adjusts dynamically as expenses are logged. Keep tracking!",
            category: "tip",
            date: new Date().toISOString()
          }
        ]
      });
    }

    const txSummary = transactions.slice(0, 30).map((t: any) => 
      `- ${t.date} ${t.time}: ₹${t.amount} at ${t.merchant} (${t.category}) via ${t.paymentMethod}`
    ).join("\n");

    const systemPrompt = `You are Trackify's premium AI Financial Advisor - a world-class certified financial planner and behavioral economist, embedded in an iOS money manager application.
Your philosophy: "Every rupee should have a purpose before it disappears."

User's Financial Profile:
- Monthly Income: ₹${budgetConfig?.monthlyIncome || 0}
- Income Type: ${budgetConfig?.incomeType || 'Salary'}
- Budget Mode: ${budgetConfig?.budgetMode || 'Balanced'}
- Savings Goal: ${budgetConfig?.savingsGoal || 'Balanced'}
- Fixed Expenses: Rent: ₹${budgetConfig?.fixedExpenses?.rent || 0}, Bills: ₹${budgetConfig?.fixedExpenses?.bills || 0}, EMIs: ₹${budgetConfig?.fixedExpenses?.emi || 0}, Subscriptions: ₹${budgetConfig?.fixedExpenses?.subscriptions || 0}
- Total Spend so far: ₹${stats?.totalSpent || 0}
- Remaining Budget: ₹${stats?.remainingMoney || 0}
- Daily Safe Spend limit: ₹${stats?.safeDailySpend || 0}
- Saving Goals active: ${JSON.stringify(stats?.savingGoals || [])}

Recent Transactions (last 30):
${txSummary || "No transactions recorded yet."}

Your goals:
1. Provide proactive, actionable, highly intelligent advice in markdown format. 
2. Be brief, respectful, clear, and direct. Use INR currency formatting (e.g., ₹5,000).
3. If appropriate, return a few discrete "insights" as structured alerts/tips.
4. Encourage the user to plan every rupee.

Format your response in JSON matching the schema precisely. Include a 'text' string (which contains your markdown-formatted chat response) and optionally an 'insights' array of cards to show in the UI.`;

    const chatHistory = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: m.content }]
    }));

    // Add system instruction in config
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...chatHistory,
        { role: "user" as const, parts: [{ text: "Provide financial guidance or answer the previous question based on my budget." }] }
      ],
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: "Your markdown answer to the user.",
            },
            insights: {
              type: Type.ARRAY,
              description: "Zero to three proactive financial warnings/tips for the user's dashboard based on their data.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING, description: "Short punchy alert title (e.g. 'Food Spend Spike')" },
                  description: { type: Type.STRING, description: "Actionable observation (e.g. 'Your food spending is up 25% this week. Consider cooking to save ₹1,200')" },
                  category: {
                    type: Type.STRING,
                    description: "Category of the card: warning, tip, success, alert"
                  }
                },
                required: ["id", "title", "description", "category"]
              }
            }
          },
          required: ["text"]
        }
      }
    });

    const parsed = JSON.parse(response.text.trim());
    res.json(parsed);

  } catch (error: any) {
    console.error("AI Advisor error:", error);
    res.status(500).json({ error: error.message || "Advisor failed" });
  }
});

// Helper fallbacks
function fallbackCategoryDetect(merchant: string = "", upiId: string = ""): string {
  const query = (merchant + " " + upiId).toLowerCase();
  if (query.includes("starbucks") || query.includes("swiggy") || query.includes("zomato") || query.includes("food") || query.includes("restaurant") || query.includes("cafe")) return "Food & Drinks";
  if (query.includes("uber") || query.includes("ola") || query.includes("metro") || query.includes("fuel") || query.includes("petrol") || query.includes("travel") || query.includes("flight")) return "Travel";
  if (query.includes("netflix") || query.includes("spotify") || query.includes("youtube") || query.includes("prime") || query.includes("gym")) return "Subscription";
  if (query.includes("amazon") || query.includes("flipkart") || query.includes("myntra") || query.includes("shop") || query.includes("mall")) return "Shopping";
  if (query.includes("electricity") || query.includes("water") || query.includes("wifi") || query.includes("broadband") || query.includes("recharge") || query.includes("bill")) return "Bills";
  if (query.includes("rent") || query.includes("landlord") || query.includes("broker")) return "Rent";
  if (query.includes("hospital") || query.includes("pharmacy") || query.includes("doctor") || query.includes("medical")) return "Health";
  if (query.includes("movie") || query.includes("pvr") || query.includes("game") || query.includes("playstation")) return "Entertainment";
  if (query.includes("school") || query.includes("college") || query.includes("book") || query.includes("udemy") || query.includes("course")) return "Education";
  if (query.includes("stock") || query.includes("mutual fund") || query.includes("groww") || query.includes("zerodha") || query.includes("crypto") || query.includes("gold")) return "Investment";
  if (query.includes("office") || query.includes("invoice") || query.includes("client") || query.includes("business")) return "Business";
  return "Other";
}

function prettyName(input: string = ""): string {
  if (!input) return "Merchant Partner";
  const nameOnly = input.split("@")[0];
  return nameOnly.charAt(0).toUpperCase() + nameOnly.slice(1).replace(/[\.\-_]/g, ' ');
}

// Vite and static asset serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
