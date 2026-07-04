import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

// Load local env files (Render/production injects vars directly into process.env)
for (const envFile of [".env.local", ".env"]) {
  if (fs.existsSync(envFile)) {
    dotenv.config({ path: envFile });
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

function resolveGeminiApiKey(): string {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.GOOGLE_GENAI_API_KEY,
  ];
  for (const value of candidates) {
    const trimmed = value?.trim();
    if (trimmed && trimmed !== "MY_GEMINI_API_KEY") {
      return trimmed;
    }
  }
  return "";
}

const apiKey = resolveGeminiApiKey();
const GEMINI_MODELS = ["gemini-3.5-flash", "gemini-2.5-flash"] as const;

const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

if (!apiKey) {
  console.error(
    "[GEMINI] GEMINI_API_KEY is not set. Live AI plans are disabled; fallback blueprints will be used. " +
      "Add GEMINI_API_KEY in Render → Environment, then redeploy."
  );
} else {
  console.info("[GEMINI] API key configured. Live AI coach enabled.");
}

// Exponential backoff and retry helper for calling the Gemini API
function isNonRetryableGeminiError(error: any): boolean {
  const status = Number(error?.status || error?.error?.code || 0);
  const message = String(error?.message || "").toLowerCase();
  return (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    status === 404 ||
    message.includes("api key not valid") ||
    message.includes("api_key_invalid") ||
    message.includes("unregistered callers")
  );
}

async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries = 2,
  delay = 500
): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries <= 0 || isNonRetryableGeminiError(error)) {
      throw error;
    }
    const errMessage = String(error.message || "");
    const errStatus = error.status || (error.error && error.error.code) || 0;
    console.warn(`[GEMINI] Warning: Transient API error occurred (status: ${errStatus}, msg: ${errMessage}). Retrying in ${delay}ms... Remaining retries: ${retries}`);
    await new Promise((resolve) => setTimeout(resolve, delay));
    return retryWithBackoff(fn, retries - 1, delay * 2);
  }
}

