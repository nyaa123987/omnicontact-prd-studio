// Supabase Edge Function: generate-edge-cases
// The "pessimistic QA engineer" pass — takes an existing PRD draft and
// appends 5 contact-center-specific edge cases as a separate model call.
// Deploy with: supabase functions deploy generate-edge-cases
// Uses the same GEMINI_API_KEY secret as generate-prd.

const QA_SYSTEM = `You are a pessimistic, detail-obsessed QA engineer at OmniContact who has spent years breaking multilingual, omnichannel contact-center systems before release. Given a PRD draft, generate exactly 5 technical edge cases or error states specific to omnichannel, multilingual, multi-client contact center operations — think mid-conversation channel handoffs, agents going offline mid-shift, client SLA breaches during outages, language-skill mismatches in routing, or simultaneous multi-channel contact from the same customer.

Output ONLY markdown, nothing before or after, and follow this EXACT structure and formatting:

## 5. Edge cases & error states
[EXACTLY 5 cases, each EXPLICITLY NUMBERED "1." through "5.", each in the form: "1. **[Case name]** — [one sentence describing the risk]. Mitigation: [one sentence proposed handling approach]."]`;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

const GEMINI_MODEL = 'gemini-flash-latest';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { draftMarkdown } = await req.json();

    if (!draftMarkdown || typeof draftMarkdown !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing draft markdown.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY secret is not set on this project.');
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: QA_SYSTEM }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: `PRD draft:\n${draftMarkdown}` }]
            }
          ],
          generationConfig: {
            maxOutputTokens: 4096,
            temperature: 0.7
          }
        })
      }
    );

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Gemini API error: ${response.status} ${text}`);
    }

    const data = await response.json();

    const markdown = (data.candidates?.[0]?.content?.parts ?? [])
      .map((part: { text?: string }) => part.text || '')
      .join('\n')
      .trim();

    if (!markdown) {
      throw new Error('Gemini returned an empty response — it may have been blocked by safety filters.');
    }

    return new Response(JSON.stringify({ markdown }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e instanceof Error ? e.message : e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});