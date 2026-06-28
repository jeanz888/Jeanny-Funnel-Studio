// ============================================================
// JEANNY FUNNEL STUDIO — Server
// jeannystudio.co.nz | Built with Node.js + Express + Claude AI
// ============================================================
// This file is the brain of the app. It:
//   1. Serves the front-end files to the browser
//   2. Receives form data from the client
//   3. Sends that data to Claude AI (Anthropic API)
//   4. Returns the AI's response back to the browser
// ============================================================

// --- DEPENDENCIES ---
// Load environment variables from .env file (your API key lives there)
require("dotenv").config();

// Express: the web server framework that handles routes and requests
const express = require("express");

// Path: Node.js built-in to handle file paths across Windows/Mac/Linux
const path = require("path");

// CORS: allows the browser to talk to this server safely
const cors = require("cors");

// Anthropic SDK: official library to talk to Claude AI
const Anthropic = require("@anthropic-ai/sdk");

// --- APP SETUP ---
const app = express();
const PORT = process.env.PORT || 3000;
const DEFAULT_PROVIDER = (process.env.AI_PROVIDER || "anthropic").toLowerCase();
const DEFAULT_MAX_TOKENS = (() => {
  const configured = Number.parseInt(
    process.env.MAX_TOKENS || process.env.AI_MAX_TOKENS || "8000",
    10,
  );
  return Number.isFinite(configured) && configured > 0 ? configured : 8000;
})();
const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;
const geminiApiKey = process.env.GEMINI_API_KEY;

async function callProvider({
  provider = DEFAULT_PROVIDER,
  prompt,
  maxTokens = DEFAULT_MAX_TOKENS,
}) {
  const selectedProvider = String(provider || DEFAULT_PROVIDER).toLowerCase();

  if (selectedProvider === "gemini") {
    if (!geminiApiKey) {
      throw new Error(
        "Gemini API key is missing. Add GEMINI_API_KEY to your .env file.",
      );
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: maxTokens,
          },
        }),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${errorBody}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    if (!rawText) {
      throw new Error("Gemini returned an empty response.");
    }

    return rawText;
  }

  if (!anthropic) {
    throw new Error(
      "Anthropic API key is missing. Add ANTHROPIC_API_KEY to your .env file.",
    );
  }

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: maxTokens,
    messages: [{ role: "user", content: prompt }],
  });

  const rawText = message.content[0].text;
  if (!rawText) {
    throw new Error("Anthropic returned an empty response.");
  }

  return rawText;
}

// Tell Express to serve static files (HTML, CSS, JS, images)
// from the /public folder — this is what your browser loads
app.use(express.static(path.join(__dirname, "../public")));

// Allow JSON request bodies (so the front-end can send data to us)
app.use(express.json());

// Enable CORS so the browser doesn't block API calls
app.use(cors());

// ============================================================
// ROUTE 1: Health Check
// GET /api/health
// Used to confirm the server is running correctly.
// Visit http://localhost:3000/api/health in your browser to test.
// ============================================================
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Jeanny Funnel Studio is running",
    timestamp: new Date().toISOString(),
  });
});

