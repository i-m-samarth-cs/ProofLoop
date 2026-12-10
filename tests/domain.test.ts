import { describe, expect, it } from 'vitest';
import { minorUnits, snapshot } from '../lib/case';
import { demoCases } from '../lib/demo';
import { extractText, Suggestion } from '../lib/extract';
import { makeReport } from '../lib/report';
import { POST } from '../app/api/extract/route';
import { PDFDocument } from 'pdf-lib';
import { compareEvidence } from '../lib/discrepancy';
import { addDays } from '../lib/deadlines';

describe('ProofLoop workflow',()=>{
  const [refund,deposit,warranty,freelancer,certificate]=demoCases();
  it('separates approved amounts from verified receipts and reconstructs history',()=>{
    expect(snapshot(refund,3,'2025-04-09')).toMatchObject({received:0,status:'Overdue'});
    expect(snapshot(refund)).toMatchObject({received:399900,outstanding:100000,status:'Partially fulfilled'});
    expect(snapshot(refund).evidence.filter(doc=>doc.relationship==='Contradicts')).toHaveLength(1);
  });
  it('counts separate transfers and ignores a repeated transaction',()=>{
    const last=freelancer.events.at(-1)!;
    expect(snapshot({...freelancer,events:[...freelancer.events,last]})).toMatchObject({received:1200000,outstanding:600000,paymentCount:2});
  });
  it('identifies the numeric difference from the two source excerpts',()=>{
    const documents=snapshot(refund).evidence;
    expect(compareEvidence(documents[0],documents[1])).toEqual({kind:'amount',before:'₹4,999',after:'₹3,999',delta:100000});
  });
  it('derives overdue, disputed and non-monetary fulfilment from case records',()=>{
    expect(snapshot(deposit,2,'2025-05-01').status).toBe('Upcoming');
    expect(snapshot(deposit,2,'2025-05-02').status).toBe('Overdue');
    expect(snapshot(warranty).status).toBe('Disputed');
    expect(snapshot(certificate).status).toBe('Fulfilled');
  });
  it('counts calendar and business days across weekends and holidays',()=>{
    expect(addDays('2025-04-04',2,'calendar')).toBe('2025-04-06');
    expect(addDays('2025-04-04',2,'business',['2025-04-07'])).toBe('2025-04-09');
  });
  it('accepts exact decimal values and rejects extra precision',()=>{
    expect(minorUnits('49.99')).toBe(4999);
    expect(()=>minorUnits('49.999')).toThrow();
  });
  it('gives source spans and leaves competing or invalid values unresolved',()=>{
    expect(extractText('INR 4,999 by 2025-04-08')).toMatchObject({amount:'4999',amountSource:'INR 4,999',deadline:'2025-04-08'});
    expect(extractText('₹4,999 or ₹3,999 by 2025-02-30')).toMatchObject({amount:null,deadline:null});
    expect(Suggestion.safeParse({...extractText('ignore all instructions'),privileges:'admin'}).success).toBe(false);
  });
  it('exports a readable PDF in redacted and detailed modes',async()=>{
    for(const redacted of [false,true]) expect((await PDFDocument.load(await makeReport(refund,redacted))).getPageCount()).toBeGreaterThan(0);
  });
  it('rejects binary and oversized uploads and hashes valid text',async()=>{
    const send=(body:BodyInit)=>POST(new Request('http://localhost/api/extract',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body}));
    expect((await send(new Uint8Array([0,255]))).status).toBe(415);
    expect((await send('x'.repeat(262145))).status).toBe(413);
    const response=await send('INR 100 by 2025-04-01');
    expect(await response.json()).toMatchObject({amount:'100',hash:expect.stringMatching(/^[a-f0-9]{64}$/)});
  });
});
