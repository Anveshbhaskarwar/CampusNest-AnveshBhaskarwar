import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Gemini AI Student Accommodation Assistant endpoint
app.post("/api/gemini/assistant", async (req, res) => {
  try {
    const { prompt, conversationHistory, context } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const systemInstruction = `You are "CampusNest AI", an expert, student-first housing and relocation advisor.
You help university students, freshers, and interns who are moving to new cities for their studies find the perfect PG (Paying Guest), hostel, flat, or shared room.

Your capabilities:
1. Compare PGs vs Private Flats vs University Hostels based on student budget, food needs, freedom, and study focus.
2. Estimate total monthly student living cost (Rent + Food/Mess + Electricity/Wi-Fi + Local commute + Laundry + Security Deposit).
3. Suggest the best neighborhoods to live in near specific universities (e.g. Delhi University, IITs, Christ University, Symbiosis, Kota coaching centers, etc.).
4. Provide practical safety, curfew, and lease agreement tips (how to check for hidden maintenance fees, notice period, food quality inspections, roommate etiquette).
5. Assist property owners with writing attractive, transparent student-friendly listings.

Format your responses with clear headings, bullet points, and concise student-friendly advice. Always maintain an encouraging, empathetic, and ultra-helpful tone.`;

    const contents = [];
    if (context) {
      contents.push({ text: `Current User Context: ${JSON.stringify(context)}` });
    }
    if (conversationHistory && Array.isArray(conversationHistory)) {
      for (const msg of conversationHistory) {
        contents.push({ text: `${msg.role === 'user' ? 'Student' : 'CampusNest AI'}: ${msg.content}` });
      }
    }
    contents.push({ text: `Student Query: ${prompt}` });

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: contents.map(c => c.text).join("\n\n"),
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      text: response.text || "I couldn't generate a response. Please try again.",
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: "Failed to communicate with AI Assistant",
      message: error?.message || "Internal server error",
    });
  }
});

// Owner Listing AI Description Generator
app.post("/api/gemini/generate-listing-description", async (req, res) => {
  try {
    const { propertyType, area, city, rent, gender, amenities, mealIncluded, nearestColleges } = req.body;

    const prompt = `Write an attractive, transparent, and student-appealing property description and catchy tagline for a student accommodation listing.
Details:
- Type: ${propertyType}
- Target: ${gender} students/interns
- Location: ${area}, ${city}
- Monthly Rent: Rs. ${rent}
- Food/Meal Included: ${mealIncluded ? 'Yes, home-cooked food provided' : 'No (Self-cooking kitchen available)'}
- Key Amenities: ${amenities?.join(', ')}
- Nearby Colleges/Institutes: ${nearestColleges}

Return a JSON object with:
1. "tagline": A crisp, catchy 1-line summary for student search cards.
2. "description": A warm, informative 2-paragraph description highlighting safety, fast internet, study atmosphere, and proximity to campus.
3. "highlightPoints": Array of 4 key bullet selling points for students.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Generate description error:", error);
    res.status(500).json({
      error: "Failed to generate listing description",
      tagline: "Comfortable and safe student accommodation with modern amenities.",
      description: "Well-maintained accommodation close to student zones with high-speed internet and power backup.",
      highlightPoints: ["Prime campus location", "High speed WiFi", "Safe & secure", "Clean & hygienic"],
    });
  }
});

// Start Express Server with Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CampusNest Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