// ============================================================
// ROUTE 2: Generate Full Funnel Strategy
// POST /api/funnel/generate
// The main AI route. Takes business info and returns a complete
// funnel strategy: audience, messaging, stages, email sequence,
// social content, and a sales pitch.
// ============================================================
app.post("/api/funnel/generate", async (req, res) => {
  // Destructure the business details sent from the front-end form
  const {
    businessName,
    businessType,
    targetCustomer,
    mainService,
    location,
    currentProblem,
    pricePoint,
    provider,
  } = req.body;

  // Basic validation — don't call the AI if required fields are missing
  if (!businessName || !businessType || !mainService) {
    return res.status(400).json({
      error: "Missing required fields: businessName, businessType, mainService",
    });
  }

  // Build the prompt that will be sent to Claude AI.
  // This is where the "business advisor" magic happens.
  // The more specific the prompt, the better the output.
  const prompt = `You are a senior business growth strategist and funnel expert working for Jeanny Studio in Queenstown, New Zealand. Your job is to create a complete, actionable business funnel strategy for a local NZ business.

BUSINESS DETAILS:
- Business Name: ${businessName}
- Business Type: ${businessType}
- Main Service/Product: ${mainService}
- Target Customer: ${targetCustomer || "local customers and tourists"}
- Location: ${location || "Queenstown, NZ"}
- Current Challenge: ${currentProblem || "Not enough leads and conversions"}
- Price Point: ${pricePoint || "Not specified"}

Generate a COMPLETE funnel strategy in the following JSON structure. Be specific, practical, and NZ-market aware. Use real examples, not generic advice. Every piece of copy should sound authentic to a small business owner, not a marketing agency.

Return ONLY valid JSON, no markdown, no explanation outside the JSON:

{
  "summary": "2-sentence overview of this business's funnel opportunity",
  "idealCustomer": {
    "who": "specific description of the ideal customer",
    "painPoint": "their main frustration or desire",
    "whereLive": "where to find them online and offline"
  },
  "funnelStages": [
    {
      "stage": "Awareness",
      "goal": "what you want them to know",
      "tactics": ["tactic 1", "tactic 2", "tactic 3"],
      "keyMessage": "the one thing they should remember"
    },
    {
      "stage": "Interest",
      "goal": "what you want them to do",
      "tactics": ["tactic 1", "tactic 2", "tactic 3"],
      "keyMessage": "the one thing they should remember"
    },
    {
      "stage": "Consideration",
      "goal": "what you want them to think",
      "tactics": ["tactic 1", "tactic 2", "tactic 3"],
      "keyMessage": "the one thing they should remember"
    },
    {
      "stage": "Decision",
      "goal": "what you want them to choose",
      "tactics": ["tactic 1", "tactic 2", "tactic 3"],
      "keyMessage": "the one thing they should remember"
    },
    {
      "stage": "Purchase & Retain",
      "goal": "what you want them to do after buying",
      "tactics": ["tactic 1", "tactic 2", "tactic 3"],
      "keyMessage": "the one thing they should remember"
    }
  ],
  "leadMagnet": {
    "title": "name of free offer to capture leads",
    "format": "PDF / Checklist / Video / Quiz",
    "description": "what it contains and why they'd want it"
  },
  "emailSequence": [
    {
      "email": 1,
      "subject": "email subject line",
      "timing": "Immediately on signup",
      "purpose": "what this email achieves",
      "body": "3-4 sentence email body in a warm, local business voice"
    },
    {
      "email": 2,
      "subject": "email subject line",
      "timing": "Day 2",
      "purpose": "what this email achieves",
      "body": "3-4 sentence email body"
    },
    {
      "email": 3,
      "subject": "email subject line",
      "timing": "Day 5",
      "purpose": "what this email achieves",
      "body": "3-4 sentence email body"
    }
  ],
  "socialContent": [
    {
      "platform": "Instagram",
      "postType": "Reel / Carousel / Story",
      "hook": "first line that stops the scroll",
      "caption": "full caption under 150 words",
      "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"]
    },
    {
      "platform": "Facebook",
      "postType": "Post",
      "hook": "opening line",
      "caption": "full caption",
      "hashtags": ["#tag1", "#tag2"]
    }
  ],
  "onePitchSalesPage": {
    "headline": "the main headline for their landing page",
    "subheadline": "supporting line under headline",
    "bulletBenefits": ["benefit 1", "benefit 2", "benefit 3", "benefit 4"],
    "socialProof": "fabricated but realistic testimonial they can replace",
    "cta": "call to action button text",
    "ctaSubtext": "small text under the button (e.g. No obligation. Free consult.)"
  },
  "quickWins": [
    "Actionable thing they can do THIS WEEK",
    "Second quick win",
    "Third quick win"
  ],
  "revenueProjection": {
    "currentEstimate": "rough monthly revenue estimate based on what they told you",
    "funnelImpact": "what a working funnel could realistically add per month",
    "timeframe": "how long to see results"
  }
}`;

  try {
    const rawText = await callProvider({
      provider,
      prompt,
      maxTokens: DEFAULT_MAX_TOKENS,
    });

    // Parse the JSON response from the selected AI provider
    // The prompt asks for only JSON, so this should be safe
    let funnelData;
    try {
      // Strip any accidental markdown code fences if present
      const cleanJson = rawText
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      funnelData = JSON.parse(cleanJson);
    } catch (parseError) {
      // If JSON parsing fails, return the raw text for debugging
      console.error("JSON parse error:", parseError.message);
      return res.status(500).json({
        error: "AI returned invalid format. Please try again.",
        raw: rawText,
      });
    }

    // Send the parsed funnel data back to the front-end
    res.json({
      success: true,
      businessName,
      generatedAt: new Date().toISOString(),
      funnel: funnelData,
    });
  } catch (error) {
    console.error("AI generation error:", error.message);
    res.status(500).json({
      error:
        "Failed to generate funnel strategy. Check your selected provider key and try again.",
      detail: error.message,
    });
  }
});

