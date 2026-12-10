import { z } from 'zod';
const id=z.uuid();
const text=(max:number)=>z.string().trim().min(1).max(max);
const amount=z.number().int().min(0).max(999999999999);
const due=z.union([z.literal(''),z.iso.date()]);
const base={at:z.iso.datetime(),label:text(300)};
const event=z.discriminatedUnion('type',[
  z.strictObject({...base,type:z.literal('created')}),
  z.strictObject({...base,type:z.literal('evidence'),evidence:z.strictObject({id,title:text(120),text:text(12000),relationship:z.enum(['Establishes','Supports','Contradicts','Revises','Partially fulfils','Fulfils','References','Resolves']),hash:z.string().regex(/^[a-f0-9]{64}$/).optional()})}),
  z.strictObject({...base,type:z.literal('payment'),amount:amount.min(1),reference:text(120),evidenceId:id}),
  z.strictObject({...base,type:z.literal('revision'),due,expected:amount.nullable(),evidenceId:id}),
  z.strictObject({...base,type:z.literal('verified'),evidenceId:id}),
  z.strictObject({...base,type:z.literal('dispute'),evidenceId:id}),
  z.strictObject({...base,type:z.literal('reopened')}),
  z.strictObject({...base,type:z.literal('followup'),text:text(12000)})
]);
export const commitmentSchema=z.strictObject({id,title:text(120),party:text(120),category:text(40),promise:text(12000),due,expected:amount.nullable(),currency:z.enum(['INR','USD','EUR','GBP']),events:z.array(event).min(2).max(500)}).superRefine((item,ctx)=>{
  const evidence=new Set<string>(),payments=new Set<string>();
  function issue(message:string){ctx.addIssue({code:'custom',message});}
  if(item.events[0].type!=='created'||item.events[1].type!=='evidence'||item.events[1].evidence.relationship!=='Establishes') issue('Original commitment evidence is missing.');
  for(const [index,entry] of item.events.entries()){
    if(index && (entry.at<item.events[index-1].at||entry.type==='created')) issue('Invalid event order.');
    if(entry.type==='evidence'){if(evidence.has(entry.evidence.id)) issue('Duplicate evidence ID.');evidence.add(entry.evidence.id);}
    if('evidenceId' in entry && !evidence.has(entry.evidenceId)) issue('Evidence must precede its claim.');
    if(entry.type==='payment'){const key=entry.reference.toLowerCase();if(payments.has(key)) issue('Duplicate payment reference.');payments.add(key);}
  }
});