// Highly tailored, responsive rule-based offline fallback start plan generator that matches the original JSON schema perfectly
function generateFallbackPlan(
  task: string = "your assignment",
  blocker: string = "unknown_start",
  energy: string = "medium",
  durationMinutes: number = 10,
  mode?: string,
  priorPlan?: any
): {
  title: string;
  firstAction: string;
  steps: string[];
  doneForNow: string;
  encouragement: string;
  isFallback?: boolean;
} {
  console.info(`[GEMINI] Generating high-fidelity fallback plan for task "${task}" with blocker "${blocker}" under mode "${mode}".`);

  // 1. MAKE SMALLER FALLBACK MODE
  if (mode === "make_smaller" && priorPlan) {
    const origTitle = priorPlan.title || "The Momentum Sprint";
    const origFirstAction = priorPlan.firstAction || "Open the application.";
    return {
      title: "Halved Effort: " + origTitle.replace(/^Halved Effort:\s*/, ""),
      firstAction: `Take less than 15 seconds to just sit posture-perfect and look exactly at the screen or physical materials. No typing/working.`,
      steps: [
        `Select just 1 tiny visual coordinator or word from: "${origFirstAction.substring(0, 48)}..."`,
        "Do not write or plan anything further. Close your eyes and breathe twice."
      ],
      doneForNow: "Simply opening and sitting with the workspace for 1 minute is a major psychological victory.",
      encouragement: "Goalposts moved to zero friction. You are 100% permitted to stop immediately afterward.",
      isFallback: true
    };
  }

  // 2. REGENERATE FALLBACK MODE WITH ROTATIONAL VARIETY (Anti-stuck / Layman readable updates)
  if (mode === "regenerate" && priorPlan) {
    const fallbackOptions = [
      {
        title: "Analog Draft Sandbox",
        firstAction: "Power down standard screens and grab a blank physical sheet of paper with a pen.",
        steps: [
          "Quickly draft 2 main target words or boxes of this task in oversized, messy physical handwriting.",
          "Place this paper directly under your keyboard as your only immediate reference guide."
        ],
        doneForNow: "A physical hand-drawn starter item is visibly placed in front of your workstation.",
        encouragement: "A raw analog draft breaks the digital friction. Ready to sketch?"
      },
      {
        title: "Text-Only Brain Dump",
        firstAction: "Open a basic markdown or plain text-only scratch file (zero design options or formatting).",
        steps: [
          "Write exactly two unpolished sentences describing the main bottleneck of this sprint.",
          `Sit for the remaining ${durationMinutes}m visualizing how simple a tiny version of that can be.`
        ],
        doneForNow: "A plain-text note exists with at least 1 raw idea recorded.",
        encouragement: "Forget formatting and rules. Simple words on a screen breaks initial avoidance."
      },
      {
        title: "Environment Reset Rule",
        firstAction: "Clear all visual debris from your desk area and close all unrelated internet tabs.",
        steps: [
          "Set a physical timer or phone alarm to count down exactly the selected duration.",
          "Sit comfortably, take 2 slow breaths, and focus purely on the target URL or material."
        ],
        doneForNow: "A distraction-free workstation with only the active item displayed.",
        encouragement: "A clean slate creates a dedicated arena. Let's make starting effortless."
      },
      {
        title: "Reverse Roadmapping",
        firstAction: "Write down the absolute final tiny outcome state of this sprint (e.g., 'Draft saved').",
        steps: [
          "Identify and isolate the one straightforward micro-step that occurs right before that final state.",
          "Prepare your monitor or papers directly facing that final interaction element."
        ],
        doneForNow: "The sprint goal is clearly written down in plain sight.",
        encouragement: "Starting backward keeps the end line close. Let's outline the final yard first."
      },
      {
        title: "Lightning First Character",
        firstAction: "Open your active file or document and type exactly 1 random letter or template headline.",
        steps: [
          "Look at the placeholder you typed for 60 seconds without feeling any pressure to do more.",
          "Press save to ensure your workspace records a modification timestamp."
        ],
        doneForNow: "The active document contains at least 1 newly generated placeholder item.",
        encouragement: "The seal is broken. That single letter represents the hardest part of starting."
      }
    ];

    // Find the current prior plan's title (if any) to avoid giving the user the same option twice
    const priorTitle = priorPlan.title || "";
    const remainingOptions = fallbackOptions.filter(
      (opt) => opt.title.toLowerCase() !== priorTitle.toLowerCase() && priorTitle.toLowerCase().indexOf(opt.title.toLowerCase()) === -1
    );

    // If all are filtered or none matches, fallback to the full list
    const pool = remainingOptions.length > 0 ? remainingOptions : fallbackOptions;
    
    // Choose a high-quality alternative plan deterministically based on prior title length or randomly
    const rotateIndex = (priorTitle.length + task.length) % pool.length;
    const selected = pool[rotateIndex];

    return {
      title: selected.title,
      firstAction: selected.firstAction,
      steps: selected.steps,
      doneForNow: selected.doneForNow,
      encouragement: selected.encouragement,
      isFallback: true
    };
  }

  // 3. DEFAULT KEYWORD-BASED DYNAMIC Blueprints
  const normalizedTask = task.toLowerCase();
  let firstAction = "Locate and open purely the one primary application, file or link associated with this task.";
  let steps = [
    `Commit to sitting right in front of the active workspace for exactly 90 seconds.`,
    `Spend the remainder of the short ${durationMinutes}m sprint preparing a 2-item simple checkable bullet list.`
  ];
  let doneForNow = "Your workspace is fully visible with at least 1 file loaded.";

  if (normalizedTask.includes("email") || normalizedTask.includes("write") || normalizedTask.includes("reply") || normalizedTask.includes("send")) {
    firstAction = "Open your communications app, locate the relevant thread, and press 'Reply' to trigger empty text space.";
    steps = [
      "Type a single sentence containing the absolute core message (ignore greetings/salutations for now).",
      "Hit save draft immediately to lock down the physical interaction."
    ];
    doneForNow = "An active draft message contains at least 1 raw baseline sentence.";
  } else if (normalizedTask.includes("clean") || normalizedTask.includes("room") || normalizedTask.includes("desk") || normalizedTask.includes("tidy") || normalizedTask.includes("clothes") || normalizedTask.includes("wash") || normalizedTask.includes("laundry")) {
    firstAction = "Pick up exactly ONE single misplaced item from the workspace and place it in its true home or the trash bin.";
    steps = [
      `Spend the next ${durationMinutes}m looking around to select the next nearest cluster.`,
      "Return exactly two more items to their designated storage container."
    ];
    doneForNow = "Exactly 3 physical items have been cleared and organized.";
  } else if (normalizedTask.includes("interview") || normalizedTask.includes("study") || normalizedTask.includes("learn") || normalizedTask.includes("read") || normalizedTask.includes("prep") || normalizedTask.includes("exam")) {
    firstAction = "Open your browser to the central study sheet or preparation doc, scroll to line one, and point your finger to it.";
    steps = [
      "Read precisely three sentences or bullet points of information.",
      "Write a 1-word note summarizing what you just read."
    ];
    doneForNow = "At least one target study guide is open with one key concept captured.";
  } else if (normalizedTask.includes("portfolio") || normalizedTask.includes("design") || normalizedTask.includes("code") || normalizedTask.includes("site") || normalizedTask.includes("work") || normalizedTask.includes("curriculum") || normalizedTask.includes("resume")) {
    firstAction = "Boot your software editor or layout program, then load the primary portfolio document folder.";
    steps = [
      "Create a single placeholder header title: 'Current Version V1'.",
      `Sit quietly for the remaining ${durationMinutes}m visualizing how the next asset should look.`
    ];
    doneForNow = "Your project workspace has successfully been initiated with an active placeholder.";
  } else if (normalizedTask.includes("form") || normalizedTask.includes("doc") || normalizedTask.includes("fill") || normalizedTask.includes("tax") || normalizedTask.includes("money") || normalizedTask.includes("bill") || normalizedTask.includes("account") || normalizedTask.includes("apply")) {
    firstAction = "Bring up the formal document portal link, and center the topmost blank entry field on your screenspace.";
    steps = [
      "Keyboard-input exactly your name and email elements.",
      "Browse down the next 3 entry prompts to reduce cognitive surprise."
    ];
    doneForNow = "The active document form is open with verified initial entry fields populated.";
  }

  // 4. BLOCKER OVERLAYS
  let title = "The Momentum Blueprint";
  if (blocker === "too_vague") {
    title = "Slicing the Blur";
    firstAction = "Grab a scrap memo and write down precisely three nouns indicating the end output.";
  } else if (blocker === "too_big") {
    title = "Tiny 5% Slice";
    firstAction = "Isolate the smallest independent 5% bite of this task, and write its name down.";
  } else if (blocker === "low_energy") {
    title = "Warm Startup Option";
    firstAction = "Rest comfortably, open the target screen portal, and do absolutely nothing for 60 seconds.";
  } else if (blocker === "anxious") {
    title = "Zero Expectation Sandbox";
    firstAction = "Open a raw notepad file and label it: 'A safe, imperfect draft space'.";
  } else if (blocker === "boring") {
    title = "The Fast Micro-Sprint";
    firstAction = "Crank up an external physical timer to 5 minutes, ready to work swiftly.";
  } else if (blocker === "unknown_start") {
    title = "Bypassing the Entry Bar";
    firstAction = "Open the target folder explorer and check what files or items are modified most recently.";
  }

  return {
    title,
    firstAction,
    steps,
    doneForNow,
    encouragement: "A high-fidelity starter plan has been successfully formed. Open the gates, do not worry about completion.",
    isFallback: true
  };
}

const planResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Descriptive title of the starting plan (3-5 words)." },
    firstAction: { type: Type.STRING, description: "One microscopic, highly specific physical first step (takes <1 min)." },
    steps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2 to 3 concrete micro-steps to execute during the sprint.",
    },
    doneForNow: { type: Type.STRING, description: "Clear 'done-for-now' definition for this duration." },
    encouragement: { type: Type.STRING, description: "Calm, supportive, direct coach-like encouragement." },
  },
  required: ["title", "firstAction", "steps", "doneForNow", "encouragement"],
};

async function generatePlanWithGemini(basePrompt: string, systemInstruction: string) {
  if (!apiKey || !ai) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  let lastError: unknown;

  for (const model of GEMINI_MODELS) {
    try {
      console.info(`[GEMINI] Generating plan with model: ${model}`);
      const response = await retryWithBackoff(async () => {
        return await ai.models.generateContent({
          model,
          contents: basePrompt,
          config: {
            systemInstruction,
            temperature: 0.8,
            responseMimeType: "application/json",
            responseSchema: planResponseSchema,
          },
        });
      }, 2, 500);

      const text = response.text;
      if (!text) {
        throw new Error("No plan was generated by the model.");
      }

      console.info(`[GEMINI] Plan generated successfully with model: ${model}`);
      return JSON.parse(text.trim());
    } catch (error) {
      lastError = error;
      const errMessage = String((error as any)?.message || error);
      console.warn(`[GEMINI] Model ${model} failed: ${errMessage}`);
    }
  }

  throw lastError || new Error("All Gemini models failed.");
}

