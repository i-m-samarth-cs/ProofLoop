import { configured,supabase } from '../../../lib/supabase';
import { commitmentSchema } from '../../../lib/schema';
export async function POST(request:Request) {
  if(!configured()) return Response.json({error:'Accounts are not configured.'},{status:503});
  const origin=request.headers.get('origin');
  if(!origin||origin!==new URL(request.url).origin) return Response.json({error:'Invalid origin.'},{status:403});
  const client=await supabase();
  const {data:{user}}=await client.auth.getUser();
  if(!user) return Response.json({error:'Sign in required.'},{status:401});
  const reader=request.body?.getReader();
  if(!reader) return Response.json({error:'Case data required.'},{status:400});
  const decoder=new TextDecoder();
  let source='',size=0;
  for(;;){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>1_000_000){await reader.cancel();return Response.json({error:'Case is too large.'},{status:413});}source+=decoder.decode(part.value,{stream:true});}
  let body:unknown;
  try{body=JSON.parse(source+decoder.decode());}catch{return Response.json({error:'Invalid case.'},{status:400});}
  const parsed=commitmentSchema.safeParse(body);
  if(!parsed.success) return Response.json({error:'Invalid case or event history.'},{status:422});
  const {error}=await client.rpc('save_commitment',{case_data:parsed.data});
  if(error) return Response.json({error:'The case could not be saved.'},{status:error.code==='40001'?409:400});
  return Response.json({id:parsed.data.id});
}
