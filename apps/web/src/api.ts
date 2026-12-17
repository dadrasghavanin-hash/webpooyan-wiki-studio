import type {Doc,Relation,Revision,Json} from "./model";
const url=(import.meta.env.VITE_SUPABASE_URL||"").replace(/\/+$/,"");
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||"";
export const configured=Boolean(url&&key);
export type Session={access_token:string;user:{id:string;email?:string}};
export type Draft={title:string;summary:string;tags:string[];schema_json:Json;content_json:Json;change_reason:string};
async function request<T>(path:string,init:RequestInit={},token?:string):Promise<T>{
 if(!configured)throw new Error("تنظیمات Supabase وارد نشده است.");
 const r=await fetch(url+path,{...init,headers:{apikey:key,"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{}),...init.headers}});
 if(!r.ok){const e=await r.json().catch(()=>({}));throw new Error(r.status===401?"نشست معتبر نیست؛ دوباره وارد شوید.":String(e.message||e.error_description||e.msg||"خطای ارتباط: "+r.status))}
 if(r.status===204)return undefined as T;
 const raw=await r.text();return (raw?JSON.parse(raw):undefined) as T;
}
export const signIn=(email:string,password:string)=>request<Session>("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email,password})});
export const signOut=(s:Session)=>request<void>("/auth/v1/logout",{method:"POST"},s.access_token);
const rep={Prefer:"return=representation"};
export const listDocs=(s:Session)=>request<Doc[]>("/rest/v1/studio_documents?select=*&order=title.asc",{},s.access_token);
export const createDoc=(s:Session,d:Draft,parent_id:string|null,kind:Doc["kind"])=>request<Doc[]>("/rest/v1/studio_documents",{method:"POST",headers:rep,body:JSON.stringify({...d,parent_id,kind})},s.access_token);
export const updateDoc=(s:Session,d:Doc,patch:Draft)=>request<Doc[]>("/rest/v1/studio_documents?id=eq."+encodeURIComponent(d.id)+"&revision=eq."+d.revision,{method:"PATCH",headers:rep,body:JSON.stringify(patch)},s.access_token);
export const listRevisions=(s:Session,id:string)=>request<Revision[]>("/rest/v1/studio_revisions?select=revision,snapshot,change_reason,created_at&document_id=eq."+encodeURIComponent(id)+"&order=revision.desc",{},s.access_token);
export const listRelations=(s:Session)=>request<Relation[]>("/rest/v1/studio_relations?select=id,source_id,target_id,relation_type",{},s.access_token);
export const addRelation=(s:Session,source_id:string,target_id:string,relation_type:string)=>request<Relation[]>("/rest/v1/studio_relations",{method:"POST",headers:rep,body:JSON.stringify({source_id,target_id,relation_type})},s.access_token);
