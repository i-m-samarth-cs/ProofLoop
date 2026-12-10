export type Relationship = 'Establishes' | 'Supports' | 'Contradicts' | 'Revises' | 'Partially fulfils' | 'Fulfils' | 'References' | 'Resolves';
export type Evidence = { id: string; title: string; text: string; relationship: Relationship; hash?: string };
export type CaseEvent = { at: string; label: string } & (
  | { type: 'created' }
  | { type: 'evidence'; evidence: Evidence }
  | { type: 'payment'; amount: number; reference: string; evidenceId: string }
  | { type: 'revision'; due: string; expected: number | null; evidenceId: string }
  | { type: 'verified'; evidenceId: string }
  | { type: 'dispute'; evidenceId: string }
  | { type: 'reopened' }
  | { type: 'followup'; text: string }
);
export type Commitment = { id: string; title: string; party: string; category: string; promise: string; due: string; expected: number | null; currency: string; events: CaseEvent[] };

export function minorUnits(value: string) {
  const match = /^(\d{1,10})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) throw new Error('Enter a valid amount with up to two decimal places.');
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

export function money(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, minimumFractionDigits: amount % 100 ? 2 : 0 }).format(amount / 100);
}

export function snapshot(commitment: Commitment, count = commitment.events.length, today = new Date().toISOString().slice(0, 10)) {
  let expected = commitment.expected;
  let due = commitment.due;
  let verified = false;
  let disputed = false;
  const payments = new Map<string, number>();
  const evidence: Evidence[] = [];
  for (const event of commitment.events.slice(0, count)) {
    if (event.type === 'evidence') evidence.push(event.evidence);
    if (event.type === 'payment' && evidence.some(item => item.id === event.evidenceId)) {
      const key = event.reference.trim().toLowerCase();
      if (key && Number.isSafeInteger(event.amount) && event.amount > 0 && !payments.has(key)) payments.set(key, event.amount);
    }
    if (event.type === 'revision' && evidence.some(item => item.id === event.evidenceId)) {
      expected = event.expected;
      due = event.due;
    }
    if (event.type === 'verified' && evidence.some(item => item.id === event.evidenceId)) { verified = true; disputed = false; }
    if (event.type === 'dispute' && evidence.some(item => item.id === event.evidenceId)) disputed = true;
    if (event.type === 'reopened') { verified = false; disputed = true; }
  }
  const received = [...payments.values()].reduce((sum, amount) => sum + amount, 0);
  const outstanding = expected === null ? null : Math.max(0, expected - received);
  const days = due ? Math.round((Date.parse(due) - Date.parse(today)) / 86400000) : null;
  const status = disputed ? 'Disputed' : (expected === null ? verified : outstanding === 0) ? 'Fulfilled' : received > 0 ? 'Partially fulfilled' : days !== null && days < 0 ? 'Overdue' : !evidence.length ? 'Awaiting evidence' : days !== null && days <= 7 ? 'Upcoming' : 'Active';
  return { expected, due, received, outstanding, evidence, status, days, paymentCount: payments.size };
}

export function resolution(commitment: Commitment) {
  const state = snapshot(commitment);
  const balance = state.outstanding ? ` My records show ${money(state.received, commitment.currency)} received and ${money(state.outstanding, commitment.currency)} outstanding.` : '';
  return `Hello ${commitment.party},\n\nI’m following up on ${commitment.title}. The original commitment was: ${commitment.promise}${balance}${state.due ? ` The recorded deadline was ${state.due}.` : ''}\n\nCould you confirm the current status and the next step? I have kept the supporting records and can provide relevant copies.\n\nThank you.`;
}
