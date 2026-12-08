import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return NextResponse.json(
      {
        error:
          'Menu recommender requires GEMINI_API_KEY in Settings > Secrets (or Vercel Environment Variables).',
      },
      { status: 500 }
    );
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const body = await req.json();
    const eventType = String(body?.eventType || 'Lagos Party').slice(0, 120);
    const guestCount = Math.min(Math.max(Number(body?.guestCount || 200), 20), 5000);
    const crowdVibe = String(body?.crowdVibe || 'Classic Lagos Owambe').slice(0, 240);
    const spiceLevel = String(body?.spiceLevel || 'Balanced Lagos Warmth').slice(0, 80);

    const prompt = `You are the Head Culinary Architect at Chop Express, a premier Lagos Nigerian party and corporate catering brand famous for Item 7 mastery, smoky party Jollof, live small chops, and regional swallow stations.

Design a balanced, practical Nigerian event menu recommendation for:
- Event Type: ${eventType}
- Guest Count: ${guestCount} guests
- Crowd & Vibe: ${crowdVibe}
- Spice Calibration: ${spiceLevel}

Recommend authentic Nigerian dishes (such as Smoky Party Jollof, Ofada & Ayamase, Coconut Basmati, Fried Rice, Amala & Abula, Pounded Yam & Efo Riro/Egusi, Seafood Okro, Ofe Nsala, Asun & Suya, Live Puff-Puff & Small Chops, Executive Bento Boxes). Pick the most fitting package tier from strictly: "Classic", "Premium", or "VVIP". Keep descriptions sharp, appetizing, and operational for Lagos logistics.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            menuTitle: {
              type: Type.STRING,
              description: 'A short, appetizing title for this custom Item 7 menu.',
            },
            rationale: {
              type: Type.STRING,
              description:
                '2 concise sentences explaining why this menu fits the guest profile and event scale.',
            },
            mainDishes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 to 4 main rice, swallow, or protein dishes.',
            },
            sideStations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 to 3 live small chops, grill, or beverage stations.',
            },
            recommendedTier: {
              type: Type.STRING,
              description: 'Must be exactly one of: Classic, Premium, or VVIP.',
            },
            tastingNote: {
              type: Type.STRING,
              description: '1 concise calibration tip for the private tasting session.',
            },
          },
          required: [
            'menuTitle',
            'rationale',
            'mainDishes',
            'sideStations',
            'recommendedTier',
            'tastingNote',
          ],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);

    const normalizedTier =
      parsed.recommendedTier === 'Classic' ||
      parsed.recommendedTier === 'Premium' ||
      parsed.recommendedTier === 'VVIP'
        ? parsed.recommendedTier
        : 'Premium';

    return NextResponse.json({
      recommendation: {
        menuTitle: parsed.menuTitle || 'Tailored Lagos Item 7 Lineup',
        rationale:
          parsed.rationale ||
          'Curated to balance authentic Lagos flavor with rapid, piping-hot table service.',
        mainDishes: Array.isArray(parsed.mainDishes) ? parsed.mainDishes : [],
        sideStations: Array.isArray(parsed.sideStations) ? parsed.sideStations : [],
        recommendedTier: normalizedTier,
        tastingNote:
          parsed.tastingNote || 'Calibrate scotch bonnet heat during your pre-event tasting.',
      },
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error('Gemini menu-recommender error:', errMsg);

    const isKeyError = /API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(errMsg);
    return NextResponse.json(
      {
        error: isKeyError
          ? 'Please verify GEMINI_API_KEY in Settings > Secrets (or Vercel Environment Variables).'
          : 'Unable to compose custom menu right now. Please try again or use the curated tabs below.',
      },
      { status: isKeyError ? 403 : 500 }
    );
  }
}
