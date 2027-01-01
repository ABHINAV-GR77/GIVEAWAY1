import {getStore} from '@netlify/blobs'

export default async function(request){
 if(request.method==='GET')return Response.json({service:'SpinLive',ready:true})
 const store=getStore({name:'spinlive-rooms',consistency:'strong'})
 return handle(request,{BUCKET:{
 async get(path){const v=await store.getWithMetadata(path,{type:'json'});return v&&{etag:v.etag,json:async()=>v.data}},
 async put(path,data,{onlyIf}){const result=await store.set(path,data,onlyIf.etagMatches?{onlyIfMatch:onlyIf.etagMatches}:{onlyIfNew:true});return result.modified},
 delete:path=>store.delete(path)
 }})
}
const fresh=()=>crypto.randomUUID().replaceAll('-','')
const valid=(s)=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s)
export async function handle(req,env){
 const url=new URL(req.url),bucket=env.BUCKET
 const headers=new Headers({'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'})
 let cookie=req.headers.get('Cookie')?.match(/(?:^|; *)slvisitor=([a-f0-9]{32})(?:;|$)/)?.[1]
 const send=(d)=>Response.json(d,{headers})
 const fail=(error)=>send({error})
 if(req.method!=='POST'||req.headers.get('Content-Type')!=='application/json'||Number(req.headers.get('Content-Length')||0)>3000)return fail('Invalid request.')
 if(!cookie){cookie=fresh();headers.set('Set-Cookie','slvisitor='+cookie+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800')}
 try{
 const {key,r,action,device,name}=await req.json()
 if(!valid(r)||typeof device!=='string'||!/^[a-f0-9]{40}$/.test(device))return fail('Invalid invite. Request a new link.')
 const path='rooms/'+r+'.json'
 for(let attempt=0;attempt<7;attempt++){
 const file=await bucket.get(path)
 if(!file&&!(action==='create'&&valid(key)))return fail('Room unavailable. Ask for a fresh invite.')
 const room=file?await file.json():{key,open:true,entries:[],created:Date.now()}
 const host=valid(key)&&key===room.key
 if(key&&!host)return fail('Invalid host session.')
 if(host&&action==='new'){await bucket.delete(path);return send({reset:true})}
 if(Date.now()-room.created>86400000)return fail('Room expired. Start a new giveaway.')
 const entries=room.entries
 let change=!file
 if(host&&action==='close'&&room.open){room.open=false;change=true}
 let prior=entries.find((e)=>e.cookie===cookie||e.device===device)
 if(action==='join'&&!prior){
 if(!room.open||entries.length>=40)return fail('Registration closed.')
 const label=String(name||'').normalize('NFKC').replace(/[\p{Cf}\p{Cc}]/gu,'').trim().replace(/\s+/g,' ')
 if(!/[\p{L}\p{N}]/u.test(label)||label.length>30)return fail('Enter a name of up to 30 characters.')
 if(entries.some((e)=>e.label.toLowerCase()===label.toLowerCase()))return fail('Name taken. Try a unique handle.')
 prior={cookie,device,label};entries.push(prior);change=true
 if(entries.length===40)room.open=false
 }
 if(change&&!await bucket.put(path,JSON.stringify(room),{onlyIf:file?{etagMatches:file.etag}:{etagDoesNotMatch:'*'}})){
 await new Promise(ok=>setTimeout(ok,60+Math.random()*180));continue
 }
 return send(host?{room:r,open:room.open,names:entries.map((e)=>e.label)}:{open:room.open,count:entries.length,joined:prior?.label})
 }
 return fail('Busy. Please try once more.')
 }catch{return fail('Unable to sync. Please retry.')}
}