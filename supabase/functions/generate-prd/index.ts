// Supabase Edge Function: generate-prd
// Deploy with: supabase functions deploy generate-prd
// Set the secret first: supabase secrets set GEMINI_API_KEY=your-gemini-key

const DRAFT_SYSTEM = `You are a senior product manager at OmniContact, a pan-African multilingual Business Process Outsourcing company headquartered in Harare, Zimbabwe (part of the Econet Group). OmniContact runs omnichannel contact centers (voice, chat, email, social) on behalf of client businesses in telecom, EdTech, InsureTech and other verticals. Products you spec are usually internal tools used by contact center agents, team leads/supervisors, QA analysts, workforce management staff, and client account managers, integrated with telephony/PBX systems, CRM platforms, and multilingual routing engines.

Given raw, messy feature notes, draft a comprehensive PRD. Ground every section in the realities of a multilingual, multi-client, multi-channel contact center: things like call/chat routing, agent language-skill tagging, client SLAs, shift and rostering constraints, and cross-channel handoffs. Be precise and avoid filler.

Output ONLY markdown, nothing before or after, and follow this EXACT structure and formatting — do not deviate from the list markers shown:

# [Feature name]
## 1. Objective & success metrics (KPIs)
[2-4 sentences of context, then a bulleted list of 3-5 KPIs, each line starting with "- " (dash, space). Do not write the KPIs as plain paragraphs.]
## 2. User personas affected
[A bulleted list, each line starting with "- **Persona name**: one-line description"]
## 3. Core user stories
[EXACTLY 5 stories, each on its own line, EXPLICITLY NUMBERED "1." through "5." (not dashes, not unnumbered), each in the form: "1. As a [persona], I want to [action], so that [benefit]."]
## 4. Out of scope
[A bulleted list, each line starting with "- " (dash, space), of things explicitly excluded from this version]`;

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
    const { notes, vertical, channel } = await req.json();

    if (!notes || typeof notes !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing feature notes.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY secret is not set on this project.');
    }

    const userPrompt = `Feature notes:\n${notes}\n\nClient vertical: ${vertical}\nPrimary channel(s): ${channel}`;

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
            parts: [{ text: DRAFT_SYSTEM }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userPrompt }]
            }
          ],
          generationConfig: {
            maxOutputTokens: 8192,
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