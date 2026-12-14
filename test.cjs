const install=require('./.millennium/Dist/index.js'),assert=require('node:assert/strict')
class Collection{
 constructor(id,displayName){Object.assign(this,{id,displayName})}
 SetApps(ids){this.apps=new Set(ids)}
}
const family=new Collection('shared-familygroup','Familia'),own={id:'personal'}
family.allApps=Array.from({length:380},(_,i)=>({appid:i+1,owner_account_id:i%2+1}))
const list=[own,family]
const ui={GetCollectionList:()=>list,bIsGameListGroupedBySharedLibraries:true}
const store={GetCollection:id=>list.find(c=>c.id===id),sharedLibrariesCollections:[family]}
const stop=install(ui,store,()=>({GetFriendState:id=>({display_name:id===1?'Ana':'Juan'})}))
const rows=ui.GetCollectionList()
assert.deepEqual(rows.slice(1).map(r=>[r.displayName,r.apps.size]),[['Juegos de Ana',190],['Juegos de Juan',190]])
assert.equal(rows[0],own)
assert.equal(store.GetCollection('shared-1'),rows[1])
assert.equal(store.GetCollection('shared-2'),rows[2])
assert.equal(new Set(rows.slice(1).flatMap(c=>[...c.apps])).size,380)
family.allApps[0].owner_account_id=0
assert.equal(ui.GetCollectionList().length,4)
ui.bIsGameListGroupedBySharedLibraries=false
assert.equal(ui.GetCollectionList(),list)
ui.bIsGameListGroupedBySharedLibraries=true
stop()
assert.equal(ui.GetCollectionList(),list)
assert.equal(store.GetCollection('shared-1'),undefined)
console.log('OK')
