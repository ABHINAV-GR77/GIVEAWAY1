import {handle} from './netlify/functions/spin.mjs'
import assert from 'node:assert/strict'
let data=null,etag=0
const BUCKET={get:async()=>data&&({etag,json:async()=>JSON.parse(data)}),put:async(_,s)=>{data=s;return ++etag},delete:async()=>data=null}
const hex=i=>i.toString(16).padStart(32,'0')
async function call(action,i=0,key=i?null:hex(999)){
let body=JSON.stringify({action,r:hex(500),device:hex(i)+'abcd1234',name:'Name'+i,key})
return (await handle(new Request('https://example.org/.netlify/functions/spin',{method:'POST',headers:{cookie:'slvisitor='+hex(i),'content-type':'application/json','content-length':String(body.length)},body}),{BUCKET})).json()
}
assert.equal((await call('create')).open,true)
assert.equal((await call('close',1)).open,true)
for(let i=1;i<=40;i++)assert.equal((await call('join',i)).count,i)
assert.equal((await call('join',2)).count,40)
assert.ok((await call('join',41)).error)
assert.equal((await call('status')).names.length,40)
assert.ok((await call('new')).reset)
assert.ok((await call('status',1)).error)
console.log('passed')
