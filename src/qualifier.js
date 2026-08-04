// Simple rule-based lead qualifier. Replace with LLM/LangChain integration later.
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /(?:\+?\d{1,3})?[\s-.]?(?:\(?\d{2,4}\)?[\s-.]?)?\d{3,4}[\s-.]?\d{3,4}/;

function scoreText(text) {
  const lower = (text || '').toLowerCase();
  let score = 0;
  const positive = ['price', 'pricing', 'demo', 'buy', 'purchase', 'contract', 'quote', 'trial'];
  const negative = ['support', 'help', 'issue', 'problem', 'bug'];
  positive.forEach(k => { if (lower.includes(k)) score += 2; });
  negative.forEach(k => { if (lower.includes(k)) score -= 1; });
  if (lower.includes('interested') || lower.includes('need')) score += 1;
  return score;
}

async function qualifyLead({ from, text, raw }) {
  const emailMatch = (text || '').match(EMAIL_RE) || (JSON.stringify(raw) || '').match(EMAIL_RE);
  const phoneMatch = (text || '').match(PHONE_RE) || (JSON.stringify(raw) || '').match(PHONE_RE);

  const score = scoreText(text);
  const hasContact = !!emailMatch || !!phoneMatch;
  const isQualified = score >= 2 || hasContact;

  const lead = {
    id: `lead_${Date.now()}`,
    from,
    text: text || '',
    qualified: isQualified,
    score,
    contact: {
      email: emailMatch ? emailMatch[0] : null,
      phone: phoneMatch ? phoneMatch[0] : null
    },
    intent: guessIntent(text),
    raw
  };

  return lead;
}

function guessIntent(text) {
  const lower = (text || '').toLowerCase();
  if (!text) return 'unknown';
  if (lower.match(/price|pricing|cost|quote/)) return 'pricing';
  if (lower.match(/demo|trial|test/)) return 'demo';
  if (lower.match(/support|help|issue|problem/)) return 'support';
  if (lower.match(/careers|job/)) return 'recruiting';
  return 'general_interest';
}

module.exports = { qualifyLead };
