import type { Commitment, CaseEvent, Evidence } from './case';
const at = (day: number) => new Date(Date.UTC(2025, 3, day, 10)).toISOString();
function evidence(day: number, id: string, title: string, text: string, relationship: Evidence['relationship']): CaseEvent {
  return { type:'evidence', at:at(day), label:title, evidence:{ id, title, text, relationship } };
}
function payment(day: number, amount: number, reference: string, evidenceId: string): CaseEvent {
  return { type:'payment', at:at(day), label:'Payment verified · '+reference, amount, reference, evidenceId };
}
function sample(id: string, title: string, party: string, category: string, promise: string, due: string, expected: number | null, extra: CaseEvent[]): Commitment {
  return { id, title, party, category, promise, due, expected, currency:'INR', events:[
    {type:'created', at:at(1), label:'Commitment captured'},
    evidence(1,id+'-original','Original commitment',promise,'Establishes'), ...extra
  ] };
}
export function demoCases(): Commitment[] {
  return [
    sample('refund','Headphone return refund','Northline Audio','Refunds','Northline confirmed a full refund of ₹4,999 by 8 April 2025.','2025-04-08',499900,[
      evidence(9,'refund-revision','Refund approval email','Your refund of ₹3,999 has been approved.','Contradicts'),
      evidence(10,'refund-bank','Bank statement excerpt','Received ₹3,999 from Northline Audio, transaction NL-3842.','Partially fulfils'),
      payment(10,399900,'NL-3842','refund-bank')
    ]),
    sample('deposit','Rental deposit return','Meera Properties','Rental','Return the ₹25,000 rental deposit within 30 days.','2025-05-01',2500000,[]),
    sample('warranty','Coffee machine warranty','Brew & Co.','Warranty','The purchase invoice includes a two-year warranty.','',null,[
      evidence(16,'warranty-reply','Service reply','The service desk states that coverage lasts one year.','Contradicts'),
      {type:'dispute',at:at(16),label:'Warranty coverage disputed',evidenceId:'warranty-reply'}
    ]),
    sample('invoice','Freelance design invoice','Studio Cedar','Payments','Pay ₹18,000 against invoice SC-104 by 18 April 2025.','2025-04-18',1800000,[
      evidence(11,'invoice-bank-a','First transfer','Received ₹7,000 under reference SC-104-A.','Partially fulfils'),
      payment(11,700000,'SC-104-A','invoice-bank-a'),
      evidence(18,'invoice-bank-b','Second transfer','Received ₹5,000 under reference SC-104-B.','Partially fulfils'),
      payment(18,500000,'SC-104-B','invoice-bank-b')
    ]),
    sample('certificate','University certificate','Riverside University','Education','Issue the course completion certificate by 20 April 2025.','2025-04-20',null,[
      evidence(19,'certificate-file','Certificate issued','The signed completion certificate was received on 19 April.','Fulfils'),
      {type:'verified',at:at(19),label:'Certificate receipt confirmed',evidenceId:'certificate-file'}
    ]),
    sample('repair','Kitchen tap repair','Oak Street Repairs','Services','Replace the leaking kitchen tap by Friday, 11 April.','2025-04-11',null,[
      evidence(11,'repair-invoice','Signed service receipt','Tap replaced and checked for leaks on 11 April.','Fulfils'),
      {type:'verified',at:at(11),label:'Repair completion confirmed',evidenceId:'repair-invoice'}
    ])
  ];
}
