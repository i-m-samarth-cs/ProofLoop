export function addDays(start:string,days:number,mode:'calendar'|'business',holidays:string[]=[],workingDays=[1,2,3,4,5]) {
  const date=new Date(start+'T12:00:00Z');
  if(!Number.isFinite(date.valueOf())||date.toISOString().slice(0,10)!==start||!Number.isInteger(days)||days<0||days>366||!workingDays.length||workingDays.some(day=>!Number.isInteger(day)||day<0||day>6)) throw new Error('Choose a valid starting date and a duration from 0 to 366 days.');
  const exceptions=new Set(holidays);
  let remaining=days;
  while(remaining>0) {
    date.setUTCDate(date.getUTCDate()+1);
    if(mode==='calendar'||(workingDays.includes(date.getUTCDay())&&!exceptions.has(date.toISOString().slice(0,10)))) remaining--;
  }
  return date.toISOString().slice(0,10);
}
