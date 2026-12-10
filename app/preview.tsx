'use client';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, FileText, Receipt } from 'lucide-react';
const steps = [
  {name:'Promised', amount:'₹0', progress:0, caption:'Refund confirmation captured'},
  {name:'Partial payment', amount:'₹3,999', progress:80, caption:'Bank record linked to the case'},
  {name:'Fulfilled', amount:'₹4,999', progress:100, caption:'Illustration of a verified final payment'}
];
export function Preview() {
  const [step,setStep] = useState(1);
  const reduce = useReducedMotion();
  const current=steps[step];
  return <div className="hero-visual">
    <div className="receipt"><Receipt size={21}/><strong>RETURN RECEIPT</strong><span>Northline Audio</span><hr/><span>Refund approved</span><b>₹4,999</b></div>
    <div className="preview-card"><div className="preview-head"><span><FileText size={17}/> Refund case</span><span className="tag">{current.name}</span></div><h2>Headphone return</h2><p>Northline Audio</p><div className="preview-amount"><strong>{current.amount}</strong><span>of ₹4,999 verified</span></div><div className="progress"><motion.div initial={false} animate={{width:current.progress+'%'}} transition={{duration:reduce ? 0 : .35}}/></div><div className="preview-caption" aria-live="polite"><Check size={15}/>{current.caption}</div></div>
    <div className="preview-steps" aria-label="Preview stages">{steps.map((item,index)=><button key={item.name} aria-pressed={index===step} onClick={()=>setStep(index)}>{item.name}</button>)}</div>
  </div>;
}
