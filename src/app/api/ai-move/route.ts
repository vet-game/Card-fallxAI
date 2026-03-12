import { NextRequest, NextResponse } from "next/server";

const providers: Record<
  string,
  {
    models: Record<string, { name: string }>;
    options: { apiKey: string; baseURL: string };
    apiFormat: 'responses' | 'chat';
  }
> = {
  openai: {
    models: {
      "gpt-5.3-codex": { name: "gpt-5.3-codex" },
      "gpt-5.2": { name: "gpt-5.2" },
      "gpt-5.2-codex": { name: "gpt-5.2-codex" },
      "gpt-5.3": { name: "gpt-5.3" },
    },
    options: {
      apiKey: process.env.OPENAI_API_KEY || "",
      baseURL: process.env.OPENAI_BASE_URL || "https://sub2.de5.net/v1",
    },
    apiFormat: 'responses',
  },
  zhipu: {
    models: {
      "GLM-4.7": { name: "GLM-4.7" },
      "GLM-4.7-Flash": { name: "GLM-4.7-Flash" },
      "GLM-4.7-FlashX": { name: "GLM-4.7-FlashX" },
      "glm-4.6v": { name: "GLM-4.6V" },
      "glm-4.5-air": { name: "GLM-4.5-Air" },
    },
    options: {
      apiKey: process.env.ZHIPU_API_KEY || "",
      baseURL: process.env.ZHIPU_BASE_URL || "https://open.bigmodel.cn/api/coding/paas/v4",
    },
    apiFormat: 'chat',
  },
  moonshot: {
    models: {
      "kimi-k2-turbo-preview": { name: "Kimi K2.5" },
      "kimi-k2-0711-preview": { name: "Kimi K2" },
    },
    options: {
      apiKey: process.env.MOONSHOT_API_KEY || "",
      baseURL: process.env.MOONSHOT_BASE_URL || "https://api.moonshot.cn/v1",
    },
    apiFormat: 'chat',
  },
};

const SYSTEM_PROMPT = `You are an AI opponent in a card battle game called "CardfallxAI". You must analyze the game state and choose the best card to play from your hand.

GAME RULES:
- Two players alternate turns. You are Player 1 (the opponent).
- Each turn you play 1 card from your hand.
- Damage = (card damage + your attack - opponent's shield) × modifiers.
- Your goal is to reduce the opponent's HP to 0.

CARD EFFECTS:
- Damage cards: Deal damage to opponent
- Heal cards: Restore your HP (up to max)
- Buff cards: Increase your attack/shield
- Debuff cards: Decrease opponent's attack/shield
- Special cards: Freeze (skip opponent's next card), Double Damage, Prevent Damage, Resurrect, etc.

STRATEGY GUIDELINES:
- If you're low on HP, prioritize healing or defensive cards
- If opponent is low on HP, prioritize damage cards
- Use buff/debuff cards strategically to gain advantage
- If you have Double Damage active, play your strongest damage card
- Consider removing opponent's buffs if they have many

You MUST respond with ONLY a JSON object: {"cardIndex": <number>}
where cardIndex is the 0-based index of the card you want to play from your hand.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { gameState, providerId, modelId, customKey } = body;

    if (!gameState || !providerId || !modelId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const provider = providers[providerId];
    if (!provider) {
      return NextResponse.json(
        { error: `Unknown provider: ${providerId}` },
        { status: 400 },
      );
    }

    // Use custom key if provided, otherwise validate model exists
    const apiKey = customKey || provider.options.apiKey;
    if (!customKey && !provider.models[modelId]) {
      return NextResponse.json(
        { error: `Unknown model: ${modelId}` },
        { status: 400 },
      );
    }


    const { players, level } = gameState;
    const aiHand = players["1"].hand;

    const userMessage = `Current game state:
- Your HP: ${players["1"].hp}/${players["1"].maxHp}, Attack: ${players["1"].atk}, Shield: ${players["1"].def}
- Opponent HP: ${players["0"].hp}/${players["0"].maxHp}, Attack: ${players["0"].atk}, Shield: ${players["0"].def}
- Your active effects: ${
      players["1"].effects
        .map((e: { text?: string }) => e.text)
        .filter(Boolean)
        .join(", ") || "None"
    }
- Opponent active effects: ${
      players["0"].effects
        .map((e: { text?: string }) => e.text)
        .filter(Boolean)
        .join(", ") || "None"
    }
- Level: ${level}

Your hand (choose one to play):
${aiHand.map((card: { name: string; text: string }, i: number) => `${i}: ${card.name} - ${card.text}`).join("\n")}

Respond with ONLY: {"cardIndex": <number>}`;

    let url: string;
    let fetchBody: string;

    if (provider.apiFormat === 'chat') {
      url = `${provider.options.baseURL}/chat/completions`;
      fetchBody = JSON.stringify({
        model: modelId,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ],
        temperature: 0.6,
      });
    } else {
      url = `${provider.options.baseURL}/responses`;
      fetchBody = JSON.stringify({
        model: modelId,
        input: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ],
        stream: false,
        store: false,
      });
    }

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: fetchBody,
    });

    if (!resp.ok) {
      const errorText = await resp.text();
      console.error("LLM API error:", resp.status, errorText);
      return NextResponse.json({
        cardIndex: Math.floor(Math.random() * aiHand.length),
        fallback: true,
        error: `${resp.status}: ${errorText}`,
      });
    }

    const data = await resp.json();
    const content = provider.apiFormat === 'chat'
      ? (data.choices?.[0]?.message?.content || "")
      : (data.output?.[0]?.content?.[0]?.text || "");

    try {
      const match = content.match(/\{[^}]*"cardIndex"\s*:\s*(\d+)[^}]*\}/);
      if (match) {
        const cardIndex = parseInt(match[1], 10);
        if (cardIndex >= 0 && cardIndex < aiHand.length) {
          return NextResponse.json({ cardIndex });
        }
      }
    } catch {
      // parse failed
    }

    return NextResponse.json({
      cardIndex: Math.floor(Math.random() * aiHand.length),
      fallback: true,
    });
  } catch (error) {
    console.error("AI move error:", error);
    try {
      const body = await request.clone().json();
      const handLen = body?.gameState?.players?.["1"]?.hand?.length || 5;
      return NextResponse.json({
        cardIndex: Math.floor(Math.random() * handLen),
        fallback: true,
        error: String(error),
      });
    } catch {
      return NextResponse.json({ cardIndex: 0, fallback: true });
    }
  }
}

export async function GET() {
  const available = Object.entries(providers).map(([id, provider]) => ({
    id,
    models: Object.entries(provider.models).map(([modelId, model]) => ({
      id: modelId,
      name: model.name,
    })),
  }));
  return NextResponse.json({ providers: available });
}
