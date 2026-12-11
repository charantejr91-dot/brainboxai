require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is missing."
      });
    }

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

   console.time("Gemini Speed");

const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: `You are BrainBox, a helpful AI assistant.

Answer ALL questions, whether simple or difficult.
Never ignore simple questions.
For simple questions, give short and clear answers.
For difficult questions, explain step by step.
Use easy English.
If the user asks for details, explain in detail.

User question: ${message}`
});

console.timeEnd("Gemini Speed");

    res.json({
      reply: response.text
    });

  } catch (error) {
   console.error("FULL GEMINI ERROR:", error);
    res.status(500).json({
      error: "Sorry, something went wrong. Please try again."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`BrainBox AI running at http://localhost:${PORT}`);
});