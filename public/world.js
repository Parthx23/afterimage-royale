// Cache the static painted roof. Only machinery, weather and actors move.
const scenery=document.createElement('canvas')
scenery.width=1200;scenery.height=675
const themes=[
 ['#25385a','#142441','#50ddff','#2761be','#ff56c2'],
 ['#483648','#241e31','#ff963d','#b54337','#ffcf65'],
 ['#392c58','#221f42','#ce88ff','#813ec3','#ff649c']]
let fixtures=[]
function halo(x,y,r,hue,a=1){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,hue);g.addColorStop(1,hue+'00')
 c.save();c.globalAlpha*=a;c.globalCompositeOperation='lighter';box(x-r,y-r,2*r,2*r,g);c.restore()
}
function ellipse(x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function markings(x,y,tint){
 for(let j=0;j<5;j++)path(tint,x+j*9,y,x+j*9+5,y,x+j*9+1,y+6,x+j*9-4,y+6)
}
function paintRoof(){
 fixtures=[]
 const [light,dark,neon,blue,red]=themes[level],r=rng(543+level)
 box(0,0,1200,675,gradient(0,0,0,140,ink,blue,red))
 for(let i=0;i<3;i++)for(let x=0;x<1200;){
 const w=16+Math.floor(r()*42),y=75+i*15-r()*65
 box(x,y,w,130,gradient(x,y,x,130,dark,ink))
 box(x+8,y-16,2,20,ink);dot(x+9,y-15,1.6,red)
 for(let u=x+4;u<x+w-3;u+=6)for(let v=y+5;v<120;v+=8)
 if(r()<.52)box(u,v,3,4,r()<.6?neon+'77':red+'88')
 x+=w+2
 }
 box(0,0,1200,95,gradient(0,0,0,95,'#06091aff','#080c20ec','#080c2000'))
 box(15,94,1170,581,ink)
 box(30,105,1140,540,dark)
 for(let n=0;n<171;n++){
 const {x,y}=at(n)
 box(x-30,y-30,60,60,'#040b1c55')
 box(x-29,y-29,59,59,gradient(x-30,y-30,x+30,y+30,light,dark))
 box(x-28,y-29,57,1,'#ffffff12')
 for(let dx of [-24,24])for(let dy of [-24,24])box(x+dx,y+dy,2,2,'#05081c80')
 if(r()<.16)for(let j=0;j<6;j++)box(x-14,y-10+j*4,28,2,'#080c2199')
 if(r()<.14)markings(x-20,y+12,'#c7e9ff24')
 if(n%19===0||n%19===18)box(x+(n%19?21:-23),y-26,2,52,neon+'40')
 if(n<19||n>=152)box(x-26,y+(n<19?-22:21),52,2,neon+'66')
 }
 for(let i=0;i<1800;i++)box(32+r()*1120,106+r()*536,1+r()*16,1,r()<.5?'#ffffff0b':'#04092126')
 for(let x of [93,630,1090]){
 halo(x,380,310,blue,.17)
 for(let j=0;j<7;j++)path('#bbdeff24',x+6*j,356,x+6*j+4,356,x+6*j+4,394,x+6*j,394)
 }
 c.save();c.font='italic 1000 79px Arial';c.fillStyle='#c2e4ff1c';c.textAlign='center';c.fillText('0'+(level+1),600,250);c.restore()
 for(let n=0;n<171;n++)if(grid[n]==='#'){
 let {x,y}=at(n)
 box(x-30,y-25,63,67,'#03051885')
 box(x-30,y+30,60,14,gradient(0,y+30,0,y+44,'#05071bbc','#00000000'))
 }
 for(let n=0;n<171;n++)if(grid[n]==='#'){
 const {x,y}=at(n),kind=(n*7+level)%5
 c.save();c.translate(x,y)
 box(-30,-30,60,60,'#070d22')
 box(-28,-25,56,52,gradient(0,12,0,30,'#36415d',ink))
 box(-30,-36,60,52,'#080e20')
 box(-29,-35,58,48,gradient(0,-34,0,14,'#6684a8','#344767','#172543'))
 box(-26,-32,52,42,'#101931')
 box(-24,-30,48,38,gradient(-18,-30,18,8,light,'#29344f'))
 box(-26,-35,52,2,'#bbdbff')
 for(let i of [-24,21]){box(i,-28,3,32,'#8498b955');box(i,16,4,11,'#697997')}
 if(kind===0||kind===2&&level===0){
 dot(0,-11,19,'#7284a6');dot(0,-11,18,ink);fixtures.push({x,y:y-11,type:'fan'})
 }else if(level===1){
 for(let j=-16;j<=16;j+=8){box(j,-29,6,36,ink);box(j+1,-26,4,29,gradient(0,-26,0,4,'#933537','#ffda64','#d54221'))}
 halo(0,-10,48,'#ff640f',.4)
 }else if(level===2){
 for(let j=-26;j<8;j+=7){box(-26,j,52,6,'#602e60');box(-26,j,52,2,'#d67a9b')}
 for(let dx of [-17,17]){box(dx-1,3,2,18,red);ellipse(dx,12,6,9,'#ff436c');box(dx-3,6,2,10,'#ffdc94');halo(dx,12,19,red,.45)}
 }else if(kind===3){
 box(-24,-27,48,32,ink);label('電力',0,-4,red,19);halo(0,-10,40,red,.19)
 }else{
 for(let j=-17;j<=17;j+=11){box(j,-28,9,35,ink);box(j,-28,8,34,gradient(j,0,j+8,0,'#374661','#a1b5c8','#304163'))}
 for(let j of [-23,-4])box(-21,j,42,4,'#172239')
 }
 if(kind===4)markings(-19,18,'#ffbd59')
 else{box(-17,18,34,5,ink);box(-15,19,30,2,kind===3?red:neon)}
 c.restore()
 if(grid[n+19]!== '#'&&kind!==4){
 let hue=kind===3?red:neon
 halo(x,y+22,44,hue,.28)
 for(let j=0;j<15;j++)box(x-15+r()*15,y+31+r()*39,r()*18,1.6,hue+'33')
 }
 }
 for(let x of [18,1170])for(let y=105;y<645;y+=60){
 box(x,y,12,58,'#354360');box(x+2,y+3,8,52,ink);box(x+5,y+9,2,39,neon);halo(x+5,y+28,38,neon,.23)
 }
 for(let y of [96,645])for(let x=30;x<1170;x+=60){
 box(x,y,58,9,'#404966');box(x+1,y+1,56,6,ink);box(x+9,y+3,40,2,neon)
 }
 scenery.getContext('2d').drawImage(c.canvas,0,0)
}
function weather(){
 for(let {x,y} of fixtures){
 c.save();c.translate(x,y);c.rotate(frame*.047+x)
 for(let j=0;j<5;j++){c.rotate(1.257);path('#647997',0,0,1,-15,9,-12,9,-7)}
 dot(0,0,5,ink);dot(0,0,3,'#909fb0');c.restore()
 }
 for(let i=0;i<95;i++){
 const y=100+(i*139+frame*[7,1.4,1][level])%550,x=(i*373+2400+Math.sin(i+frame*.025)*19)%1200
 if(!level)path('#addcff38',x,y,x+4,y-15,x+5,y-15)
 else if(level===1)box(x,750-y,2,4,'#ffb758ae')
 else{c.save();c.translate(x,y);c.rotate(i+frame*.05);ellipse(0,0,4,1.8,'#ff9dd0a0');c.restore()}
 }
}
