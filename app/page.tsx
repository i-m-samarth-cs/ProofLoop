import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Check, FileText, Infinity, ShieldCheck } from 'lucide-react';
import { Preview } from './preview';

export default function Home() {
  return <main>
    <header className="site-head wrap"><Link className="brand" href="/"><Infinity/>ProofLoop</Link><nav aria-label="Main"><a href="#how">How it works</a><a href="#privacy">Privacy</a></nav><Link className="button plain" href="/sign-in">Sign in</Link></header>
    <section className="hero wrap">
      <div><div className="kicker"><span/> Because promises shouldn’t disappear.</div><h1>Life is full of promises.<br/><em>Keep track of the ones that matter.</em></h1><p>From pending refunds and warranties to payments and everyday commitments, ProofLoop helps you stay organized, protect your records and make sure nothing gets forgotten.</p><div className="actions"><Link className="button primary" href="/sign-up">Get started <ArrowUpRight size={17}/></Link><Link className="button secondary" href="/demo/case/refund">Explore a live example</Link></div></div>
      <Preview/>
    </section>
    <section className="promise-strip"><div className="wrap"><span><FileText/> Keep the original promise</span><span><CalendarDays/> Know when it’s due</span><span><Check/> Verify what arrived</span></div></section>
    <section id="how" className="wrap editorial"><div className="kicker">From promised to proven</div><h2>One case for the whole story.</h2><ol className="story">{['A full refund is promised.','The promised date passes.','A smaller payment arrives.','The case shows the remaining balance.','Receipts and messages are linked to the case.','A second payment can close the gap.'].map(step=><li key={step}>{step}</li>)}</ol><Link className="button primary" href="/demo/case/refund">Open the refund case</Link></section>
    <section id="privacy" className="privacy"><div className="wrap editorial"><ShieldCheck/><h2>Your records are personal.</h2><p>The demo starts with fictional records and keeps your edits in memory. Use sample material when exploring it.</p><details><summary>Does every commitment need a payment?</summary><p>You can track repairs, certificates, warranties and other commitments without entering an amount.</p></details><details><summary>Can I export a case?</summary><p>Open a case to download a PDF with its evidence references, financial summary and timeline.</p></details><Link className="button primary" href="/demo">Try ProofLoop</Link></div></section>
    <footer className="wrap site-head"><Link className="brand" href="/"><Infinity/>ProofLoop</Link><span>Because promises shouldn’t disappear.</span></footer>
  </main>;
}
