import { afterEach, expect, it, vi } from 'vitest';
import { POST } from '../app/api/extract/assisted/route';

vi.mock('../lib/supabase',()=>({
  configured:()=>true,
  supabase:async()=>({
    auth:{getUser:async()=>({data:{user:{id:'test-user'}}})},
    rpc:async()=>({data:true,error:null})
  })
}));

afterEach(()=>{
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('requires consent and verifies Groq suggestions against the supplied text',async()=>{
  vi.stubEnv('GROQ_API_KEY','test-key');
  const fetchMock=vi.fn(async()=>Response.json({choices:[{message:{content:JSON.stringify({
    amountSource:'INR 125',deadlineSource:'2027-06-01'
  })}}]}));
  vi.stubGlobal('fetch',fetchMock);
  const send=(consent:boolean)=>POST(new Request('http://localhost/api/extract/assisted',{
    method:'POST',headers:{origin:'http://localhost'},body:JSON.stringify({text:'Refund INR 125 by 2027-05-01',consent})
  }));
  expect((await send(false)).status).toBe(422);
  expect(fetchMock).not.toHaveBeenCalled();
  const response=await send(true);
  expect(response.status).toBe(200);
  expect(fetchMock).toHaveBeenCalledWith('https://api.groq.com/openai/v1/chat/completions',expect.objectContaining({method:'POST'}));
  expect(await response.json()).toMatchObject({amount:'125',amountSource:'INR 125',deadline:null,deadlineSource:null});
});
