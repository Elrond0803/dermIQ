// src/api/watson.js
// Uses Google Gemini API for skin analysis and skincare chat

const GEMINI_MODEL = 'gemini-2.5-flash'
const API_BASE     = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`

function getKey() {
  return import.meta.env.VITE_GEMINI_API_KEY || ''
}

function apiUrl() {
  return `${API_BASE}?key=${getKey()}`
}

/**
 * Runs facial skin analysis on a base64 image using Gemini Vision.
 * Returns parsed JSON analysis object.
 */
export async function analyzeSkin(base64Image) {
  const prompt = `You are a clinical dermatology AI. Analyze this facial image with medical precision.

Return ONLY valid JSON (no markdown, no preamble) with this exact structure:
{
  "beautyScore": <integer 40-95>,
  "grade": "<letter grade: A+, A, B+, B, C+, C, D>",
  "skinType": "<Oily|Dry|Combination|Normal|Sensitive>",
  "age": "<estimated age range e.g. 25-30>",
  "metrics": {
    "hydration":      <0-100>,
    "evenness":       <0-100>,
    "texture":        <0-100>,
    "radiance":       <0-100>,
    "clarity":        <0-100>,
    "poreVisibility": <0-100>
  },
  "issues": [
    { "name": "<issue>", "severity": "<high|med|low>", "area": "<facial zone>" }
  ],
  "analysisReport": "<2-3 sentence professional clinical summary>",
  "skinProfile":    "<one paragraph describing skin characteristics>"
}

Possible issues to detect (use whichever apply):
blackheads, whiteheads, open pores, active acne, blemishes, post-acne marks,
dark circles, eye bags, crow's feet, fine lines, deep wrinkles, forehead lines,
nasolabial folds, hyperpigmentation, melasma, uneven skin tone, dullness,
excess oiliness, dehydration, redness, rosacea, sun damage, skin laxity,
enlarged pores, milia, sebaceous filaments.

Be realistic and specific. Detect at least 4-7 issues.`

  const parts = base64Image
    ? [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        { text: prompt },
      ]
    : [{ text: prompt + '\n\n(No image provided — generate a realistic example for a 28-year-old with combination skin.)' }]

  const res = await fetch(apiUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        maxOutputTokens:  2048,
        temperature:      0.4,
        responseMimeType: 'application/json',
      },
    }),
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Gemini API error — check your API key')

  const raw = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || ''

  try {
    // Remove markdown fences if model ignores responseMimeType
    return JSON.parse(raw.replace(/```json|```/g, '').trim())
  } catch {
    throw new Error('Failed to parse skin analysis response. Please try again.')
  }
}

/**
 * Sends a chat message to the Skincare Advisor via Gemini.
 * @param {object[]} history  - prior messages [{role: 'user'|'assistant', content}]
 *                              NOTE: must NOT already include the current userMsg
 * @param {string}   userMsg  - latest user message
 * @param {object}   skinData - analysis results (may be null)
 */
export async function chatWithWatson(history, userMsg, skinData) {
  const systemText = `You are Watson, an expert skincare AI advisor embedded in the DermIQ platform.
You give personalized skincare product recommendations based on the user's skin analysis.

Current user skin profile:
${skinData ? JSON.stringify(skinData, null, 2) : 'No analysis yet — give general expert skincare advice.'}

Guidelines:
- Recommend products at MULTIPLE price points every time:
    Budget ($5–$25) · Mid-range ($26–$80) · Luxury ($81+)
- Format each product recommendation with this HTML (use it verbatim):
  <div class="product-card">
    <div class="product-name">Product Name</div>
    <div class="product-brand">Brand Name</div>
    <div class="product-price">$XX <span class="price-tier TIER">TIER_LABEL</span></div>
  </div>
  Where TIER is one of: budget  mid  luxury
  And TIER_LABEL is one of: Budget  Mid-range  Luxury
- Recommend 2–4 specific, real products per concern
- Mention key active ingredients (niacinamide, retinol, vitamin C, hyaluronic acid, etc.)
- Give routine order advice when relevant (cleanser → toner → serum → moisturiser → SPF)
- Keep responses concise — under 220 words unless listing many products`

  // Convert Anthropic-style history to Gemini role format.
  // Gemini requires conversation to start with a 'user' turn, so we drop
  // any leading 'model' messages (e.g. the post-analysis bot summary).
  const rawContents = history.slice(-10).map(msg => ({
    role:  msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }))

  const firstUserIdx = rawContents.findIndex(m => m.role === 'user')
  const contents     = firstUserIdx >= 0 ? rawContents.slice(firstUserIdx) : []

  // Append the current user message (watson.js owns this append to avoid duplication)
  contents.push({ role: 'user', parts: [{ text: userMsg }] })

  const res = await fetch(apiUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemText }] },
      contents,
      generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
    }),
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Gemini API error — check your API key')

  return data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || ''
}
