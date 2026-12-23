const test=require('node:test'),assert=require('node:assert/strict')
const {start,step,snapshot,kill}=require('./game')
function match(){
 const r={phase:'waiting',round:0,players:[0,1,2,3].map(id=>({id,wins:0}))}
 start(r)
 while(r.tick<0)step(r)
 return r
}
test('learns movement, retains across rounds, keeps histories private',()=>{
 const r=match(),p=r.players[0]
 p.dx=1
 for(let i=0;i<30;i++)step(r)
 assert.ok(p.model['1,0'].x>100)
 assert.ok(r.hunter.aim.x>p.x)
 assert.equal(snapshot(r).players[0].model,undefined)
 r.players.slice(1).forEach(q=>kill(r,q,'Hunter'))
 step(r)
 assert.equal(r.winner,0)
 start(r)
 assert.equal(p.wins,1)
 assert.equal(r.level,1)
 assert.ok(p.model['1,0'].x>100)
 assert.equal(r.ghosts.length,0)
})
test('echo has one second warning, replays trail, and kills on contact',()=>{
 const r=match(),[a,b]=r.players
 a.dx=1;step(r);kill(r,a,'Hunter')
 Object.assign(b,{x:60,y:135})
 for(let i=0;i<29;i++)step(r)
 assert.ok(b.alive)
 step(r)
 assert.equal(b.reason,'Echo')
 step(r)
 assert.ok(r.ghosts[0].x>60)
})
test('dashing breaks active echoes and stuns hunter',()=>{
 const r=match(),p=r.players[0]
 r.ghosts=[{age:2,path:[{x:80,y:135}]}]
 Object.assign(r.hunter,{x:80,y:135})
 p.queued=true;step(r)
 assert.ok(r.hunter.stun&&p.alive&&p.cool)
 assert.equal(r.ghosts.length,0)
})
test('all arenas finish even without player movement',()=>{
 const r=match()
 for(let i=0;i<3;i++){
  start(r)
  for(let j=0;j<2000&&r.phase!=='over';j++)step(r)
  assert.equal(r.level,i)
  assert.equal(r.phase,'over')
 }
})
