import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Infinity } from 'lucide-react';
import { configured } from '../../lib/supabase';
import { AccountForm } from '../account-form';
export default async function Page({params}:{params:Promise<{account:string}>}) {
  const {account}=await params;
  const titles:Record<string,string>={'sign-in':'Sign in','sign-up':'Create an account','recover':'Recover your password','set-password':'Set a new password'};
  if(!Object.hasOwn(titles,account)) notFound();
  return <main className="wrap"><header className="site-head"><Link href="/" className="brand"><Infinity/>ProofLoop</Link><Link href="/demo" className="button secondary">Try the demo</Link></header><section className="editorial" style={{maxWidth:460,margin:'auto'}}><h2>{titles[account]}</h2>{configured()?<AccountForm mode={account}/>:<p role="status">Accounts require a configured Supabase project. The sample workspace is available without an account.</p>}<div className="actions"><Link href="/sign-in">Sign in</Link><Link href="/sign-up">Sign up</Link><Link href="/recover">Forgot password?</Link></div></section></main>;
}
