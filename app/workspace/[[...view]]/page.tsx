import { redirect } from 'next/navigation';
import { configured,supabase } from '../../../lib/supabase';
import { commitmentSchema } from '../../../lib/schema';
import { DemoProvider } from '../../demo-state';
import { Workspace } from '../../workspace';
export default async function Page({params}:{params:Promise<{view?:string[]}>}) {
  if(!configured()) redirect('/sign-in');
  const client=await supabase();
  const {data:{user}}=await client.auth.getUser();
  if(!user) redirect('/sign-in');
  const {data,error}=await client.from('commitments').select('id,title,party,category,promise,due,expected,currency,commitment_events(sequence,event)').eq('owner_id',user.id).order('created_at',{ascending:false});
  if(error) throw new Error('Could not load commitments.');
  const cases=(data??[]).flatMap(({commitment_events,...entry})=>{
    const parsed=commitmentSchema.safeParse({...entry,due:entry.due??'',events:commitment_events.sort((a,b)=>a.sequence-b.sequence).map(event=>event.event)});
    return parsed.success?[parsed.data]:[];
  });
  return <DemoProvider key={user.id} seed={cases}><Workspace view={(await params).view??[]} base="/workspace" externalExtraction={Boolean(process.env.GROQ_API_KEY)}/></DemoProvider>;
}