const apiRouter = express.Router();

apiRouter.get("/health", (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(apiKey),
    nodeEnv: process.env.NODE_ENV || "development",
  });
});

// Endpoint to generate starting plans
apiRouter.post("/plan", async (req, res) => {
  try {
    const { input, mode, priorPlan } = req.body;

    if (!input || !input.task) {
      return res.status(400).json({ error: "Input with a task is required." });
    }

    const { task, blocker, energy, durationMinutes } = input;

    // Build the system prompt & instruction based on user intent and state
    const blockerDescriptions: Record<string, string> = {
      too_vague: "The user avoids this because it feels too vague. Help them scope it into a tiny, specific starting canvas.",
      too_big: "The user avoids this because it feels too big. We must isolate a tiny, 100% slice that can easily be started now.",
      low_energy: "The user has low energy. Keep physical and mental effort extremely low, using simple mechanics.",
      anxious: "The user is anxious about this. Be extremely gentle, reassuring, and lower the bar of expectation to zero.",
      boring: "The user finds this boring. Create a fast-moving, high-interaction micro-sprint.",
      unknown_start: "The user does not know where to start. Give them the most logical, low-friction entry point."
    };

    const energyDetails: Record<string, string> = {
      low: "Complexity should be non-existent. No high focus required.",
      medium: "Moderate effort, standard focus, clean step progression.",
      high: "Can deal with slightly higher cognitive load, but still focused purely on starting."
    };

    let basePrompt = `Create a short, direct, highly concrete task initiation starting action plan for a ${durationMinutes}-minute sprint.
The user wants to start moving on this task: "${task}".
Their current blocker is: "${blocker}" (${blockerDescriptions[blocker] || "Unknown blocker"}).
Their energy level is: "${energy}" (${energyDetails[energy] || "Normal"}).`;

    if (mode === "make_smaller") {
      basePrompt += `\n\nCRITICAL CONTEXT (MAKE SMALLER MODE):
The user finds the prior starting plan too heavy, intimidating, or mentally expensive.
Prior starting plan was:
Title: "${priorPlan?.title}"
First physical action: "${priorPlan?.firstAction}"
Steps: ${JSON.stringify(priorPlan?.steps)}

YOU MUST MAKE THIS PLAN EVEN SMALLER, EASIER, AND LESS INTIMIDATING.
Cut the required effort in half. Focus on a single microscopic starting action (e.g., if we asked them to clear 5 files, now ask them to find just 1 specific file, or simply sit at the computer with their hands ready). Lower the effort threshold to absolute zero so there's zero friction. Make the first physical action take less than 20 seconds.`;
    } else if (mode === "regenerate") {
      basePrompt += `\n\nCRITICAL CONTEXT (REGENERATE MODE):
The user want a fresh alternative starting plan.
Prior starting plan was:
Title: "${priorPlan?.title}"
First physical action: "${priorPlan?.firstAction}"
Steps: ${JSON.stringify(priorPlan?.steps)}

YOU MUST CREATE A COMPLETELY DIFFERENT STARTING SPRINT APPROACH OR ALTERNATIVE FIRST STEP.
Do not repeat the prior first action or general path. Tackle it from another angle (e.g. instead of reviewing a file, maybe begin by writing a single line checklist, or sorting items differently, or choosing a completely different micro-aspect).`;
    }

    const systemInstruction = `You are an elite, calm performance coach specializing in overcoming task avoidance, procrastination, and activation friction.
Your exact job is to help young professionals take the very first step. You create a short, extremely focused, action-oriented plan for a specific short duration (5, 10, or 15 minutes).
A start plan is NOT a complete checklist to finish the project. It is simply a container to build momentum for the selected duration.

Guidelines for output parameters:
1. "title": A brief, calm, descriptive 3-5 word title (e.g. 'Setting Up The Board' or 'Inbox Zero Entryway' or 'Desk Clearing Sprint').
2. "firstAction": A single, tiny, immediate physical or digital movement that takes less than 60 seconds (or less than 20 seconds in make_smaller mode) such as opening a blank document, grabbing a garbage bag, sitting in a specific chair, or writing one sentence. Make it super concrete and active.
3. "steps": Exactly 2 to 3 chronological micro-steps specific to the duration, broken down into tiny, low-friction physical actions. The actions must be extremely easy to follow.
4. "doneForNow": A clear, single definition of what 'done-for-now' success looks like for this specific duration (e.g. 'A draft document exists with 3 bulleted headings' or 'Three shirts are folded and placed on the bed'). This relieves pressure by knowing exactly when they can stop.
5. "encouragement": A short, calm, coach-like encouraging line without cheesy productivity jargon or excessive hype (e.g. 'Your job is not to finish this task. Your job is only to create the first step. You have full permission to stop once the timer ends. Let\\'s begin.').

Keep the tone steady, humble, direct, encouraging, and clear of shame or hype.
Strictly return JSON matching the schema. Do not output anything other than raw valid JSON.`;

    const plan = await generatePlanWithGemini(basePrompt, systemInstruction);
    return res.json(plan);

  } catch (error: any) {
    const errMessage = String(error?.message || error);
    const fallbackReason = !apiKey || errMessage.includes("GEMINI_API_KEY")
      ? "missing_api_key"
      : "api_error";
    console.warn(
      `[GEMINI] Live generation failed (${fallbackReason}). Using fallback blueprint.`,
      errMessage
    );
    // Graceful fallback plan generator triggered during high demand, 503, rate-limits or standard API errors
    try {
      const input = req.body && req.body.input ? req.body.input : {};
      const fallbackPlan = generateFallbackPlan(
        input.task || "your assignment",
        input.blocker || "unknown_start",
        input.energy || "medium",
        input.durationMinutes || 10,
        req.body?.mode || "default",
        req.body?.priorPlan
      );
      return res.json({ ...fallbackPlan, fallbackReason });
    } catch (fallbackError) {
      console.error("Double failure: fallback generation crashed as well:", fallbackError);
      return res.status(500).json({ error: error.message || "Failed to generate start plan." });
    }
  }
});

app.use("/api", apiRouter);

// Serve frontend with Vite configuration or statically in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve the built dist assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kickstart Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
