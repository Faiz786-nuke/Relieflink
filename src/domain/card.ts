export interface CardDetails {
  number: string;
  expiry: string;
  cvv: string;
}

export type CardErrors = Partial<Record<keyof CardDetails, string>>;

/** Published test number. The demo asks people not to use a real card. */
export const TEST_CARD: CardDetails = { number: '4242 4242 4242 4242', expiry: '12/34', cvv: '123' };

const digits = (value: string) => value.replace(/\D/g, '');

function passesLuhn(number: string): boolean {
  let sum = 0;
  [...number].reverse().forEach((char, index) => {
    const doubled = Number(char) * (index % 2 === 1 ? 2 : 1);
    sum += doubled > 9 ? doubled - 9 : doubled;
  });
  return sum % 10 === 0;
}

export function validateCard(card: CardDetails, now = new Date()): CardErrors {
  const errors: CardErrors = {};
  const number = digits(card.number);
  if (number.length < 13 || number.length > 19 || !passesLuhn(number)) {
    errors.number = 'Enter a valid card number.';
  }

  const expiry = /^(\d{2})\s*\/\s*(\d{2})$/.exec(card.expiry.trim());
  const month = Number(expiry?.[1]);
  if (!expiry || month < 1 || month > 12) {
    errors.expiry = 'Enter the expiry date as MM/YY.';
  } else if (new Date(2000 + Number(expiry[2]), month, 1) <= now) {
    errors.expiry = 'This card has expired.';
  }

  if (!/^\d{3,4}$/.test(card.cvv.trim())) errors.cvv = 'Enter the 3 or 4 digit code.';
  return errors;
}

export const formatCardNumber = (value: string) =>
  digits(value).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

export function formatExpiry(value: string): string {
  const raw = digits(value).slice(0, 4);
  return raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw;
}

export const lastFour = (value: string) => digits(value).slice(-4);
