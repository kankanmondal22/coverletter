import express from "express";
import cors from "cors";
import fetch from "node-fetch";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.post("/api/chat", async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const apiKey = authHeader?.replace("Bearer ", "");

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${req.body.model ?? "gemini-2.0-flash"}:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: req.body.messages.map((m) => ({
                        role: m.role === "assistant" ? "model" : m.role,
                        parts: [{ text: m.content }],
                    })),
                    systemInstruction: req.body.messages.find(
                        (m) => m.role === "system",
                    )
                        ? {
                              parts: [
                                  {
                                      text: req.body.messages.find(
                                          (m) => m.role === "system",
                                      ).content,
                                  },
                              ],
                          }
                        : undefined,
                    generationConfig: {
                        temperature: req.body.temperature ?? 0.7,
                    },
                }),
            },
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            const message =
                data?.error?.message ||
                data?.message ||
                `Gemini API error ${response.status}`;
            return res.status(response.status).json({ error: { message } });
        }

        console.log("FULL Gemini response:", JSON.stringify(data));
        const text =
            data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";

        if (!text) {
            return res.status(502).json({
                error: {
                    message: "Gemini returned an empty response.",
                },
            });
        }

        res.json({
            choices: [{ message: { content: text } }],
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: { message: e.message } });
    }
});

app.listen(3001, () => console.log("Proxy running on http://localhost:3001"));
