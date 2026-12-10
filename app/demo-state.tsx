'use client';
import { createContext, useContext, useState } from 'react';
import { demoCases } from '../lib/demo';
import type { Commitment } from '../lib/case';
function useDemoState(seed?: Commitment[]) {
  const [cases,setCases]=useState(()=>seed ?? demoCases());
  const [dark,setDark]=useState(false);
  return {cases,setCases,dark,setDark,reset:()=>setCases(demoCases())};
}
const DemoContext=createContext<ReturnType<typeof useDemoState>|null>(null);
export function DemoProvider({children,seed}:{children:React.ReactNode;seed?:Commitment[]}) {
  const state=useDemoState(seed);
  return <DemoContext.Provider value={state}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const state=useContext(DemoContext);
  if(!state) throw new Error('Workspace provider missing');
  return state;
}
