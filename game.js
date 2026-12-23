const {layouts,at}=require('./public/maps')
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const tile=p=>Math.floor((p.x-30)/60)+19*Math.floor((p.y-105)/60)
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const alive=r=>r.players.filter(p=>p.alive)
function start(r){
 if(!['waiting','over'].includes(r.phase)||r.players.length<2)return
 r.round++
 r.level=(r.round-1)%3
 r.grid=layouts[r.level].join('')
 r.phase='countdown'
 r.tick=-90
 r.hunter={...at(85),stun:0}
 r.ghosts=[]
 r.zone=0
 r.cores=[4,14,156,166].map(at)
 r.winner=null
 r.players.forEach((p,i)=>Object.assign(p,at([0,170,18,152][i]),{
  alive:true,reason:'',dx:0,dy:0,facing:i%2?-1:1,moving:false,heat:0,cool:0,dash:0,
  queued:false,trail:[],sample:null,model:p.model||{},reads:p.reads||0
 }))
}
function open(r,x,y){
 if(x<42||x>1158||y<117||y>633)return false
 for(let u of [-12,12])for(let v of [-12,12])if(r.grid[tile({x:x+u,y:y+v})]==='#')return false
 return true
}
function move(r,p,x,y){
 if(open(r,p.x+x,p.y))p.x+=x
 if(open(r,p.x,p.y+y))p.y+=y
}
// Estimate half-second displacement conditional on heading. Recent turns weigh more.
function learn(p){
 const prev=p.sample
 if(prev){
  let m=p.model[prev.key]??={x:0,y:0,n:0}
  const weight=1/Math.min(6,++m.n)
  m.x+=(p.x-prev.x-m.x)*weight
  m.y+=(p.y-prev.y-m.y)*weight
  p.reads++
 }
 p.sample={x:p.x,y:p.y,key:p.dx+','+p.dy}
}
function chase(r){
 const h=r.hunter,live=alive(r)
 if(!live.length)return
 if(h.stun){h.stun--;return}
 let p=live.find(p=>p.id===h.target)
 if(!p||r.tick%150===0){
  p=live.filter(a=>a!==p).sort((a,b)=>dist(a,h)-dist(b,h))[0]||p
  h.target=p.id
 }
 const m=p.model[p.dx+','+p.dy]
 let goal=p
 if(m&&dist(p,h)>95){
  const x=p.x+m.x,y=p.y+m.y
  if(open(r,x,y))goal={x,y}
 }
 h.aim={x:goal.x,y:goal.y}
 let s=tile(h),e=tile(goal),queue=[s],parent={[s]:-1}
 for(let i=0;i<queue.length&&parent[e]===undefined;i++){
  let n=queue[i]
  for(let t of [n-19,n+19,n-1,n+1])if(Math.abs(t%19-n%19)<=1&&r.grid[t]==='.'&&parent[t]===undefined){
   parent[t]=n;queue.push(t)
  }
 }
 if(parent[e]===undefined)return
 if(e!==s){
  while(parent[e]!==s)e=parent[e]
  goal=at(e)
  // Align with corridor before rounding a corner.
  const center=at(s)
  if(goal.x===center.x&&Math.abs(h.x-center.x)>15||goal.y===center.y&&Math.abs(h.y-center.y)>15)goal=center
 }
 const k=Math.min(1,(6+r.tick/300)/(dist(h,goal)||1))
 move(r,h,(goal.x-h.x)*k,(goal.y-h.y)*k)
}
function kill(r,p,reason){
 p.alive=false;p.reason=reason
 if(p.trail.length)r.ghosts.push({...p.trail[0],path:p.trail,age:-30,id:p.id})
}
function step(r){
 if(!['countdown','play'].includes(r.phase))return
 if(++r.tick<0)return
 r.phase='play'
 r.zone=clamp((r.tick-300)/1500,0,1)
 for(let g of r.ghosts){
  g.age++
  Object.assign(g,g.path[Math.max(0,g.age)%g.path.length])
 }
 for(let p of alive(r)){
  if(p.cool)p.cool--
  if(p.dash)p.dash--
  if(p.queued&&!p.cool){
   p.cool=75;p.dash=7;p.ax=p.dx||(!p.dy?p.facing:0);p.ay=p.dy
  }
  p.queued=false
  let x=p.dash?p.ax:p.dx,y=p.dash?p.ay:p.dy
  if(x)p.facing=x
  p.moving=!!(x||y)
  let v=(p.dash?19:7.6)/(Math.hypot(x,y)||1)
  move(r,p,x*v,y*v)
  if(r.tick%15===0)learn(p)
  p.trail.push({x:p.x,y:p.y,facing:p.facing,moving:p.moving})
  if(p.trail.length>120)p.trail.shift()
  r.cores=r.cores.filter(a=>{
   if(dist(a,p)>26)return true
   p.cool=0;return false
  })
 }
 chase(r)
 for(let p of alive(r)){
  const outside=Math.abs(p.x-600)>570-510*r.zone||Math.abs(p.y-375)>270-210*r.zone
  p.heat=clamp(p.heat+(outside||r.tick>=1800?1:-2),0,60)
  if(p.heat>=60){kill(r,p,'Storm');continue}
  const h=r.hunter
  if(!h.stun&&dist(p,h)<32){
   if(!p.dash){kill(r,p,'Hunter');continue}
   h.stun=33
  }
  const hit=g=>g.age>=0&&dist(g,p)<28
  if(p.dash)r.ghosts=r.ghosts.filter(g=>!hit(g))
  else if(r.ghosts.some(hit))kill(r,p,'Echo')
 }
 const left=alive(r)
 if(left.length<=1){
  r.phase='over';r.winner=left[0]?.id??null
  if(left.length)left[0].wins++
 }
}
function snapshot(r){
 const {phase,round,level,tick,hunter,zone,cores,winner}=r
 return {phase,round,level,tick,hunter,zone,cores,winner,host:r.players[0]?.id,
 players:r.players.map(({id,name,wins,x,y,alive,reason,dash,cool,heat,reads,facing,moving})=>({id,name,wins,x,y,alive,reason,dash,cool,heat,reads,facing,moving})),
 ghosts:r.ghosts.map(({path,...g})=>g)}
}
module.exports={start,step,snapshot,kill}

