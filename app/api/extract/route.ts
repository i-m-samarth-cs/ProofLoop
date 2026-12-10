import { createHash } from 'node:crypto';
import { extractText } from '../../../lib/extract';
export async function POST(request:Request) {
  if(!request.headers.get('content-type')?.startsWith('application/octet-stream')) return Response.json({error:'Send the text file as bytes.'},{status:415});
  const reader=request.body?.getReader();
  if(!reader) return Response.json({error:'A file is required.'},{status:400});
  const chunks:Uint8Array[]=[];
  let size=0;
  for(;;) {
    const result=await reader.read();
    if(result.done) break;
    size+=result.value.byteLength;
    if(size>262144) {await reader.cancel();return Response.json({error:'The sample file must be under 256 KB.'},{status:413});}
    chunks.push(result.value);
  }
  const bytes=Buffer.concat(chunks);
  try {
    const content=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
    if(!content.trim() || /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(content)) throw new Error('Binary content');
    return Response.json({...extractText(content),hash:createHash('sha256').update(bytes).digest('hex')});
  } catch {
    return Response.json({error:'Choose a plain UTF-8 text file.'},{status:415});
  }
}
