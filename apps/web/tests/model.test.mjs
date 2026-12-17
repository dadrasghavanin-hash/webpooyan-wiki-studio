import {test} from "node:test";
import assert from "node:assert/strict";
import {treeRows,parseObject,diffKeys} from "../src/model.ts";
test("tree includes children in order and does not recurse forever",()=>{
 const docs=[{id:"b",parent_id:"a"},{id:"a",parent_id:null},{id:"c",parent_id:"d"},{id:"d",parent_id:"c"}];
 const rows=treeRows(docs);
 assert.deepEqual(rows.map(x=>[x.doc.id,x.depth]),[["a",0],["b",1],["c",0],["d",1]]);
});
test("JSON object shape is required",()=>{assert.deepEqual(parseObject('{"x":1}'),{x:1});for(const s of ["null","[]","1","bad"])assert.throws(()=>parseObject(s))});
test("diff reports changed keys",()=>assert.deepEqual(diffKeys({a:1,b:2},{a:1,c:3}),["b","c"]));
