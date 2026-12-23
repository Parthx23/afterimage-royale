const colors=[mint,gold,'#bc9aff','#ff9369'],maps=['Neon District','The Foundry','Night Market']
let ws,state,me,room,level,grid,player,frame=0,prev,received,playing=false
const msg=t=>$('output').textContent=t
$('#name').value=localStorage.royaleName||''
$('#code').value=new URLSearchParams(location.search).get('room')||''
if($('#code').value)$('#home').append($('#create'))
poster()
function connect(type){
 const name=$('#name').value.trim(),code=$('#code').value.trim().toUpperCase()
 if(!name)return $('#name').focus()
 if(type==='join'&&!code)return $('#code').focus()
 localStorage.royaleName=name
 msg('Connecting…')
 if(ws)ws.close()
 const s=ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/play')
 s.onopen=()=>s.send(JSON.stringify({type,name,code}))
 s.onmessage=e=>{
  if(s!==ws)return
  const data=JSON.parse(e.data)
  if(data.error){msg(data.error);ws=null;s.close();return}
  if(data.code){
   me=data.id;room=data.code
   history.replaceState(null,'','?room='+room)
   $('#pin').textContent=$('#code').value=room
   $('#home').hidden=true;$('#room').hidden=false;msg('')
   return
  }
  prev=state;state=data;received=performance.now()
  if(['waiting','over'].includes(data.phase))lobby()
  else if(!playing){
   playing=true;prev=null;document.body.classList.add('play')
   $('section').hidden=true;$('#touch').hidden=false
   level=data.level;grid=layouts[level].join('');paintRoof()
   sendInput()
  }
 }
 s.onclose=()=>{
  if(s!==ws)return
  ws=null;state=null;stop()
  $('#home').hidden=false;$('#room').hidden=true
  $('h1').innerHTML='ESCAPE<br><em>ROYALE</em>'
  msg('Disconnected. Join again or create a room.')
 }
}
function stop(){
 $('#stick i').style.transform=''
 playing=false;keys.clear();joy=[0,0];document.body.classList.remove('play')
 $('section').hidden=false;$('#touch').hidden=true;poster()
}
function lobby(){
 stop()
 const over=state.phase==='over',winner=state.players.find(p=>p.id===state.winner)
 $('h1').innerHTML=over?(winner?(winner.id===me?'YOU':'RIVAL')+'<br><em>WON</em>':'ROUND<br><em>DRAW</em>'):'ESCAPE<br><em>ROYALE</em>'
 $('#players').replaceChildren()
 for(let i=0;i<4;i++){
  const p=state.players[i],d=document.createElement('div')
  d.className='row';d.style.color=p?colors[p.id]:'#737f9f'
  d.textContent=p?(p.id===state.host?'★ ':'◆ ')+p.name+(p.id===me?' • YOU':''):'＋ Open slot'
  const detail=document.createElement('span')
  detail.textContent=p?((over?(p===winner?'Winner':p.reason||'Ready'):p.id===state.host?'Host':'Ready')+' / '+p.wins+' W'):''
  d.append(detail);$('#players').append(d)
 }
 const start=$('#start')
 start.disabled=state.host!==me||state.players.length<2
 start.textContent=state.host!==me?'Waiting for host…':start.disabled?'Invite a friend to start':(over?'Rematch':'Start match')+'  /  '+maps[state.round%3]+' →'
}
$('#create').onclick=()=>connect('create')
$('#join').onclick=()=>connect('join')
$('#start').onclick=()=>ws.send('{"type":"start"}')
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(location.href);$('#copy').textContent='Link copied ✓';setTimeout(()=>$('#copy').textContent='Copy invite link',1800)}
 catch{prompt('Copy this invite link',location.href)}
}
$('#leave').onclick=()=>location.replace('/')
const keys=new Set()
let joy=[0,0]
function sendInput(dash=false){
 if(!playing||ws?.readyState!==1)return
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 const x=joy[0]||down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
 const y=joy[1]||down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
 ws.send(JSON.stringify({type:'input',x,y,dash}))
}
onkeydown=e=>{
 if(!playing||e.repeat)return
 e.preventDefault();keys.add(e.code);sendInput(e.code==='Space')
}
onkeyup=e=>{if(keys.delete(e.code))sendInput()}
onblur=()=>{keys.clear();joy=[0,0];sendInput()}
const stick=$('#stick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{
 if(!stick.hasPointerCapture(e.pointerId))return
 let b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 let k=Math.max(1,Math.hypot(x,y)/(b.width*.3))
 x/=k;y/=k
 $('#stick i').style.transform='translate('+x+'px,'+y+'px)'
 let next=[x,y].map(v=>Math.abs(v)<b.width*.12?0:Math.sign(v))
 if(String(next)!==String(joy)){joy=next;sendInput()}
}
stick.onlostpointercapture=()=>{joy=[0,0];$('#stick i').style.transform='';sendInput()}
$('#dash').onpointerdown=()=>sendInput(true)
function label(t,x,y,color,size,align='center'){
 c.save();c.fillStyle=color;c.font='bold '+size+'px monospace';c.textAlign=align
 c.strokeStyle=ink;c.lineWidth=4;c.strokeText(t,x,y);c.fillText(t,x,y);c.restore()
}
function ring(p,r,color){
 c.beginPath();c.arc(p.x,p.y,r,0,7);c.strokeStyle=color;c.lineWidth=2;c.stroke()
}
function draw(time){
 requestAnimationFrame(draw)
 if(!playing)return
 frame=time*.06
 const {players,hunter:h,ghosts,cores,zone:z,tick}=state
 let k=Math.min(1,Math.max(0,(time-received)/66))
 function blend(p,old){
  if(!old||Math.hypot(p.x-old.x,p.y-old.y)>90)return p
  return {...p,x:old.x+(p.x-old.x)*k,y:old.y+(p.y-old.y)*k}
 }
 player=players.find(p=>p.id===me)
 c.drawImage(scenery,0,0);weather()
 const x=30+510*z,y=105+210*z
 c.beginPath();c.rect(30,105,1140,540);c.rect(x,y,1200-2*x,750-2*y)
 c.fillStyle='#ff134950';c.fill('evenodd')
 c.strokeStyle=pink;c.lineWidth=3;c.strokeRect(x,y,1200-2*x,750-2*y)
 cores.forEach(crystal)
 if(h.aim&&!h.stun){
  ring(h.aim,20+3*Math.sin(frame*.2),pink)
  label('+',h.aim.x,h.aim.y+6,pink,20)
 }
 for(let g of ghosts){
  sprite(blend(g,prev?.ghosts.find(q=>q.id===g.id)),false,true,g.age<0?.25:.75)
  label('ECHO',g.x,g.y-26,'#ff92df',13)
 }
 sprite(blend(h,prev?.hunter),true,false,h.stun?.35:1)
 label(h.stun?'STUN':'ONI',h.x,h.y-28,pink,14)
 for(let a of players){
  if(!a.alive)continue
  const color=colors[a.id],p=blend(a,prev?.players.find(q=>q.id===a.id))
  if(a.dash)halo(p.x,p.y,70,color)
  if(a.id===me)ring(p,24,color)
  sprite({...p,color})
  label(a.id===me?'▼ YOU':a.name,Math.max(76,Math.min(1124,p.x)),p.y-27,color,16)
  if(a.heat)box(p.x-22,p.y+24,a.heat*.75,4,pink)
 }
 box(0,0,1200,85,'#090b22ed')
 players.forEach((p,i)=>{
  label((me===p.id?'YOU':p.name).toUpperCase(),30+i*184,34,p.alive?colors[p.id]:'#74778b',21,'left')
  label(!p.alive?p.reason:h.target===p.id?'TARGETED':'ALIVE',30+i*184,62,!p.alive?'#9999ad':h.target===p.id?pink:'#add0db',15,'left')
 })
 label('STORM',813,30,pink,16);label(Math.min(60,Math.ceil((1800-tick)/30))+'s',813,63,'white',26)
 label('AI READS',946,30,'#dedff4',16);label(player.reads,946,63,'white',24)
 label(!player.alive?'WATCHING':player.cool?'RECHARGING':'DASH READY',1096,46,colors[me],19)
 box(1026,57,140*(1-player.cool/75),5,colors[me])
 if(tick<0){
  box(0,0,1200,675,'#07092188')
  label(maps[level].toUpperCase(),600,276,gold,31)
  label(Math.ceil(-tick/30),600,395,'white',105)
  label('Stay inside the border. Dash through the hunter and echoes.',600,460,mint,23)
  label('The red crosshair predicts your next move when targeted.',600,499,'#ff98af',19)
 }else if(!player.alive||player.heat>3){
  label(!player.alive?'OUT / '+player.reason.toUpperCase()+'   •   SPECTATING':'GET INSIDE THE BORDER',600,638,'#fff',22)
 }
}
requestAnimationFrame(draw)
