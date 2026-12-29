export interface Faq {
  question: string;
  answer: string;
  /** Words that make live chat offer this answer. */
  keywords: string[];
}

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

const FALLBACKS = [
  'I can help with account settings, donations, or general platform questions. What would you like to know?',
  "I'm here to help. Could you give me a few more details?",
  'For donation questions, check your dashboard, or send a message from the Contact page.',
];

const words = (text: string) => text.toLowerCase().match(/[a-z]+/g) ?? [];

/** Answers from the FAQ when a keyword matches, otherwise rotates through general replies. */
export function replyTo(message: string, faqs: Faq[], turn: number): string {
  const asked = new Set(words(message));
  if (['emergency', 'urgent', 'danger', 'hurt', 'injured', 'trapped'].some((word) => asked.has(word))) {
    return 'If you or someone near you is in danger, call your local emergency number now. This chat is a demo and nobody is monitoring it.';
  }
  let best: Faq | undefined;
  let bestScore = 0;
  for (const faq of faqs) {
    const score = faq.keywords.filter((keyword) => asked.has(keyword)).length;
    if (score > bestScore) [best, bestScore] = [faq, score];
  }
  return best?.answer ?? FALLBACKS[turn % FALLBACKS.length]!;
}
