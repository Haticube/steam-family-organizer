;(()=>{
'use strict'
const family='shared-familygroup'
function install(ui,store,friends){
 const cache=new Map(),undo=[]
 function hook(obj,key,fn){
  const orig=obj[key],before=Object.getOwnPropertyDescriptor(obj,key)
  if(typeof orig!=='function')throw Error(key)
  const replacement=function(...args){return fn(orig.apply(this,args),args)}
  Object.defineProperty(obj,key,{value:replacement,writable:true,configurable:true})
  undo.push(()=>{if(obj[key]===replacement){if(before)Object.defineProperty(obj,key,before);else delete obj[key]}})
 }
 function split(source){
  const buckets=new Map()
  for(const app of source.allApps){
   const id=Number(app.owner_account_id)
   const owner=Number.isInteger(id)&&id>0&&id<4294967295?id:0
   if(!buckets.has(owner))buckets.set(owner,[])
   buckets.get(owner).push(app.appid)
  }
  const result=[]
  for(const [owner,ids] of buckets){
   let person
   try{if(owner)person=friends()?.GetFriendState(owner)}catch{}
   const label=owner?'Juegos de '+(person?.display_name||person?.persona?.m_strPlayerName||'cuenta '+owner):'Familia · Sin identificar'
   const id='shared-'+owner
   let item=cache.get(id)
   if(!item||item.displayName!==label||item.apps.size!==ids.length||ids.some(x=>!item.apps.has(x))){
    item=new source.constructor(id,label)
    item.SetApps(ids)
    if(item.id!==id||item.apps.size!==ids.length)throw Error('Formato de colección incompatible')
   }
   result.push(item)
  }
  cache.clear()
  for(const item of result)cache.set(item.id,item)
  return result.sort((a,b)=>a.displayName.localeCompare(b.displayName,'es'))
 }
 const stop=()=>{while(undo.length)undo.pop()();cache.clear()}
 try{
  hook(store,'GetCollection',(value,[id])=>{
   if(value||!/^shared-\d+$/.test(id))return value
   try{
    const source=store.sharedLibrariesCollections.find(c=>c.id===family)
    if(!source)return value
    if(!cache.has(id))split(source)
    return cache.get(id)??value
   }catch{return value}
  })
  hook(ui,'GetCollectionList',list=>{
   if(!Array.isArray(list)||!ui.bIsGameListGroupedBySharedLibraries||ui.bIsGameListSortedByRecent)return list
   const index=list.findIndex(c=>c.id===family)
   if(index<0)return list
   try{
    const parts=split(list[index])
    if(!parts.length)return list
    const ids=new Set(parts.map(c=>c.id))
    if(list.some(c=>ids.has(c.id)&&c.apps.size))return list
    return list.flatMap(c=>c.id===family?parts:ids.has(c.id)?[]:[c])
   }catch(e){console.warn('[Family Organizer] Se conserva el grupo original',e);return list}
  })
 }catch(e){stop();throw e}
 return stop
}

function native(store){
 const key='BIncludeInFamilyGroupCollection',old=store[key]
 if(typeof old!=='function'||typeof store.BIncludeInSharedLibraryCollection!=='function')throw Error('Método de agrupación ausente')
 const before=Object.getOwnPropertyDescriptor(store,key)
 function grouped(app){
  if(!old.call(this,app))return false
  return !this.BIncludeInSharedLibraryCollection(app)
 }
 Object.defineProperty(store,key,{value:grouped,writable:true,configurable:true})
 return ()=>{if(store[key]===grouped){if(before)Object.defineProperty(store,key,before);else delete store[key]}}
}
if(typeof window==='undefined'){module.exports=install;module.exports.native=native;return}
window.__familyOrganizerStop?.()
let store,restore,legacy,doc,timer,notice,fail='',fallback=''
function diagnostic(e){
 if(!e.altKey||!e.shiftKey||e.code!=='KeyF'||e.repeat)return
 notice?.remove()
 const box=doc.createElement('div')
 box.style.cssText='position:fixed;left:12px;bottom:56px;z-index:2147483647;background:#14283e;color:white;padding:16px;border:1px solid #56bafa;white-space:pre-line;font:14px/1.6 Arial;max-width:380px'
 let lines=['Family Organizer 0.4',restore?'Agrupación por cuenta activa':'Sin activar '+fail]
 try{
  const ui=window.uiStore,cols=store.sharedLibrariesCollections
  const summary=arr=>arr.filter(c=>c.id.startsWith('shared-')).map(c=>(c.id===family?'Familia':'Individual')+' ('+c.apps.size+')').join(', ')||'sin grupos'
  lines.push('Steam: '+summary(cols),'Lista: '+summary(ui.GetCollectionList()),'Agrupar por biblioteca: '+(ui.bIsGameListGroupedBySharedLibraries?'sí':'no'))
  if(fallback)lines.push(fallback)
 }catch(err){lines.push(String(err))}
 box.textContent=lines.join('\n')+'\nClic para cerrar'
 box.onclick=()=>box.remove()
 doc.body.append(box);notice=box
}
function tick(){
 if(window.collectionStore&&window.collectionStore!==store){
  legacy?.();restore?.();legacy=restore=null;fallback=''
  store=window.collectionStore
  try{restore=native(store)}catch(err){fail=String(err)}
 }
 if(store&&window.uiStore&&!legacy&&!fallback){
  try{
   if(store.sharedLibrariesCollections.some(c=>c.id===family&&c.apps.size)){
    legacy=install(window.uiStore,store,()=>window.friendStore)
    fallback='Vista almacenada actualizada'
   }
  }catch(err){fallback='Vista almacenada: '+String(err)}
 }
 for(const p of window.g_PopupManager?.GetPopups?.()||[]){
  const name=p.GetName?.()||''
  if(name!=='SP Desktop'&&!name.startsWith('SP Desktop_uid'))continue
  const d=p.window?.document
  if(d&&doc!==d){doc?.removeEventListener('keydown',diagnostic);doc=d;doc.addEventListener('keydown',diagnostic)}
 }
}
timer=setInterval(tick,1500)
window.__familyOrganizerStop=()=>{clearInterval(timer);legacy?.();restore?.();notice?.remove();doc?.removeEventListener('keydown',diagnostic)}
tick()
})()
