'use client';
import { createBrowserClient } from '@supabase/ssr';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
export function AccountForm({mode}:{mode:string}) {
  const router=useRouter();
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setMessage('');
    const form=new FormData(event.currentTarget),email=String(form.get('email')??''),password=String(form.get('password')??'');
    const client=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
    const callback=location.origin+'/auth/callback';
    try {
      if(mode==='recover'){const result=await client.auth.resetPasswordForEmail(email,{redirectTo:callback+'?recovery=1'});if(result.error)throw result.error;setMessage('If the address is registered, check your inbox for a reset link.');}
      else if(mode==='set-password'){const result=await client.auth.updateUser({password});if(result.error)throw result.error;router.push('/workspace');}
      else if(mode==='sign-up'){const result=await client.auth.signUp({email,password,options:{emailRedirectTo:callback}});if(result.error)throw result.error;if(result.data.session)router.push('/workspace');else setMessage('Check your inbox to confirm your account.');}
      else {const result=await client.auth.signInWithPassword({email,password});if(result.error)throw result.error;router.push('/workspace');}
    } catch {setMessage('The request could not be completed. Check your details or try again.');}
    finally {setBusy(false);}
  }
  return <form className="panel flow" onSubmit={submit}>{mode!=='set-password'&&<label>Email<input name="email" type="email" autoComplete="email" required/></label>}{mode!=='recover'&&<label>Password<input name="password" type="password" minLength={mode==='sign-in'?1:8} autoComplete={mode==='sign-in'?'current-password':'new-password'} required/></label>}<button className="button primary" disabled={busy}>{mode==='recover'?'Send reset link':'Continue'}</button><p aria-live="polite">{message}</p></form>;
}
