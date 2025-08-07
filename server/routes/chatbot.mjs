import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

router.post("/", async (req, res) => {
  const { message } = req.body;

  if (!message) return res.status(400).json({ error: "Missing message" });

  const API_URL = "https://api.together.xyz/v1/chat/completions";
  const model = "mistralai/Mixtral-8x7B-Instruct-v0.1"; 

  try {
    const payload = {
      model,
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant for campus evacuation and safety simulation.",
        },
        { role: "user", content: message },
      ],
      max_tokens: 200
    };

    console.log("Incoming message:", message);
    console.log("Using Together AI key:", process.env.TOGETHER_API_KEY ? "YES" : "NO");

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.TOGETHER_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    console.log("Together AI full response:", data);

    const reply = data.choices?.[0]?.message?.content || "No response.";
    res.json({ reply });
  } catch (error) {
    console.error("Together AI error:", error);
    res.status(500).json({ error: "Failed to get AI response" });
  }
});

export default router;
