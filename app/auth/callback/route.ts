import { configured,supabase } from '../../../lib/supabase';
export async function GET(request:Request) {
  const url=new URL(request.url), code=url.searchParams.get('code');
  if(code&&configured()){
    const client=await supabase();
    const {error}=await client.auth.exchangeCodeForSession(code);
    if(!error)return Response.redirect(new URL(url.searchParams.has('recovery')?'/set-password':'/workspace',url));
  }
  return Response.redirect(new URL('/sign-in',url));
}
