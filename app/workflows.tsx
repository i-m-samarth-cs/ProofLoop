'use client';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Download, FileText, Pause, Play, Plus } from 'lucide-react';
import { minorUnits, money, resolution, snapshot, type Commitment, type CaseEvent, type Evidence } from '../lib/case';
import { extractText, Suggestion } from '../lib/extract';
import { compareEvidence } from '../lib/discrepancy';
import dynamic from 'next/dynamic';

const RelationshipMap = dynamic(() => import('./relationship-map').then(module => module.RelationshipMap), {ssr:false});

const categories=['Refunds','Payments','Warranty','Services','Rental','Education','Employment','Personal','Other'];
const relationships:Evidence['relationship'][]=['Supports','Contradicts','Revises','Partially fulfils','Fulfils','References','Resolves'];
const now=()=>new Date().toISOString();
const input=(data:FormData,key:string)=>String(data.get(key)??'').trim();
function download(contents:BlobPart,type:string,filename:string) {
  const url=URL.createObjectURL(new Blob([contents],{type}));
  const anchor=document.createElement('a');
  anchor.href=url; anchor.download=filename; anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function EvidenceInput({value,onChange,onFile}:{value:string;onChange:(text:string)=>void;onFile:(hash:string)=>void}) {
  const [message,setMessage]=useState('');
  const [drag,setDrag]=useState(false);
  const [busy,setBusy]=useState(false);
  async function upload(file?:File) {
    if(!file) return;
    setBusy(true);setMessage('Reading file…');
    try {
      const response=await fetch('/api/extract',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:file});
      const body=await response.json();
      if(!response.ok) throw new Error(body.error);
      const parsed=Suggestion.parse({text:body.text,amount:body.amount,amountSource:body.amountSource,deadline:body.deadline,deadlineSource:body.deadlineSource});
      onChange(parsed.text);onFile(body.hash);
      setMessage('File read. Review the source text below.');
    } catch(error) {setMessage(error instanceof Error?error.message:'File could not be read.');}
    finally {setBusy(false);}
  }
  return <div className="flow"><div className="drop" data-active={drag} onDragOver={event=>{event.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={event=>{event.preventDefault();setDrag(false);void upload(event.dataTransfer.files[0]);}}><label>Drop a sample text file here or select one<input type="file" accept=".txt,text/plain" disabled={busy} onChange={event=>void upload(event.target.files?.[0])}/></label><p aria-live="polite">{message}</p></div><label>Source text<textarea required maxLength={12000} value={value} onChange={event=>{onChange(event.target.value);onFile('');}}/></label></div>;
}

export function Capture({onSave,cases,externalExtraction=false}:{onSave:(item:Commitment)=>Promise<void>;cases:Commitment[];externalExtraction?:boolean}) {
  const [source,setSource]=useState('');
  const [fields,setFields]=useState({amount:'',due:'',promise:''});
  const [hash,setHash]=useState('');
  const [review,setReview]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [consent,setConsent]=useState(false);
  const [processing,setProcessing]=useState(false);
  function reviewSource(suggestion:ReturnType<typeof extractText>) {
    setFields({amount:suggestion.amount??'',due:suggestion.deadline??'',promise:source});
    setReview([suggestion.amountSource&&'Amount source: '+suggestion.amountSource,suggestion.deadlineSource&&'Deadline source: '+suggestion.deadlineSource].filter(Boolean).join(' · ')||'No unambiguous amount or ISO date was found.');
  }
  async function reviewExternally() {
    const original=source;
    setProcessing(true);setError('');
    try {
      const response=await fetch('/api/extract/assisted',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:original,consent})});
      const body=await response.json();
      if(!response.ok) throw new Error(body.error);
      reviewSource(Suggestion.parse(body));
    }catch(error){setError(error instanceof Error?error.message:'External processing could not finish.');}
    finally{setProcessing(false);setConsent(false);}
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setError('');setBusy(true);
    const data=new FormData(event.currentTarget);
    try {
      const title=input(data,'title'),party=input(data,'party'),promise=fields.promise.trim();
      if(!title||!party||!promise||!source.trim()) throw new Error('Enter a title, responsible party, promise and source text.');
      if(cases.some(item=>item.title.toLowerCase()===title.toLowerCase() && item.party.toLowerCase()===party.toLowerCase())) throw new Error('A case with this title and responsible party already exists.');
      const at=now();
      const item:Commitment={id:crypto.randomUUID(),title,party,promise,category:input(data,'category'),currency:input(data,'currency'),expected:fields.amount?minorUnits(fields.amount):null,due:fields.due,events:[{type:'created',at,label:'Commitment captured'},{type:'evidence',at,label:'Original commitment',evidence:{id:crypto.randomUUID(),title:'Original commitment',text:source.trim(),relationship:'Establishes',hash:hash||undefined}}]};
      await onSave(item);
    } catch(err) {setError(err instanceof Error?err.message:'Could not save.');}
    finally {setBusy(false);}
  }
  return <><h1>New commitment</h1><p>Capture the original text, then review the details before saving.</p><form className="panel flow section" onSubmit={submit}>
    <EvidenceInput value={source} onChange={setSource} onFile={setHash}/>
    <div><button type="button" className="button secondary" disabled={processing} onClick={()=>reviewSource(extractText(source))}>Review source details</button><p aria-live="polite">{review}</p></div>
    {externalExtraction&&<details><summary>Optional external processing</summary><div className="flow"><p>With your consent, the current source text is sent to Groq to suggest an INR amount and deadline. Review all suggestions before you save.</p><label><span><input type="checkbox" style={{width:'auto'}} checked={consent} onChange={event=>setConsent(event.target.checked)}/> Send this text to Groq for extraction</span></label><div><button type="button" className="button secondary" disabled={!consent||processing||!source.trim()} onClick={()=>void reviewExternally()}>{processing?'Reading source…':'Review with external processing'}</button></div></div></details>}
    <div className="split"><label>Title<input name="title" maxLength={120} required/></label><label>Responsible party<input name="party" maxLength={120} required/></label></div><label>Original promise<textarea required maxLength={12000} value={fields.promise} onChange={event=>setFields({...fields,promise:event.target.value})}/></label>
    <div className="split"><label>Category<select name="category">{categories.map(item=><option key={item}>{item}</option>)}</select></label><label>Deadline<input type="date" value={fields.due} onChange={event=>setFields({...fields,due:event.target.value})}/></label><label>Expected amount<input inputMode="decimal" value={fields.amount} onChange={event=>setFields({...fields,amount:event.target.value})}/></label><label>Currency<select name="currency"><option>INR</option><option>USD</option><option>EUR</option><option>GBP</option></select></label></div>
    {error&&<p role="alert" className="error">{error}</p>}<div><button className="button primary" disabled={busy||processing}>Save commitment</button></div>
  </form></>;
}

