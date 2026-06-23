import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

const CATEGORY_HINTS = {
  portfolio: 'personal portfolio for a professional or creative',
  business: 'business or company website',
  agency: 'creative agency or studio website',
  restaurant: 'restaurant or food business website',
  ecommerce: 'e-commerce or online store',
  blog: 'personal or professional blog',
  saas: 'SaaS product landing page',
  custom: 'professional website',
};

async function generateWithRetry(model, prompt, retries = 4) {
  for (let i = 0; i < retries; i++) {
    try {
      const result = await model.generateContent(prompt);
      return result;
    } catch (err) {
      const status = err.status;
      const msg = err.message || '';

      const is429 = status === 429 || msg.includes('429') || msg.includes('Too Many Requests') || msg.includes('QuotaFailure');
      const is503 = status === 503 || msg.includes('503') || msg.includes('Service Unavailable');
      const isRetryable = is429 || is503;

      if (isRetryable && i < retries - 1) {
        let waitMs = is503 ? Math.pow(2, i) * 1000 + Math.random() * 500 : 15000;

        try {
          const details = err.errorDetails || [];
          const retryInfo = details.find(d => d['@type']?.includes('RetryInfo'));
          if (retryInfo?.retryDelay) {
            const seconds = parseInt(retryInfo.retryDelay.replace('s', ''), 10);
            if (!isNaN(seconds)) waitMs = (seconds + 5) * 1000;
          }
        } catch { /* use default */ }

        console.log(`Gemini ${status} – retrying in ${Math.round(waitMs / 1000)}s… (attempt ${i + 2}/${retries})`);
        await new Promise(r => setTimeout(r, waitMs));
      } else {
        throw err;
      }
    }
  }
}

router.post('/generate', async (req, res) => {
  const { name, description, style, category } = req.body;

  if (!description?.trim() && !name?.trim()) {
    return res.status(400).json({ error: 'Name or description is required.' });
  }

  const hint = CATEGORY_HINTS[category] || CATEGORY_HINTS.custom;

  const prompt = `You are a professional copywriter generating content for a ${hint}.

Website name: ${name || 'My Website'}
Owner description: ${description || ''}
Design style: ${style || 'Modern'}

Generate realistic, professional, specific content based on the description. 
Return ONLY valid JSON — no markdown, no backticks, no commentary.

{
  "hero": {
    "title": "compelling headline under 8 words based on the description",
    "subtitle": "one punchy tagline under 15 words",
    "ctaText": "action button text 2-4 words"
  },
  "about": {
    "heading": "About",
    "body": "2-3 professional sentences about this person or business, 60-100 words, specific to their description"
  },
  "projects": [
    { "id": 1, "title": "relevant work title", "description": "one specific sentence about it", "image": "" },
    { "id": 2, "title": "relevant work title", "description": "one specific sentence about it", "image": "" },
    { "id": 3, "title": "relevant work title", "description": "one specific sentence about it", "image": "" }
  ],
  "testimonials": [
    { "id": 1, "name": "Full Name", "role": "relevant role", "text": "authentic specific 20-25 word testimonial" },
    { "id": 2, "name": "Full Name", "role": "relevant role", "text": "authentic specific 20-25 word testimonial" },
    { "id": 3, "name": "Full Name", "role": "relevant role", "text": "authentic specific 20-25 word testimonial" }
  ],
  "pricing": [
    { "id": 1, "name": "Starter", "price": "$0", "period": "mo", "features": ["relevant feature", "relevant feature"] },
    { "id": 2, "name": "Pro", "price": "$29", "period": "mo", "features": ["relevant feature", "relevant feature", "relevant feature"] },
    { "id": 3, "name": "Team", "price": "$79", "period": "mo", "features": ["relevant feature", "relevant feature", "relevant feature", "relevant feature"] }
  ],
  "faq": [
    { "id": 1, "q": "relevant question", "a": "clear 1-2 sentence answer" },
    { "id": 2, "q": "relevant question", "a": "clear 1-2 sentence answer" },
    { "id": 3, "q": "relevant question", "a": "clear 1-2 sentence answer" }
  ],
  "team": [
    { "id": 1, "name": "realistic name", "role": "relevant role", "image": "" },
    { "id": 2, "name": "realistic name", "role": "relevant role", "image": "" },
    { "id": 3, "name": "realistic name", "role": "relevant role", "image": "" }
  ],
  "contact": { "email": "", "phone": "", "address": "" },
  "social": { "twitter": "", "instagram": "", "linkedin": "", "github": "" },
  "logo": "",
  "profileImage": ""
}`;

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await generateWithRetry(model, prompt);
    const text = result.response.text();
    const cleaned = text.replace(/```json|```/g, '').trim();
    const content = JSON.parse(cleaned);
    return res.json({ content });
  } catch (err) {
    console.error('AI generate failed:', err);

    const status = err.status;
    const msg = err.message || '';

    const is429 = status === 429 || msg.includes('429') || msg.includes('Too Many Requests') || msg.includes('QuotaFailure');
    const is503 = status === 503 || msg.includes('503') || msg.includes('Service Unavailable');

    const errorMsg = is429
      ? 'AI rate limit reached. Please wait 30 seconds and try again.'
      : is503
      ? 'AI service is temporarily overloaded. Please try again in a moment.'
      : msg.includes('JSON')
      ? 'AI returned invalid data. Please try again.'
      : 'AI generation failed. Please try again.';

    return res.status(is429 ? 429 : is503 ? 503 : 500).json({ error: errorMsg });
  }
});

export default router;