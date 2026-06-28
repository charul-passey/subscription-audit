import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const { statement } = await req.json();
    if (!statement?.trim()) return NextResponse.json({ error: "No statement provided" }, { status: 400 });

    const msg = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      messages: [{
        role: "user",
        content: `Analyze this bank statement and find all recurring subscription charges. For each subscription:
- Identify the name, monthly amount, frequency (monthly/annual/weekly), and category
- Estimate annual cost (if monthly: amount × 12; if annual: amount; if weekly: amount × 52)
- Flag as "expensive" if monthly equivalent >$50, "duplicate" if there are 2+ similar services (e.g. 2 password managers, 3 fitness apps), "forgotten" if it seems like something easily overlooked

Then pick the top 3-5 subscriptions to cut, with a specific reason for each.

Bank statement:
${statement}

Respond ONLY with valid JSON (no markdown fences):
{
  "subscriptions": [
    {
      "name": "Netflix",
      "amount": 15.49,
      "frequency": "monthly",
      "annualCost": 185.88,
      "category": "Entertainment",
      "flags": []
    }
  ],
  "totalMonthly": 0.00,
  "totalAnnual": 0.00,
  "cutList": [
    {
      "name": "...",
      "reason": "...",
      "saving": 0.00
    }
  ],
  "potentialSavings": 0.00
}

Categories must be one of: Entertainment, Fitness, Software, Food, Finance, Productivity, Other.
Flags must be from: expensive, duplicate, forgotten.
totalMonthly and totalAnnual should be the sum of all subscriptions' monthly/annual costs.
potentialSavings should be the sum of monthly savings from the cutList × 12.`
      }]
    });

    const raw = (msg.content[0] as { type: string; text: string }).text.trim()
      .replace(/^```json\s*/i, "").replace(/\s*```$/, "");
    return NextResponse.json(JSON.parse(raw));
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
