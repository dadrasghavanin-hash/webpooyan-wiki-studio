export type Json = Record<string, unknown>;
export type Doc = {id:string;parent_id:string|null;title:string;kind:"folder"|"document";summary:string;tags:string[];schema_json:Json;content_json:Json;revision:number;change_reason:string;updated_at:string};
export type Relation = {id:string;source_id:string;target_id:string;relation_type:string};
export type Revision = {revision:number;snapshot:Json;change_reason:string;created_at:string};
export function treeRows(docs:Doc[]): {doc:Doc;depth:number}[] {
  const seen=new Set<string>(); const result:{doc:Doc;depth:number}[]=[];
  const walk=(id:string|null,depth:number)=>{for(const d of docs.filter(x=>x.parent_id===id)){if(seen.has(d.id))continue;seen.add(d.id);result.push({doc:d,depth});walk(d.id,depth+1)}};
  walk(null,0);
  for(const d of docs)if(!seen.has(d.id)){seen.add(d.id);result.push({doc:d,depth:0});walk(d.id,1)}
  return result;
}
export function parseObject(value:string):Json {
 const result:unknown=JSON.parse(value);
 if(result===null||typeof result!=="object"||Array.isArray(result))throw new Error("مقدار باید یک شیء JSON باشد.");
 return result as Json;
}
export function diffKeys(before:Json,after:Json):string[] {
 return [...new Set([...Object.keys(before),...Object.keys(after)])].filter(k=>JSON.stringify(before[k])!==JSON.stringify(after[k]));
}
