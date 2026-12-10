'use client';
import { useState, type FormEvent } from 'react';
import { addDays } from '../lib/deadlines';
export function DeadlineTool() {
  const [result,setResult]=useState('');
  function calculate(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields=new FormData(event.currentTarget);
    const start=String(fields.get('start'));
    const holidays=String(fields.get('holidays')).split(',').map(value=>value.trim()).filter(Boolean);
    try {setResult('Calculated deadline: '+addDays(start,Number(fields.get('days')),fields.get('mode')==='business'?'business':'calendar',holidays));}
    catch(error){setResult(error instanceof Error?error.message:'Check the start and duration.');}
  }
  return <details className="section panel"><summary>Calculate a deadline</summary><form className="flow section" onSubmit={calculate}><div className="split"><label>Start date<input type="date" name="start" required/></label><label>Days after start<input type="number" name="days" min={0} max={366} step={1} required/></label><label>Count<select name="mode"><option value="calendar">Calendar days</option><option value="business">Business days, Monday to Friday</option></select></label><label>Holidays, comma-separated ISO dates<input name="holidays" placeholder="2027-01-26"/></label></div><div><button className="button secondary">Calculate</button></div><p aria-live="polite">{result}</p></form></details>;
}
