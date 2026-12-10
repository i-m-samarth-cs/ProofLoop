import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { snapshot, type Commitment } from './case';
export async function makeReport(item:Commitment,redact=false) {
  const report=await PDFDocument.create();
  const font=await report.embedFont(StandardFonts.Helvetica);
  const heading=await report.embedFont(StandardFonts.TimesRoman);
  const state=snapshot(item);
  const cash=(amount:number|null)=>amount===null?'Not applicable':item.currency+' '+Math.floor(amount/100)+'.'+String(amount%100).padStart(2,'0');
  const safe=(value:string)=>value.replaceAll('₹','INR ').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/[^\x20-\x7E\n]/g,'?');
  let page=report.addPage();
  let y=page.getHeight()-55;
  function line(content:string,title=false) {
    const size=title?24:11;
    const face=title?heading:font;
    const limit=page.getWidth()-100;
    for(const paragraph of safe(content).split('\n')) {
      let row='';
      for(const char of paragraph) {
        if(face.widthOfTextAtSize(row+char,size)>limit) { draw(row);row=''; }
        row+=char;
      }
      draw(row);
    }
    function draw(value:string) {
      if(y<55) {page=report.addPage();y=page.getHeight()-55;}
      page.drawText(value,{x:50,y,size,font:face,color:rgb(.14,.25,.19)});y-=size+7;
    }
  }
  line('ProofLoop case report',true);
  line(redact?'Redacted case':item.title);
  line('Reference: '+item.id);
  if(!redact){line('Responsible party: '+item.party);line('Original commitment: '+item.promise);}
  line('Status: '+state.status);
  line('Deadline: '+(state.due||'Not recorded'));
  line('Expected: '+cash(state.expected));
  line('Verified received: '+cash(state.received));
  line('Outstanding: '+cash(state.outstanding));
  line('Evidence references',true);
  for(const doc of state.evidence) line((redact?doc.id:doc.title)+' - '+doc.relationship+(doc.hash&&!redact?' - SHA-256 '+doc.hash:''));
  line('Hashes can help verify the integrity of a recorded version.');
  line('Timeline',true);
  for(const event of item.events) line(event.at.slice(0,10)+' - '+(redact?event.type:event.label));
  return report.save();
}
