import { minorUnits, type Evidence } from './case';
import { extractText } from './extract';
export function compareEvidence(original:Evidence|undefined, candidate:Evidence) {
  if(!original) return null;
  const before=extractText(original.text), after=extractText(candidate.text);
  if(before.amount && after.amount) {
    try{
      const delta=minorUnits(before.amount)-minorUnits(after.amount);
      if(delta) return { kind:'amount' as const, before:before.amountSource, after:after.amountSource, delta:Math.abs(delta) };
    }catch{/* Amount outside supported range. */}
  }
  if(before.deadline && after.deadline && before.deadline!==after.deadline) return {kind:'deadline' as const,before:before.deadline,after:after.deadline};
  return null;
}
