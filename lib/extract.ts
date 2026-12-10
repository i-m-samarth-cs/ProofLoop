import { z } from 'zod';
export const Suggestion = z.object({text:z.string(),amount:z.string().nullable(),amountSource:z.string().nullable(),deadline:z.string().nullable(),deadlineSource:z.string().nullable()}).strict();
export function extractText(text:string) {
  const amounts=Array.from(text.matchAll(/(?:₹|INR\s*)(\d[\d,]*(?:\.\d{1,2})?)(?![\d.,])/gi));
  const dates=Array.from(text.matchAll(/\b\d{4}-\d{2}-\d{2}\b/g)).filter(match=>{
    const date = new Date(match[0]);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0,10)===match[0];
  });
  const amount=amounts.length===1 ? amounts[0] : null;
  const deadline=dates.length===1 ? dates[0][0] : null;
  return Suggestion.parse({text,amount:amount ? amount[1].replaceAll(',','') : null,amountSource:amount?.[0]??null,deadline,deadlineSource:deadline});
}
