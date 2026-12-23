const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
const {WebSocketServer}=require('ws')
const {start,step,snapshot,kill}=require('./game')
const rooms=new Map()
const mime={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',txt:'text/plain'}
const server=http.createServer((req,res)=>{
 let path=req.url.split('?')[0]
 if(path==='/health')return res.end('ok')
 if(path==='/')path='/index.html'
 if(!/^\/[\w-]+\.(js|html|woff2|txt|css)$/.test(path)){res.writeHead(404);return res.end()}
 fs.readFile(__dirname+'/public'+path,(err,file)=>{
  if(err){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':mime[path.split('.')[1]],'Referrer-Policy':'no-referrer','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
  res.end(file)
 })
})
const wss=new WebSocketServer({server,path:'/play',maxPayload:512,verifyClient:({origin,req})=>!origin||['https://','http://'].some(a=>a+req.headers.host===origin)})
function send(ws,data){if(ws.readyState===1&&ws.bufferedAmount<65536)ws.send(JSON.stringify(data))}
function broadcast(r){let data=snapshot(r);for(let p of r.players)send(p.ws,data)}
wss.on('connection',ws=>{
 if(wss.clients.size>256)return ws.close(1013)
 let r,p,count=0,time=Date.now()
 ws.ok=true
 ws.on('pong',()=>ws.ok=true)
 ws.on('error',()=>ws.terminate())
 const error=error=>send(ws,{error})
 ws.on('message',raw=>{
  if(Date.now()-time>=1000){time=Date.now();count=0}
  if(++count>90)return ws.close(1008)
  let a
  try{a=JSON.parse(raw)}catch{return}
  if(!a?.type)return
  if(!r){
   if(a.type!=='join'&&a.type!=='create')return
   const name=String(a.name||'').replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,12)
   if(!name)return error('Enter a name using letters or numbers.')
   if(a.type==='create'){
    let code
    do{code=crypto.randomBytes(4).toString('hex').toUpperCase()}while(rooms.has(code))
    r={code,phase:'waiting',round:0,players:[],ghosts:[]}
    rooms.set(code,r)
   }else{
    const room=rooms.get(a.code)
    if(!room)return error('Room expired or code incorrect.')
    if(room.players.length===4)return error('Room full. All four ninjas are in.')
    if(!['waiting','over'].includes(room.phase))return error('Match in progress. Join after this round.')
    r=room
   }
   let id=[0,1,2,3].find(i=>!r.players.some(q=>q.id===i))
   p={ws,id,name,wins:0}
   r.players.push(p)
   send(ws,{id,code:r.code})
   broadcast(r)
  }else if(a.type==='start'&&r.players[0]===p){
   start(r);broadcast(r)
  }else if(a.type==='input'&&p.alive&&['play','countdown'].includes(r.phase)){
   p.dx=[1,-1].includes(a.x)?a.x:0
   p.dy=[1,-1].includes(a.y)?a.y:0
   if(a.dash===true)p.queued=true
  }
 })
 ws.on('close',()=>{
  if(!r)return
  if(r.phase==='play'&&p.alive)kill(r,p,'Left')
  r.players.splice(r.players.indexOf(p),1)
  if(!r.players.length)rooms.delete(r.code)
  else{
   if(r.phase==='countdown'&&r.players.length<2)r.phase='waiting'
   if(r.winner===p.id)r.winner=null
   broadcast(r)
  }
 })
})
setInterval(()=>{
 for(let r of rooms.values())if(['play','countdown'].includes(r.phase)){
  step(r)
  if(r.tick%2===0||r.phase==='over')broadcast(r)
 }
},1000/30)
setInterval(()=>{for(let ws of wss.clients){
 if(!ws.ok)ws.terminate()
 else{ws.ok=false;ws.ping()}
}},15000)
server.listen(process.env.PORT||4111,'0.0.0.0',()=>console.log('Royale listening',server.address().port))

