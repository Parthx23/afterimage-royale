const mask=[
 '    aaaaaaa   ',
 '   awwwwbbbb  ',
 '  awbbbbbddd  ',
 ' abbbddddddda ',
 ' abddddaaaaaa ',
 ' adddaawwwwwa ',
 '  dddaaaawwa  ',
 '   ddddddda   ',
 '  aaaaaaaaa   ',
 '  bbddabbdd   ',
 ' bbadddaddba  ',
 ' aaaadddddba  ',
 ' dddaaaaaad   ']
const oni=[
 'a             a',
 'wa    aaa    aw',
 'baa  aabaa  aab',
 ' bbaadbbbdaabb ',
 '  abbbbbbbbba  ',
 '  abdddddddba  ',
 ' bbawadddawabb ',
 ' bddaawwwaaddb ',
 '  ddddaaadadd  ',
 '  abddwwwddba  ',
 ' abbadadadabba ',
 'abbadddddddabba',
 ' aaddaawaaddaa ',
 ' ddbddaaaddbdd ',
 '   aabdddb aa  ']
function sprite(p,enemy=false,ghost=false,fade=1){
 let color=enemy?pink:ghost?'#ff75ce':(p.color||mint),flip=enemy?(player.x<p.x?-1:1):p.facing||1
 const motion=p.moving||enemy,phase=Math.sin(frame*.37),lift=enemy?Math.sin(frame*.11)*3:motion?Math.abs(phase)*3:Math.sin(frame*.08)*1.2
 c.save();c.globalAlpha=fade
 ellipse(p.x,p.y+14,21,6,'#030618ad');halo(p.x,p.y,48,color,.34)
 c.translate(Math.round(p.x),Math.round(p.y-lift));c.scale(flip,1)
 const palette={a:color,b:enemy?'#962455':ghost?'#904884':'#27699f',w:'#ffffff',d:'#070c23'}
 if(enemy){
 for(let s of [-1,1]){
 c.save();c.scale(s,1)
 path('#480f36',9,-9,29,-17,23,3,10,15)
 path(pink,12,-7,30,-18,23,-5,18,0)
 path('#fff1ef',18,-10,30,-18,22,-10)
 path(pink,13,4,24,0,17,9,7,15)
 c.restore()
 }
 path(pink,-9,9,0,21,10,8)
 }else{
 for(let s of [-1,1]){
 let dx=motion?Math.round(phase*s*10):s*5
 let y=motion?Math.min(0,Math.cos(frame*.37)*s*7):0
 path(ink,-6,1,6,1,dx+4,16+y,dx-5,16+y)
 box(dx-4,y+13,10,4,palette.b);box(dx-4,y+16,11,2,color)
 }
 for(let i=0;i<(motion?36:20);i++){
 let y=Math.sin(i*.19-frame*.28)*3-i*.14
 box(-8-i,y-7,2,5-i*.095,color);box(-6-i,y-2,2,2,palette.b)
 }
 }
 const rows=enemy?oni:mask,scale=enemy?2.6:2.5
 c.scale(scale,scale)
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
 let paint=palette[rows[j][i]]
 if(paint)box(i-7,j-(enemy?10:10),1.04,1.04,paint)
 }
 c.restore()
}
function crystal({x,y}){
 let dy=Math.sin(frame*.085+x)*4
 ellipse(x,y+15,16,5,'#140d24aa');halo(x,y,52,'#ffad28',.5)
 c.save();c.translate(x,y+dy-4)
 path('#ff951e',0,-17,13,0,0,17,-13,0)
 path('#fffabe',0,-17,-13,0,-4,-2)
 path('#ffd122',0,-17,-4,-2,13,0)
 path('#fff5a0',-4,-2,13,0,0,17)
 path('#ffb314',-4,-2,6,0,0,10)
 for(let i=0;i<5;i++){let a=frame*.04+i*1.257;box(Math.cos(a)*21,Math.sin(a)*19,2,2,gold)}
 c.restore()
}