// ============================================================
// ROUTE 3: Generate Sales Pitch (One-Page)
// POST /api/funnel/sales-pitch
// Standalone route to generate a one-page sales pitch document
// for Jeanny Studio to show prospective clients.
// ============================================================
app.post("/api/funnel/sales-pitch", async (req, res) => {
  const { businessName, businessType, location, painPoint, provider } =
    req.body;

  const prompt = `You are writing a one-page sales pitch for Jeanny Studio, a web design and AI services studio based in Queenstown, New Zealand, owned by Jeanny.

Jeanny Studio is pitching their "Business Funnel Package" to a local business.

PROSPECT DETAILS:
- Business Name: ${businessName || "a local Queenstown business"}
- Business Type: ${businessType || "local service business"}
- Location: ${location || "Queenstown, NZ"}
- Their main pain point: ${painPoint || "not enough leads and conversions"}

Write a compelling, personalised one-page sales pitch. Make it warm, local, and confident — not corporate. Jeanny is a local business owner herself (she runs a coffee cart and transport service) so she speaks their language.

Return ONLY valid JSON:
{
  "pitchTitle": "personalised headline for this pitch",
  "openingHook": "2-3 sentences that open the conversation — reference their specific situation",
  "problemStatement": "paragraph describing the exact problem this business has with their current marketing/funnel",
  "solutionOverview": "what Jeanny Studio's Business Funnel Package includes (3-4 sentences)",
  "packageIncludes": [
    "Item 1 with brief description",
    "Item 2",
    "Item 3",
    "Item 4",
    "Item 5"
  ],
  "investment": {
    "setupFee": "$1,800 NZD one-time setup",
    "monthlyRetainer": "$350/month ongoing management",
    "roi": "what they can expect back for this investment"
  },
  "whyJeannyStudio": "3-4 sentences on why a local business should choose Jeanny Studio over a big agency",
  "closingCTA": "final call to action sentence",
  "nextStep": "exactly what happens if they say yes"
}`;

  try {
    const rawText = await callProvider({
      provider,
      prompt,
      maxTokens: DEFAULT_MAX_TOKENS,
    });

    const cleanJson = rawText
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    const pitchData = JSON.parse(cleanJson);

    res.json({ success: true, pitch: pitchData });
  } catch (error) {
    console.error("Sales pitch error:", error.message);
    res
      .status(500)
      .json({
        error: "Failed to generate sales pitch.",
        detail: error.message,
      });
  }
});

// ============================================================
// CATCH-ALL ROUTE
// Serves the main index.html for any unmatched route.
// This allows the front-end to handle its own navigation.
// ============================================================
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// ============================================================
// START SERVER
// Listens on http://localhost:3000 (or the PORT in .env)
// ============================================================
app.listen(PORT, () => {
  console.log("");
  console.log("╔════════════════════════════════════════════╗");
  console.log("║     JEANNY FUNNEL STUDIO — RUNNING         ║");
  console.log("║     jeannystudio.co.nz                     ║");
  console.log("╠════════════════════════════════════════════╣");
  console.log(`║  Local:   http://localhost:${PORT}            ║`);
  console.log(`║  Health:  http://localhost:${PORT}/api/health ║`);
  console.log("╚════════════════════════════════════════════╝");
  console.log("");
  console.log("Press Ctrl+C to stop the server.");
  console.log("");
});
