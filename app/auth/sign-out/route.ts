import { configured,supabase } from '../../../lib/supabase';
export async function POST(request:Request) {
  const url=new URL(request.url);
  if(request.headers.get('origin')!==url.origin) return new Response(null,{status:403});
  if(configured()) await (await supabase()).auth.signOut();
  return Response.redirect(new URL('/',url),303);
}
