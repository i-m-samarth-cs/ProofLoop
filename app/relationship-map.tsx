'use client';
import { Background, ReactFlow, type Node, type Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Evidence } from '../lib/case';
export function RelationshipMap({title,evidence,onSelect}:{title:string;evidence:Evidence[];onSelect:(id:string)=>void}) {
  const nodes:Node[]=[{id:'promise',position:{x:0,y:0},data:{label:title},draggable:false},...evidence.map((doc,index)=>({id:doc.id,position:{x:220,y:index*65},data:{label:doc.title},draggable:false}))];
  const edges:Edge[]=evidence.map(doc=>({id:doc.id,source:'promise',target:doc.id,label:doc.relationship,style:{stroke:'#698372'}}));
  return <div className="panel graph" aria-label="Evidence relationship map"><ReactFlow nodes={nodes} edges={edges} fitView minZoom={.35} nodesConnectable={false} onNodeClick={(_,node)=>{if(node.id!=='promise')onSelect(node.id);}}><Background gap={18} color="#adc2b2"/></ReactFlow></div>;
}