export function CaseView({item,onChange,base}:{item:Commitment;onChange:(item:Commitment)=>Promise<void>;base:string}) {
  const state=snapshot(item);
  const [tab,setTab]=useState('Summary');
  const [cursor,setCursor]=useState(item.events.length);
  const [play,setPlay]=useState(false);
  const [adding,setAdding]=useState(false);
  const [source,setSource]=useState('');
  const [hash,setHash]=useState('');
  const [kind,setKind]=useState('evidence');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const [draft,setDraft]=useState(()=>resolution(item));
  const [redact,setRedact]=useState(false);
  const [selectedDoc,setSelectedDoc]=useState('');
  const reduce=useReducedMotion();
  const visibleEvent=item.events[cursor-1];
  const replay=snapshot(item,cursor,visibleEvent?.at.slice(0,10));
  const original=state.evidence.find(doc=>doc.relationship==='Establishes');
  const contradiction=state.evidence.filter(doc=>doc.relationship==='Contradicts'||(doc.relationship==='Supports'&&compareEvidence(original,doc)));
  const amount=(value:number|null)=>value===null?'—':money(value,item.currency);
  useEffect(()=>{
    if(!play || cursor>=item.events.length) return;
    const timer=setInterval(()=>setCursor(index=>Math.min(index+1,item.events.length)),1000);
    return ()=>clearInterval(timer);
  },[play,item.events.length,cursor]);
  async function append(events:CaseEvent[]) {
    setBusy(true);setMessage('');
    try {await onChange({...item,events:[...item.events,...events]});setCursor(item.events.length+events.length);return true;}
    catch(error) {setMessage(error instanceof Error?error.message:'Could not save.');return false;}
    finally {setBusy(false);}
  }
  async function add(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    try {
      const title=input(data,'title');
      if(!title||!source.trim()) throw new Error('Enter an evidence title and source text.');
      if(state.evidence.some(doc=>(hash&&doc.hash===hash)||doc.text===source.trim())) throw new Error('This evidence is already attached.');
      const id=crypto.randomUUID(),at=now();
      const relationship=kind==='payment'?'Partially fulfils':kind==='verified'?'Fulfils':kind==='revision'?'Revises':input(data,'relationship') as Evidence['relationship'];
      const events:CaseEvent[]=[{type:'evidence',at,label:title,evidence:{id,title,text:source.trim(),hash:hash||undefined,relationship}}];
      if(kind==='payment') {
        const reference=input(data,'reference'), received=minorUnits(input(data,'amount'));
        if(!reference||!received) throw new Error('Enter a transaction reference and a positive payment.');
        if(item.events.some(previous=>previous.type==='payment'&&previous.reference.toLowerCase()===reference.toLowerCase())) throw new Error('This transaction reference is already recorded.');
        events.push({type:'payment',at,label:'Payment verified · '+reference,reference,amount:received,evidenceId:id});
      }
      if(kind==='verified') events.push({type:'verified',at,label:'Outcome confirmed',evidenceId:id});
      if(kind==='revision') {
        const revisedAmount=input(data,'revisedAmount');
        const expected=revisedAmount?minorUnits(revisedAmount):state.expected;
        const due=input(data,'revisedDue')||state.due;
        if(expected===state.expected&&due===state.due) throw new Error('Enter a revised deadline or amount.');
        events.push({type:'revision',at,label:'Agreed revision recorded',expected,due,evidenceId:id});
      }
      if(await append(events)) {setAdding(false);setSource('');setHash('');setKind('evidence');setTab('Evidence');}
    } catch(error) {setMessage(error instanceof Error?error.message:'Could not add evidence.');}
  }
  async function report() {
    setMessage('');
    try {
      const { makeReport }=await import('../lib/report');
      const pdf=await makeReport(item,redact);
      const copy=new ArrayBuffer(pdf.length);new Uint8Array(copy).set(pdf);
      download(copy,'application/pdf','proofloop-case.pdf');
    } catch {setMessage('The report could not be generated.');}
  }
  function documents(documents:Evidence[]) {
    return <div className="flow">{documents.map(doc=><details className="panel" key={doc.id} id={'evidence-'+doc.id} open={selectedDoc===doc.id || undefined}><summary>{doc.title} · {doc.relationship}</summary><p className="doc">{doc.text}</p>{doc.hash&&<p>SHA-256 {doc.hash}</p>}</details>)}</div>;
  }
  return <><Link href={base+'/commitments'} className="back">All commitments</Link><h1>{item.title}</h1><p>{item.party} · {item.category} {state.due&&' · Due '+state.due}</p><div className="actions section"><span className="tag">{state.status}</span><button className="button primary" onClick={()=>setAdding(!adding)}><Plus size={16}/> Add evidence</button><button className="button secondary" onClick={()=>void report()}><Download size={16}/> Download report</button><label><input type="checkbox" checked={redact} onChange={event=>setRedact(event.target.checked)}/> Redact report</label></div>
  {message&&<p role="status" className="section error">{message}</p>}
  {adding&&<form className="section panel flow" onSubmit={add}><h2>Add supporting evidence</h2><label>Evidence title<input name="title" maxLength={120} required/></label><EvidenceInput value={source} onChange={setSource} onFile={setHash}/>
  <label>Record as<select value={kind} onChange={event=>setKind(event.target.value)}><option value="evidence">Supporting document</option><option value="revision">Agreed revision</option>{state.expected!==null&&<option value="payment">Payment received and verified</option>}{state.expected===null&&<option value="verified">Completed outcome verified</option>}</select></label>
  {kind==='payment'?<div className="split"><label>Transaction reference<input required name="reference" maxLength={120}/></label><label>Verified amount ({item.currency})<input required name="amount" inputMode="decimal"/></label></div>:kind==='evidence'&&<label>Relationship<select name="relationship">{relationships.map(rel=><option key={rel}>{rel}</option>)}</select></label>}
  {kind==='revision'&&<div className="split"><label>Revised deadline<input type="date" name="revisedDue"/></label>{state.expected!==null&&<label>Revised amount ({item.currency})<input name="revisedAmount" inputMode="decimal"/></label>}</div>}
  <div className="actions"><button className="button primary" disabled={busy}>Save evidence</button><button type="button" className="button secondary" onClick={()=>setAdding(false)}>Cancel</button></div></form>}
  <div className="tabs" aria-label="Case sections">{['Summary','Evidence','Compare','Promise Replay','Resolution'].map(name=><button key={name} aria-pressed={name===tab} onClick={()=>{setTab(name);setPlay(false);}}>{name}</button>)}</div>
  <motion.section className="section" key={tab} initial={reduce?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:reduce?0:.18}}>
  {tab==='Summary'&&<><h2>Original commitment</h2><p className="panel">{item.promise}</p>{state.expected!==null&&<div className="metrics">{[['Expected',state.expected],['Verified received',state.received],['Outstanding',state.outstanding]].map(([label,value])=><div className="metric" key={label}><span>{label}</span><b>{amount(value as number|null)}</b></div>)}</div>}<div className="section actions">{state.status==='Fulfilled'&&<button className="button secondary" disabled={busy} onClick={()=>void append([{type:'reopened',at:now(),label:'Case reopened'}])}>Reopen case</button>}{state.due&&<button className="button secondary" onClick={()=>{const date=state.due.replaceAll('-','');download(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ProofLoop//Deadlines//EN','BEGIN:VEVENT','UID:'+item.id+'@proofloop.local','DTSTAMP:'+now().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+date,'SUMMARY:ProofLoop commitment deadline','END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar','proofloop-deadline.ics');}}>Download deadline</button>}</div></>}
  {tab==='Evidence'&&<><h2>Evidence relationships</h2><RelationshipMap title={item.title} evidence={state.evidence} onSelect={id=>{setSelectedDoc(id);document.getElementById('evidence-'+id)?.scrollIntoView({block:'nearest'});}}/><div className="section">{documents(state.evidence)}</div></>}
  {tab==='Compare'&&<><h2>Compare supporting records</h2>{contradiction.length?<div className="flow">{contradiction.map(doc=>{
    const difference=compareEvidence(original,doc);
    return <div className="split" key={doc.id}><article className="panel"><h3>{original?.title??'Original promise'}</h3><p>{original?.text??item.promise}</p></article><article className="panel"><h3>{doc.title}</h3><p>{doc.text}</p><span className="tag alert">{doc.relationship==='Contradicts'?'Flagged contradiction':'Possible contradiction'}</span>{difference&&<p><strong>{difference.before} → {difference.after}</strong>{difference.kind==='amount'&&' · Difference '+money(difference.delta,'INR')}</p>}</article></div>;
  })}</div>:<p>No contradictory evidence has been flagged.</p>}{contradiction.length>0 && !!state.outstanding&&<p className="section">Outstanding balance from verified payments: <strong>{amount(state.outstanding)}</strong></p>}</>}
  {tab==='Promise Replay'&&<><h2>Promise Replay</h2><div className="panel"><div className="actions"><button className="button secondary" onClick={()=>{if(play&&cursor<item.events.length){setPlay(false);return;}if(cursor>=item.events.length)setCursor(1);setPlay(true);}}>{play&&cursor<item.events.length?<><Pause size={16}/> Pause</>:<><Play size={16}/> Play history</>}</button><span>Event {cursor} of {item.events.length}</span></div><input className="replay" aria-label="Replay event" type="range" min="1" max={item.events.length} value={cursor} onChange={event=>{setCursor(Number(event.target.value));setPlay(false);}}/><h3>{visibleEvent?.label}</h3><p>{visibleEvent?.at.slice(0,10)} · {replay.status}{replay.due?' · Due '+replay.due:''}</p>{replay.expected!==null&&<p>Originally promised {amount(item.expected)} · Verified {amount(replay.received)}</p>}</div><ol className="timeline">{item.events.map((event,index)=><li key={index}><button className="button secondary" aria-current={index+1===cursor?'step':undefined} onClick={()=>{setCursor(index+1);setPlay(false);}}><FileText size={14}/>{event.label}</button> <small>{event.at.slice(0,10)}</small></li>)}</ol>{documents(replay.evidence)}</>}
  {tab==='Resolution'&&<div className="flow"><h2>Prepare a follow-up</h2><label>Message draft<textarea rows={8} value={draft} onChange={event=>setDraft(event.target.value)}/></label><div className="actions"><button className="button secondary" onClick={()=>setDraft(resolution(item))}>Use current case details</button><button className="button secondary" onClick={async()=>{try{await navigator.clipboard.writeText(draft);setMessage('Draft copied.');}catch{setMessage('Select the draft text to copy it.');}}}>Copy</button><button className="button secondary" onClick={()=>download(draft,'text/plain','proofloop-follow-up.txt')}>Download draft</button><button className="button primary" disabled={busy||!draft.trim()} onClick={()=>void append([{type:'followup',at:now(),label:'Follow-up draft saved',text:draft}]).then(saved=>{if(saved)setMessage('Draft saved to case history.');})}>Save to history</button></div></div>}
  </motion.section></>;
}
