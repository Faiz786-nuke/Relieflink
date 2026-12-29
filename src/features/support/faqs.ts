import type { Faq } from '@/domain/support';

export const FAQS: Faq[] = [
  {
    question: 'How does blockchain technology secure my donations?',
    answer: 'Each donation is written to a shared ledger that cannot be edited afterwards, so it can be followed from gift to distribution. In this demo the ledger is simulated.',
    keywords: ['blockchain', 'ledger', 'fraud', 'transparent', 'transparency'],
  },
  {
    question: 'Are my donations tax-deductible?',
    answer: 'Not in this demo: no money moves and ReliefLink is not a registered nonprofit. You can still download sample receipts from your dashboard to see how it would work.',
    keywords: ['tax', 'deductible', 'deduction', 'receipt', 'receipts'],
  },
  {
    question: 'How quickly do donations reach disaster victims?',
    answer: 'The platform is designed for verified recipients to receive funds within 24 to 48 hours, with emergency cases first.',
    keywords: ['quickly', 'fast', 'long', 'when', 'reach', 'arrive'],
  },
  {
    question: 'How do you verify disaster victims?',
    answer: 'Verification combines a government ID, a location check, photos of the damage, and a cross-check against official disaster records and local authorities.',
    keywords: ['verify', 'verified', 'verification', 'identity', 'id'],
  },
  {
    question: 'Can I track where my specific donation goes?',
    answer: 'Yes. Every donation gets a tracking ID. Sign in and open your dashboard to see each donation with its ID.',
    keywords: ['track', 'tracking', 'follow', 'where'],
  },
  {
    question: 'What percentage of my donation goes to administrative costs?',
    answer: 'The model assumes 3% for running costs, so 97% goes to relief efforts.',
    keywords: ['percentage', 'administrative', 'admin', 'overhead', 'costs', 'fee', 'fees'],
  },
  {
    question: 'Can I set up recurring donations?',
    answer: 'Yes. Choose monthly, quarterly or yearly when you donate. You can cancel a repeating donation at any time from your dashboard.',
    keywords: ['recurring', 'monthly', 'quarterly', 'yearly', 'repeat', 'cancel', 'subscription'],
  },
  {
    question: 'Is my personal and financial information secure?',
    answer: 'Card numbers and ID documents are never saved, and nobody can read your password. Everything else you enter is kept so your dashboard works. You can delete your account at any time from your profile.',
    keywords: ['secure', 'security', 'safe', 'privacy', 'private', 'password', 'card', 'data'],
  },
  {
    question: 'How do you prioritize which disasters to support?',
    answer: 'The general fund weighs severity, the number of people affected, aid already on the way, and how urgent the need is.',
    keywords: ['prioritize', 'prioritise', 'priority', 'choose', 'which', 'disasters'],
  },
  {
    question: 'Can I donate cryptocurrency?',
    answer: 'Yes. Choose "Crypto wallet" at payment. The demo connects a simulated wallet and never contacts your real one.',
    keywords: ['crypto', 'cryptocurrency', 'bitcoin', 'ethereum', 'wallet'],
  },
];
