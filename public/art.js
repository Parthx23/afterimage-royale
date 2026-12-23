const $=s=>document.querySelector(s), c=$('canvas').getContext('2d')
const mint='#56ffed',pink='#ff4177',gold='#ffda72',ink='#090b22'
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function path(color,...p){c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function glow(color,r=0){c.shadowColor=color;c.shadowBlur=r}
function gradient(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function runner(x,y,size,color,solid){
 c.save();c.translate(x,y);c.scale(size,size)
 let suit=solid?ink:color
 // Ribbon, split tail and speed lines
 path(color,-4,-47,-41,-53,-72,-47,-124,-55,-76,-40,-43,-44,-9,-35)
 path(color,-8,-42,-65,-39,-101,-25,-48,-34,-14,-32)
 for(let i=0;i<8;i++)box(-130+i*9,-35+i*7,12+i*3,.7,color)
 // Sprint silhouette
 path(suit,-22,-8,-42,17,-79,12,-85,6,-95,24,-43,33,-30,31,5,6)
 path(suit,-21,-13,26,4,32,12,25,48,39,55,15,55,11,48,14,19,-27,10)
 path(suit,1,-49,21,-42,15,-22,-9,5,-33,-7,-17,-39)
 path(suit,2,-42,-29,-40,-50,-15,-43,-10,-23,-28,-4,-26)
 path(suit,12,-38,32,-17,53,-35,59,-27,36,-2,28,-2,4,-19)
 path(suit,-2,-48,1,-65,12,-74,29,-72,37,-59,30,-41,17,-36)
 if(solid){
 path(color,12,-59,37,-62,33,-55,17,-53)
 path(color,-5,-49,20,-40,6,-34,-16,-43)
 path('#384478',-28,-7,5,-32,-8,-3,22,7,5,8)
 path(color,13,23,18,37,13,46)
 path(color,-83,13,-54,17,-79,17)
 path(color,3,-65,12,-74,29,-72,13,-71)
 path(color,34,-19,52,-36,55,-32)
 }
 c.restore()
}
function poster(){
 const r=rng(101)
 box(0,0,1200,675,gradient(0,0,0,550,'#101133','#362360','#ca487c','#ff965d'))
 for(let i=0;i<360;i++)dot(r()*1200,r()*380,r()*1.4,'#ffffff88')
 glow('#ff596e',55);dot(939,294,198,gradient(0,96,0,440,'#ffed98','#ff795e','#fc296f'));glow(ink)
 for(let i=0;i<11;i++)box(713,223+i*19,436,2+i*1.18,'#7f306f')
 for(let layer=0;layer<3;layer++){
 let shade=['#72326b','#392358','#171535'][layer]
 for(let x=0;x<1200;){
 let w=15+r()*65,y=366+layer*80-r()*151+Math.sin(x/100)*33
 box(x,y,w,675-y,shade);box(x+5,y-10,w*.45,12,shade)
 if(r()<.4){box(x+8,y-65,2,65,shade);dot(x+9,y-65,2,pink)}
 for(let u=x+5;u<x+w-4;u+=9)for(let v=y+7;v<590;v+=12)if(r()<.29)box(u,v,4,5,r()<.5?'#ff996f99':'#8d85ff88')
 x+=w+2
 }}
 path(ink,400,650,1200,480,1200,675,400,675)
 path('#ae548b',400,650,1200,480,1200,485,400,653)
 for(let i=0;i<22;i++)box(640+r()*560,590+r()*80,r()*90,2,'#403067')
 for(let i=3;i>0;i--){c.globalAlpha=.86-i*.17;runner(952-i*66,376+i*19,2.64,pink,false)}
 c.globalAlpha=1;runner(952,376,2.64,mint,true)
 box(0,0,870,675,gradient(0,0,870,0,ink,'#090b22f9','#090b22e5','#090b2200'))
 for(let i=0;i<65;i++)box(650+r()*550,r()*645,1+r()*12,2,r()<.5?mint:pink)
}
