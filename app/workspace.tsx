'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { CalendarDays, CircleHelp, FileText, FolderOpen, House, Infinity, Moon, Plus, RotateCcw, Search, Sun, Wallet, Inbox } from 'lucide-react';
import { useDemo } from './demo-state';
import { CaseView, Capture } from './workflows';
import { DeadlineTool } from './deadline-tool';
import { money, snapshot, type Commitment } from '../lib/case';

const navigation = [
  ['', 'Overview', House], ['/commitments','Commitments',FolderOpen], ['/evidence','Evidence',FileText], ['/calendar','Calendar',CalendarDays], ['/resolution','Resolution',Inbox], ['/finance','Finances',Wallet], ['/help','Help',CircleHelp]
] as const;

export function Workspace({view,base='/demo',externalExtraction=false}:{view:string[];base?:string;externalExtraction?:boolean}) {
  const page=view[0] ?? '';
  const router=useRouter();
  const {cases,setCases,dark,setDark,reset}=useDemo();
  const [command,setCommand]=useState(false);
  const [query,setQuery]=useState('');
  const [currency,setCurrency]=useState('INR');
  const [resetOpen,setResetOpen]=useState(false);
  const selected=cases.find(item=>item.id===view[1]);
  const isDemo=base==='/demo';
  async function save(item:Commitment) {
    if(!isDemo) {
      const response=await fetch('/api/cases',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item)});
      if(!response.ok) throw new Error('The case could not be saved. Please try again.');
    }
    setCases(items=>items.some(other=>other.id===item.id) ? items.map(other=>other.id===item.id ? item : other) : [item,...items]);
  }
  useEffect(()=>{
    function key(event:KeyboardEvent) {
      if((event.ctrlKey||event.metaKey) && event.key.toLowerCase()==='k') {event.preventDefault();setCommand(open=>!open);}
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[]);
  const matches=(item:Commitment,search:string)=>[item.title,item.party,item.category,item.promise,...item.events.flatMap(event=>event.type==='evidence'?[event.evidence.title,event.evidence.text]:event.type==='payment'?[event.reference]:[])].some(value=>value.toLowerCase().includes(search.trim().toLowerCase()));
  const caseLink=(item:Commitment)=>base+'/case/'+item.id;
  const active=cases.filter(item=>snapshot(item).status!=='Fulfilled');
  const attention=active.filter(item=>['Overdue','Partially fulfilled','Disputed','Awaiting evidence'].includes(snapshot(item).status));
  const finance=cases.filter(item=>item.currency===currency && snapshot(item).expected!==null);
  const totals=finance.reduce((sum,item)=>{
    const state=snapshot(item);
    return [sum[0]+(state.expected??0),sum[1]+state.received,sum[2]+(state.outstanding??0)];
  },[0,0,0]);
  function rows(items:Commitment[]) {
    return items.length ? <div className="rows">{items.map(item=>{
      const state=snapshot(item);
      return <Link className="row" key={item.id} href={caseLink(item)}><span><b>{item.title}</b><small>{item.party} · {item.category}{state.due?' · '+state.due:''}</small></span><span className={'tag '+(['Overdue','Disputed','Partially fulfilled'].includes(state.status)?'alert':'')}>{state.status}</span></Link>;
    })}</div> : <p className="panel">No commitments to show.</p>;
  }
  function nav(mobile=false) {
    return navigation.slice(0,mobile?5:undefined).map(([path,label,Icon])=><Link key={path} aria-current={page===path.slice(1)?'page':undefined} href={base+path}><Icon size={18}/>{label}</Link>);
  }
  return <div className="workspace" data-theme={dark?'dark':undefined}>
    <aside className="side"><Link href="/" className="brand"><Infinity/>ProofLoop</Link><Link href={base+'/new'} className="button primary"><Plus size={17}/> New commitment</Link><nav aria-label="Workspace">{nav()}</nav><div className="side-footer"><button className="button secondary" onClick={()=>setDark(!dark)}>{dark?<Sun size={16}/>:<Moon size={16}/>} {dark?'Light':'Dark'} mode</button>{isDemo&&<button className="button secondary" onClick={()=>setResetOpen(true)}><RotateCcw size={16}/> Reset demo</button>}</div></aside>
    <div className="desk"><header className="topbar"><Link href={base} className="demo-label"><Infinity size={19}/>{isDemo?'Demo workspace':'Personal workspace'}</Link><div className="actions"><button className="button plain" aria-label="Search workspace" onClick={()=>setCommand(true)}><Search size={17}/></button><Link className="button primary" href={base+'/new'}><Plus size={16}/> Capture</Link>{!isDemo&&<form action="/auth/sign-out" method="post"><button className="button secondary">Sign out</button></form>}</div></header>
    <main className="content">
    {page===''&&<><div className="kicker">Your commitments</div><h1>Personal overview</h1><p>{isDemo?'Explore fictional cases, add sample evidence and see how outcomes change.':'Review your commitments and the evidence behind them.'}</p><div className="metrics"><div className="metric"><span>Needs attention</span><b>{attention.length}</b></div><div className="metric"><span>Upcoming</span><b>{active.filter(item=>snapshot(item).status==='Upcoming').length}</b></div><div className="metric"><span>Fulfilled</span><b>{cases.length-active.length}</b></div></div><section className="section"><h2>Needs your attention</h2>{rows(attention)}</section><section className="section"><h2>Completed</h2>{rows(cases.filter(item=>snapshot(item).status==='Fulfilled'))}</section></>}
    {page==='commitments'&&<><h1>All commitments</h1><input className="search" aria-label="Filter commitments" placeholder="Search commitments" value={query} onChange={event=>setQuery(event.target.value)}/><section className="section">{rows(cases.filter(item=>matches(item,query)))}</section></>}
    {page==='new'&&<Capture cases={cases} externalExtraction={externalExtraction} onSave={async item=>{await save(item);router.push(caseLink(item));}}/>}
    {page==='case'&&(selected?<CaseView key={selected.id} item={selected} onChange={save} base={base}/>:<><h1>Case unavailable</h1><Link href={base}>Back to overview</Link></>)}
    {page==='evidence'&&<><h1>Evidence library</h1><input className="search" aria-label="Search evidence" placeholder="Search evidence" value={query} onChange={event=>setQuery(event.target.value)}/><section className="section flow">{cases.flatMap(item=>snapshot(item).evidence.filter(doc=>(doc.title+' '+doc.text+' '+item.title).toLowerCase().includes(query.toLowerCase())).map(doc=><details className="panel" key={item.id+doc.id}><summary>{doc.title} · {item.title}</summary><p className="doc">{doc.text}</p><Link className="back" href={caseLink(item)}>Open case</Link></details>))}</section></>}
    {page==='calendar'&&<><h1>Deadline agenda</h1><p>Recorded deadlines in chronological order.</p><section className="section">{rows(cases.filter(item=>snapshot(item).due).sort((a,b)=>snapshot(a).due.localeCompare(snapshot(b).due)))}</section><DeadlineTool/></>}
    {page==='resolution'&&<><h1>Resolution center</h1><p>Open a case to compare evidence or prepare a follow-up draft.</p><section className="section">{rows(attention)}</section></>}
    {page==='finance'&&<><h1>Financial overview</h1><label className="flow">Currency<select value={currency} onChange={event=>setCurrency(event.target.value)}>{Array.from(new Set(['INR',...cases.map(item=>item.currency)])).map(code=><option key={code}>{code}</option>)}</select></label><div className="metrics">{['Expected','Verified received','Outstanding'].map((label,i)=><div key={label} className="metric"><span>{label}</span><b>{money(totals[i],currency)}</b></div>)}</div><section className="section"><h2>Included cases</h2>{rows(finance)}</section></>}
    {page==='help'&&<><h1>Help center</h1><details><summary>How do I record a payment?</summary><p>Open the case, choose Add evidence, and enter a bank record alongside its unique transaction reference and amount.</p></details><details><summary>How does Promise Replay work?</summary><p>Open the Replay tab to inspect the case after each recorded event.</p></details>{isDemo&&<button className="button secondary" onClick={()=>setResetOpen(true)}>Reset demo</button>}</>}
    </main></div><nav className="mobile" aria-label="Mobile workspace">{nav(true)}</nav>
    <Dialog.Root open={command} onOpenChange={setCommand}><Dialog.Portal><Dialog.Overlay className="overlay"/><Dialog.Content className="dialog flow"><Dialog.Title>Find a commitment</Dialog.Title><Dialog.Description>Search by title, responsible party, reference or evidence.</Dialog.Description><input className="search" aria-label="Search cases" value={query} onChange={event=>setQuery(event.target.value)}/><div className="rows">{cases.filter(item=>matches(item,query)).slice(0,8).map(item=><Link key={item.id} className="row" href={caseLink(item)} onClick={()=>setCommand(false)}>{item.title}</Link>)}</div><Link className="button primary" href={base+'/new'} onClick={()=>setCommand(false)}>Capture a commitment</Link><Dialog.Close className="button secondary">Close</Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root>
    <Dialog.Root open={resetOpen} onOpenChange={setResetOpen}><Dialog.Portal><Dialog.Overlay className="overlay"/><Dialog.Content className="dialog flow"><Dialog.Title>Reset the demo?</Dialog.Title><Dialog.Description>This removes the sample changes made in this session.</Dialog.Description><div className="actions"><Dialog.Close className="button secondary">Cancel</Dialog.Close><button className="button primary" onClick={()=>{reset();setResetOpen(false);router.push(base);}}>Reset demo</button></div></Dialog.Content></Dialog.Portal></Dialog.Root>
  </div>;
}
