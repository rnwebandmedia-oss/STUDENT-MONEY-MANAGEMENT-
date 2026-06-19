import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser limit increase for bills/receipt screenshot uploads
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // AI Smart Insights endpoint using Google GenAI SDK and gemini-2.5-flash
  app.post('/api/insights', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.includes('YOUR_GEMINI')) {
        console.warn("GEMINI_API_KEY is not configured or placeholder. Returning mock insights.");
        return res.json({
          insights: [
            {
              id: 'fallback-1',
              title: 'Welcome to Student Khata AI!',
              content: 'Add transactions and fuel up your savings goal tracker. Configure your Gemini API key inside the Settings menu to fetch personalized spend analyses!',
              type: 'info',
              date: new Date().toLocaleDateString()
            },
            {
              id: 'fallback-2',
              title: 'Canteen Spending Habit',
              content: 'Lunch is great but local college meals could save you around ₹800/month if you cook or choose hostel mess cards!',
              type: 'success',
              date: new Date().toLocaleDateString()
            },
            {
              id: 'fallback-3',
              title: 'Friendly Borrowings Reminder',
              content: 'You have some unsettled loans in your Khata list. Settling up timely boosts financial trust!',
              type: 'warning',
              date: new Date().toLocaleDateString()
            }
          ]
        });
      }

      const { transactions, goals, budgets, friends, currentMonth, dailySpentToday } = req.body;

      const ai = new GoogleGenAI({ apiKey });
      
      const prompt = `
        You are a smart, student-friendly AI financial coach designed for Indian/Global college students.
        Analyze the student's current month records and generate 3 to 4 personalized, highly actionable, encouraging, and witty insights.
        Keep them informal, relatable, and directly referencing actual values.

        Current Month Details:
        - Current month: ${currentMonth || 'this month'}
        - Daily spent today: ₹${dailySpentToday || 0}
        - Recent transactions list: ${JSON.stringify(transactions || [])}
        - Savings Goals: ${JSON.stringify(goals || [])}
        - Category Budgets: ${JSON.stringify(budgets || [])}
        - Friends Khata (money given or borrowed): ${JSON.stringify(friends || [])}

        Generate an array of exactly 3 or 4 insights. Return ONLY a valid JSON object matching the following structure:
        {
          "insights": [
            {
              "title": "Short punchy catchphrase (max 5 words, e.g. 'Tea Addict Alert!', 'Goa Trip On Track!')",
              "content": "1-2 sentences of friendly advice or callout containing specific math analysis, comparisons, or warning about budgets/saving goals.",
              "type": "info" | "warning" | "success"
            }
          ]
        }

        Do NOT wrap the response in markdown blocks (like \`\`\`json) or include any extra text. Return pure JSON.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const responseText = response.text;
      
      if (!responseText) {
        throw new Error("No response content from Gemini model");
      }

      const parsed = JSON.parse(responseText.trim());
      
      // Inject IDs and Dates to insights
      const processedInsights = (parsed.insights || []).map((ins: any, index: number) => ({
        id: `ai-insight-${Date.now()}-${index}`,
        title: ins.title || 'Smart Insight',
        content: ins.content || 'Great spending behavior today!',
        type: ins.type || 'info',
        date: new Date().toLocaleDateString()
      }));

      return res.json({ insights: processedInsights });

    } catch (error: any) {
      console.error('Error generating AI Insights:', error);
      return res.status(500).json({ 
        error: 'Failed to generate insights',
        message: error.message,
        insights: [
          {
            id: 'err-1',
            title: 'Insights Server Busy',
            content: 'We could not fetch live AI coach insights at this moment. Don\'t worry, your offline statistics and budgets are calculated perfectly!',
            type: 'warning',
            date: new Date().toLocaleDateString()
          }
        ]
      });
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date() });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT} with environment ${process.env.NODE_ENV || 'development'}`);
  });
}

startServer();
