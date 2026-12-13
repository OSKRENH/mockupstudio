import * as T from './three.js'
const $=id=>document.getElementById(id),stage=$('stage'),pi=Math.PI,rad=pi/180
const surface=document.createElement('canvas'),gl=surface.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
const renderer=gl?new T.WebGLRenderer({canvas:surface,context:gl,antialias:true,alpha:true,preserveDrawingBuffer:true}):fallback()
const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,1,9000),book=new T.Group()
stage.append(canvas);scene.add(book);camera.up.set(0,0,1)
const sun=new T.DirectionalLight(0xfffaf1,1.66),fill=new T.HemisphereLight(0xffffff,0xaaa9a5,1.65)
fill.position.set(0,0,1);sun.position.set(-350,380,700);scene.add(sun,fill)
const textures={},demo={},keys=['cover','left','right']
function paint(i){
 const c=document.createElement('canvas');c.width=c.height=1800
 const g=c.getContext('2d'),blue='#2636ee',cream='#f3f1e8'
 g.fillStyle=i===1?cream:blue;g.fillRect(0,0,1800,1800)
 g.fillStyle=g.strokeStyle=i===1?'#151515':cream
 const type=(s,x,y,n)=>{g.font=n+'px Arial';g.letterSpacing=-n*.06+'px';g.fillText(s,x,y)}
 type('Forma®',86,124,52);type('Studies in space',1350,124,48)
 if(i!==2){
 type(i?'Fold':'Forma',52,730,i?613:538)
 g.fillStyle=i?blue:cream
 for(let j=0;j<52;j++){let y=1060+Math.cos(j*.113)*136;g.fillRect(88+31.5*j,y,23,340)}
 }else{
 g.save();g.translate(900,900);g.lineWidth=7
 for(let j=0;j<62;j++){g.rotate(.045);g.beginPath();g.ellipse(0,0,712,180+3*j,0,0,2*pi);g.stroke()}g.restore()
 }
 type(i===2?'Fig. 02     /     Rotation':'Structure, material and light',86,1710,42);type('0'+(i+1),1640,1710,42);return c
}
function assign(k,c){
 textures[k]?.dispose();textures[k]=null
 if(c){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;textures[k]=t}
 if(k==='back')return
 let thumb=document.createElement('canvas');thumb.width=thumb.height=160;if(c)thumb.getContext('2d').drawImage(c,0,0,160,160)
 $(k).style.backgroundImage=c?'url('+thumb.toDataURL()+')':''
}
keys.forEach((k,i)=>assign(k,demo[k]=paint(i)))
let back=false
let W=300,H=300,N=144,spread=72,az=-19,el=54,zoom=1,center=new T.Vector3(),pdf=null,slots=[],version=0
// A 32-thread plain weave tile. Adjacent warp and weft yarns alternate over and under.
const linen=document.createElement('canvas');linen.width=linen.height=512
const lc=linen.getContext('2d'),pixels=lc.createImageData(512,512)
let seed=5423
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const yarn=Array.from({length:64},()=>.89+rnd()*.16)
for(let y=0;y<512;y++)for(let x=0;x<512;x++){
 let a=x/16+.052*Math.sin(y*pi/64)+.018*Math.cos(y*pi/16),b=y/16+.061*Math.cos(x*pi/128)
 let i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j
 let warp=Math.sin(pi*u)**.52*yarn[(i+32)%32],weft=Math.sin(pi*v)**.52*yarn[32+(j+32)%32]
 let z=(i+j)&1?Math.max(warp*(.64+.35*Math.sin(pi*v)),.53*weft):Math.max(weft*(.64+.35*Math.sin(pi*u)),.53*warp)
 let k=4*(y*512+x);pixels.data.fill(16+208*z+rnd()*27,k,k+3);pixels.data[k+3]=255
}
lc.putImageData(pixels,0,0)
const cloth=new T.CanvasTexture(linen);cloth.wrapS=cloth.wrapT=T.RepeatWrapping;cloth.anisotropy=8
function fabric(map){let m=material(0xffffff,map);cloth.repeat.set(W/14.4,(H+6)/14.4);m.roughness=.91;m.bumpMap=cloth;m.bumpScale=.16;return m}
function material(color,map=null){return new T.MeshStandardMaterial({color,map,roughness:.71,side:T.DoubleSide,vertexColors:false})}
function mesh(group,geometry,m){let o=new T.Mesh(geometry,m);group.add(o);return o}
function box(group,x,y,z,w,h,d,m){let o=mesh(group,new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o}
function shadow(group,w,h){
 let c=document.createElement('canvas');c.width=c.height=512;let g=c.getContext('2d')
 for(let [blur,a,offset] of [[22,.21,12],[6,.26,4],[2,.19,1]]){
 g.filter='blur('+blur+'px)';g.fillStyle='rgba(20,15,12,'+a+')';g.fillRect(56+offset,56+offset,400,400)}
 let o=mesh(group,new T.PlaneGeometry(w*1.28,h*1.28),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));o.position.set(w/2,0,-.15)
}
let focus=0,collecting=false
function build(){
 book.traverse(o=>{if(o.geometry){o.geometry.dispose();for(let m of [].concat(o.material)){if(m.transparent)m.map?.dispose();m.dispose()}}});book.clear()
 let angle=+$('angle').value,a=angle*rad,s=Math.sin(a/2),co=Math.cos(a/2),g=2.3,t=.13,Tk=N/2*t+2*g,bend=+$('bend').value/100
 $('deg').value=angle+'°';$('curv').value=Math.round(bend*100)+'%';$('counter').textContent=angle===0?(back?'Задняя обложка':'Обложка'):spread+' — '+(spread+1)+' / '+N
 $('jump').value=spread;$('jump').max=N;$('prev').disabled=spread<=2;$('next').disabled=spread>=N-2
 let sheet=material(0xf6f4ea),board=material(0xd8d6cf)
 for(let left of [false,true]){
 let group=new T.Group();book.add(group)
 if(left){group.position.set(-Tk*s,0,Tk*co);group.rotation.y=pi-a;group.scale.x=-1}
 let count=left?spread/2:(N-spread)/2
 if(!left||angle===180)shadow(group,W+3,H+6)
 let jacket=box(group,(W+6)/2,0,g/2,W-0.01,H+6,g,[board,board,board,board,sheet,fabric(back?textures.back:textures.cover)])
 let uvCover=jacket.geometry.attributes.uv;for(let j=20;j<24;j++)uvCover.setX(j,1-uvCover.getX(j))
 box(group,1.5,0,g/2,3,H+6,g*.94,board)
 // Curved paper surfaces and cut edges, measured in mm.
 let verts=[],colors=[],uv=[],faces=[]
 function point(i,u,v){
 let h=g+t*i,q=i/count,arc=s*(.8+Math.sqrt(q)*bend*W*.081),z=h+arc*(1-Math.exp(-u*23))*Math.exp(-u*3.4)+s*q*u**5*(.9+.65*v**6)
 let start=-h*s,dx=(h*s+arc*.66)*(1-Math.exp(-u*24))
 // Both halves share the spine normal. Keep the fold above the spine and hinges.
 const lift=1.8*s*Math.exp(-16*u)
 return [start+u*(W-arc*.14)+dx+co*lift,v*H/2,z-h*(1-co)*Math.exp(-u*44)+s*lift]
 }
 function strip(A,B,n,color1,color2){
 let base=verts.length/3
 for(let j=0;j<=n;j++){let u=j/n;verts.push(...A(u),...B(u));colors.push(color1,color1,color1,color2,color2,color2)
 let k=base+2*j;if(j)faces.push(k-2,k-1,k,k,k-1,k+1)}
 }
 for(let i=0;i<count;i++){
 for(let v of [-1,1])strip(u=>point(i,u,v),u=>point(i+1,u,v),56,.43,.91)
 strip(v=>point(i,1,2*v-1),v=>point(i+1,1,2*v-1),10,.51,.95)
 }
 let sides=new T.BufferGeometry();sides.setAttribute('position',new T.Float32BufferAttribute(verts,3));sides.setAttribute('color',new T.Float32BufferAttribute(colors,3));sides.setIndex(faces);sides.computeVertexNormals()
 let edge=material(0xebe8df);edge.vertexColors=true;mesh(group,sides,edge)
 let geo=new T.PlaneGeometry(1,1,128,20),pos=geo.attributes.position,shades=[]
 for(let i=0;i<pos.count;i++){
 let u=geo.attributes.uv.getX(i),v=geo.attributes.uv.getY(i)
 pos.setXYZ(i,...point(count,u,2*v-1));if(left)geo.attributes.uv.setX(i,1-u)
 let c=1-.48*Math.exp(-u*47)*s;shades.push(c,c,c)}
 geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));geo.computeVertexNormals()
 let mat=material(0xffffff,textures[left?'left':'right']);mat.vertexColors=true;mesh(group,geo,mat)
 }
 let spine=box(book,-Tk*s/2,0,Tk*co/2,1.7,H+6,Tk,board);spine.rotation.y=-a/2
 center=new T.Box3().setFromObject(book).getCenter(new T.Vector3())
 center.x=(W+Math.min(0,W*Math.cos(a))-Tk*s)/2;center.y=0
 if(focus===1||focus===-1)center.set(focus*W*.5-Tk/2,0,Tk/2+6)
 if(focus===2)center.set(.67*W,-.32*H,Tk)
 draw()
}
function draw(){
 let a=az*rad,e=el*rad
 camera.position.set(Math.sin(a)*Math.cos(e),-Math.cos(a)*Math.cos(e),Math.sin(e)).multiplyScalar(1000).add(center);camera.lookAt(center);camera.updateMatrixWorld()
 let d=0
 for(let o of book.children){if(!o.isGroup)continue
 for(let x of [0,W+4])for(let y of [-H/2-3,H/2+3])for(let z of [0,14]){
 let p=new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld).sub(center).applyQuaternion(camera.quaternion.clone().invert())
 d=Math.max(d,p.z+Math.max(Math.abs(p.x)/camera.aspect,Math.abs(p.y))/Math.tan(camera.fov*rad/2)*($('res').value==='4096'?Math.max(1.19,1+142/stage.clientHeight):1.19))
 }}
 if(focus)d=Math.max(H,W/camera.aspect)*.605/Math.tan(camera.fov*rad/2)
 camera.position.sub(center).setLength(d/zoom).add(center);camera.updateMatrixWorld();if(!collecting)renderer.render(scene,camera);$('percent').textContent=Math.round(zoom*100)+'%'
}
const shots=[
 ['Обложка · сверху',0,89.999,0,.89,0],
 ['Обложка · перспектива',0,54,-19,1,0],
 ['Обложка · деталь',0,24,29,2.25,2],
 ['Разворот · сверху',180,89.999,0,.89,0],
 ['Разворот · перспектива',180,54,-19,1,0],
 ['Левая полоса · крупно',180,73,-7,1,-1],
 ['Правая полоса · крупно',180,73,7,1,1]]
shots.forEach(([title],i)=>$('shot').add(new Option(title,i)))
$('shot').value=4
function custom(){$('shot').value=-1;document.querySelectorAll('nav button').forEach(b=>b.classList.remove('active'))}
function shot(i){
 if(i<0)return custom()
 let [title,angle,e,a,z,f]=shots[i];back=false;el=e;az=a;zoom=z;focus=f;$('angle').value=angle
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',+b.dataset.a===[0,0,0,90,180,180,180][i]))
 build()
}
$('shot').onchange=e=>shot(+e.target.value)
$('res').onchange=resize
function resize(){let w=stage.clientWidth,h=stage.clientHeight
 if($('res').value!=='4096'){w=Math.min(w,h*16/9);h=w*9/16}
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h);draw()}
function view(v){if(v===90)return shot($('shot').value=+$('angle').value===0?0:3);focus=0;if(v!==-1)back=false;el=v===90?89.99:v===15?14:54;az=v===90?0:v===15?20:-19;zoom=1
 if(v!==-1)$('angle').value=v===0?0:180
 $('shot').value=({0:1,180:4,90:3})[v]??-1
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',+b.dataset.a===v));build()}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>view(+b.dataset.a))
$('reset').onclick=()=>view(-1)
let pointers=new Map(),length=()=>{let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function scale(f){custom();zoom=T.MathUtils.clamp(zoom*f,.6,3);draw()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
canvas.onpointermove=e=>{let p=pointers.get(e.pointerId);if(!p)return
 let l=pointers.size===2?length():0;pointers.set(e.pointerId,e)
 if(l)return scale(length()/l)
 custom();az-=(e.x-p.x)*.33;el=T.MathUtils.clamp(el+(e.y-p.y)*.32,5,89.99);draw()}
canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))}
$('plus').onclick=()=>scale(1.15);$('minus').onclick=()=>scale(1/1.15)
$('angle').oninput=()=>{custom();focus=0;back=false;build()};$('bend').oninput=build
$('bg').oninput=e=>{scene.background=new T.Color(e.target.value);draw()}
$('light').onchange=e=>{let i=e.target.selectedIndex;sun.position.set(...[[-350,380,700],[780,0,320],[0,0,900]][i]);sun.intensity=[1.66,2.4,.65][i];fill.intensity=[1.65,1.55,2.55][i];draw()}
$('save').onclick=()=>{let w=parseInt($('res').value);renderer.setPixelRatio(1);renderer.setSize(Math.round(w*Math.min(1,camera.aspect)),Math.round(w/Math.max(1,camera.aspect)),false);draw()
 canvas.toBlob(b=>{let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='Mockup-'+W+'-'+spread+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)});resize()}
function size(square,n){W=square?300:210;H=square?300:297;N=n;$('pages').value=N;spread=2
 $('sq').classList.toggle('active',square);$('a4').classList.toggle('active',!square)
 $('preset').selectedIndex=square&&N===144?0:square&&N===70?1:!square&&N===68?2:3}
function detach(){back=false;assign('back',null);version++;pdf?.loadingTask.destroy();$('msg').textContent='';pdf=null;slots=[];$('info').textContent='Файлы остаются на устройстве'}
function preset(i){if(i===3)return;detach();size(i!==2,[144,70,68][i]);spread=2*Math.floor(N/4);build()}
$('preset').onchange=e=>preset(e.target.selectedIndex)
function format(square){
 W=square?300:210;H=square?300:297
 $('sq').classList.toggle('active',square);$('a4').classList.toggle('active',!square)
 $('preset').selectedIndex=square&&N===144?0:square&&N===70?1:!square&&N===68?2:3
 build()
}
$('sq').onclick=()=>format(true);$('a4').onclick=()=>format(false)
$('pages').onchange=e=>{let old=spread;detach();size(W===300,T.MathUtils.clamp(Math.round(+e.target.value/2)*2,8,256));spread=Math.min(old,N-2);build()}
$('clear').onclick=()=>{detach();keys.forEach(k=>assign(k,null));build()}
let pending
keys.forEach(k=>$(k).onclick=()=>{pending=k;$('image').click()})
$('image').onchange=async e=>{let f=e.target.files[0];if(!f)return;e.target.value=''
 try{let im=await createImageBitmap(f),c=document.createElement('canvas');c.width=Math.min(3200,im.width);c.height=Math.min(3200,im.height);c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();assign(pending,c);view(pending==='cover'?0:180)}catch{$('info').textContent='Ошибка чтения изображения'}}
async function show(){
 let id=++version,doc=pdf
 if(!doc)return build()
 $('msg').textContent='Загрузка разворота…'
 try{
 const cache=new Map()
 async function render(slot){
 if(!slot)return null
 let {page,half,bleed}=slot
 if(!cache.has(page)){
 let p=await doc.getPage(page),v=p.getViewport({scale:1}),viewport=p.getViewport({scale:Math.min(3,3600/v.width,2300/v.height)})
 let c=document.createElement('canvas');c.width=Math.round(viewport.width);c.height=Math.round(viewport.height)
 await p.render({canvasContext:c.getContext('2d'),viewport}).promise;cache.set(page,c);p.cleanup()}
 let src=cache.get(page),b=bleed?Math.round(src.height*3/303):0,c=document.createElement('canvas');c.width=Math.round((src.width-2*b)/(half===null?1:2));c.height=src.height-2*b;c.getContext('2d').drawImage(src,-b-(half||0)*c.width,-b);return c}
 if(!textures.cover){let face=await render(slots[0]);if(id!==version)return;assign('cover',face);cache.clear();let last=await render(slots[N-1]);if(id!==version)return;assign('back',last);cache.clear()}
 let l=await render(slots[spread-1]),r=await render(slots[spread]);if(id!==version)return
 assign('left',l);assign('right',r);build()
 }catch(err){if(id===version)$('info').textContent='Не удалось прочитать разворот';console.error(err)}
 finally{if(id===version)$('msg').textContent=''}
}
$('jump').onchange=e=>{let num=+e.target.value;if(num===1||num===N){view(0);back=num===N;build();$('jump').value=num;return}spread=T.MathUtils.clamp(Math.floor(+e.target.value/2)*2,2,N-2);view(180);show()}
for(let [k,d] of [['prev',-2],['next',2]])$(k).onclick=()=>{spread=T.MathUtils.clamp(spread+d,2,N-2);view(180);show()}
$('load').onclick=()=>$('pdf').click()
$('pdf').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value='';$('msg').textContent='Читаю PDF…'
 try{
 const lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',import.meta.url).href
 let doc=await lib.getDocument({data:await f.arrayBuffer(),wasmUrl:new URL('.',import.meta.url).href,isEvalSupported:false}).promise,list=[],square
 for(let i=1;i<=doc.numPages;i++){
 let p=await doc.getPage(i),{width:w,height:h}=p.getViewport({scale:1}),ratio=w/h
 let wide=ratio>1.2,bleed=Math.abs(h*25.4/72-303)<.6
 if(i===1)square=(wide?ratio/2:ratio)>.86
 for(let half of wide?[0,1]:[null])list.push({page:i,half,bleed})
 }
 if(list.length>256){doc.loadingTask.destroy();throw Error('Максимум 256 страниц')}
 detach();pdf=doc;slots=list;size(square,Math.max(8,2*Math.ceil(list.length/2)))
 $('info').textContent=doc.numPages+' стр. PDF · '+list.length+(list.length%10===1?' полоса':list.length%10>=2&&list.length%10<=4?' полосы':' полос')+(N>list.length?' + '+(N-list.length)+' пуст.':'')
 assign('cover',null);view(180);await show()
 }catch(err){console.error(err);$('info').textContent=err.message.slice(0,90)}
 finally{$('msg').textContent=''}
}
scene.background=new T.Color($('bg').value);build();resize();new ResizeObserver(resize).observe(stage);$('msg').textContent=''

function fallback(){
 const domElement=document.createElement('canvas'),ctx=domElement.getContext('2d')
 let ratio=1
 return {domElement,setPixelRatio(r){ratio=r},setSize(w,h,css=true){domElement.width=w*ratio;domElement.height=h*ratio;if(css){domElement.style.width=w+'px';domElement.style.height=h+'px'}},render(scene,camera){
 let w=domElement.width,h=domElement.height
 ctx.fillStyle=scene.background?.getStyle()||'#e6e5e2';ctx.fillRect(0,0,w,h)
 scene.updateMatrixWorld();camera.updateMatrixWorld()
 function project(o,x,y,z){let v=new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld).project(camera);return [(1+v.x)*w/2,(1-v.y)*h/2]}
 function path(a){ctx.beginPath();for(let p of a)ctx.lineTo(...p);ctx.closePath()}
 function quad(o,z,k=0){return [[0,H/2+k],[W+k,H/2+k],[W+k,-H/2-k],[0,-H/2-k]].map(([x,y])=>project(o,x,y,z))}
 function panel(o,img,point){
 let n=64
 for(let i=0;i<n;i++){
 let u=i/n,v=(i+1)/n,A=point(u,1),B=point(v,1),C=point(v,-1),D=point(u,-1)
 ctx.save();path([A,B,C,D]);ctx.fillStyle='#f9f8f2';if(!img)ctx.fill()
 if(img){
 let r=(B[0]-A[0]),s=B[1]-A[1],over=1.8/Math.max(1,Math.hypot(r,s))
 ctx.save();path([A,[B[0]+r*over,B[1]+s*over],[C[0]+r*over,C[1]+s*over],D]);ctx.clip()
 ctx.transform(r,s,D[0]-A[0],D[1]-A[1],A[0],A[1])
 ctx.drawImage(img,-i,-.003,n,1.008);ctx.restore()
 }
 ctx.fillStyle='rgba(12,9,4,'+(.34*Math.exp(-u*30)+[.026,.13,.0][$('light').selectedIndex]*u)+')';ctx.fill();ctx.restore()
 }}
 let groups=book.children.filter(o=>o.isGroup),angle=+$('angle').value
 for(let [i,o] of groups.entries()){
 if(!i||angle===180){ctx.save();ctx.shadowBlur=w*.028;ctx.shadowOffsetY=w*.012;ctx.shadowColor='#0005';path(quad(o,0,3));ctx.fillStyle='#aaa';ctx.fill();ctx.restore()}
 let z=4.6+.13*(i?spread/2:(N-spread)/2)
 let top=quad(o,z),low=quad(o,0,3)
 path(low);ctx.fillStyle='#c8c6c1';ctx.fill()
 for(let j=0;j<4;j++){let k=(j+1)%4;path([low[j],low[k],top[k],top[j]]);ctx.fillStyle='#cfccc5';ctx.fill()}
 let outside=i&&new T.Vector3(0,0,1).applyQuaternion(o.quaternion).dot(camera.position.clone().sub(o.position))<0
 if(outside){panel(o,textures[back?'back':'cover']?.image,(u,v)=>project(o,u*W,v*H/2,0));continue}
 let pos=o.children.at(-1).geometry.attributes.position
 panel(o,textures[i?'left':'right']?.image,(u,v)=>{let j=(v===1?0:20*129)+Math.round((i?1-u:u)*128);return project(o,pos.getX(j),pos.getY(j),pos.getZ(j))})
 }
 }}
}

if(!gl)$('reset').insertAdjacentHTML('beforebegin','<small>Лёгкий режим</small>')

// Capture the actual triangulated browser meshes, including UVs and mirrored book halves.
function capture(){
 const w=parseInt($('res').value),data={samples:+$('quality').value,width:W,height:H,pages:N,spread,bend:+$('bend').value,angle:+$('angle').value,background:scene.background.toArray(),light:sun.position.toArray(),power:sun.intensity,fill:fill.intensity,
 resolution:[Math.round(w*Math.min(1,camera.aspect)),Math.round(w/Math.max(1,camera.aspect))],shots:[],sets:{}}
 const old=[el,az,zoom,focus,back,$('angle').value],active=document.querySelector('nav .active')
 function record(name){
  let key=$('angle').value+(back?'back':'')
  data.shots.push({name,key,location:camera.position.toArray(),rotation:camera.quaternion.toArray(),fov:camera.fov})
  if(data.sets[key])return
  const items=data.sets[key]=[]
  book.updateMatrixWorld(true)
  book.traverse(o=>{
   if(!o.geometry||o.material.transparent)return
   const geo=o.geometry,att=geo.attributes,side=o.parent===book.children[1]?'left':'right'
   let tag=Array.isArray(o.material)?'board':att.color?(att.uv?'page':'edges'):o.parent===book?'spine':'hinge'
   let verts=[],idx=Array.from(geo.index.array),point=new T.Vector3()
   for(let j=0;j<att.position.count;j++){
    point.fromBufferAttribute(att.position,j).applyMatrix4(o.matrixWorld)
    verts.push(point.toArray().map(n=>Math.round(n*1e5)/1e8))
   }
   if(o.matrixWorld.determinant()<0)for(let j=0;j<idx.length;j+=3)[idx[j],idx[j+2]]=[idx[j+2],idx[j]]
   items.push({side,tag,verts,idx,uv:att.uv?Array.from(att.uv.array):null,art:tag==='page'?side:tag==='board'?(side==='left'?(back?'back':'cover'):'back'):null})
  })
 }
 collecting=true
 try{draw();record('Моя камера');shots.forEach(([title],i)=>{shot(i);record(title)})}
 finally{[el,az,zoom,focus,back,$('angle').value]=old;collecting=false;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b===active));build()}
 return data
}
$('blend').onclick=async()=>{
 const btn=$('blend'),hint=$('hint')
 hint.hidden=false
 if($('msg').textContent){hint.textContent='Дождитесь загрузки разворота';return}
 btn.disabled=true;hint.textContent='Собираю проект…'
 try{
 const project=capture(),images=['cover','left','right','back'].map(k=>[k,textures[k]?.image])
 const {zipSync,strToU8}=await import('./zip.js')
 let files={'scene.json':strToU8(JSON.stringify(project))}
 files['Artwork/linen.png']=new Uint8Array(await (await new Promise(r=>linen.toBlob(r))).arrayBuffer())
 await Promise.all(['Studio.py','Open.cmd','guide'].map(async name=>{
 let r=await fetch('./'+name+'.txt?v=6');if(!r.ok)throw Error(name)
 let src=await r.text();files[name==='guide'?'README.txt':name]=strToU8(name==='Open.cmd'?src.replace(/\r?\n/g,'\r\n'):src)
 }))
 for(let [key,c] of images){
  if(!c){c=document.createElement('canvas');c.width=project.width;c.height=project.height;let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height)}
  let blob=await new Promise(resolve=>c.toBlob(resolve))
  files['Artwork/'+key+'.png']=[new Uint8Array(await blob.arrayBuffer()),{level:0}]
 }
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([zipSync(files,{level:4})],{type:'application/zip'}))
 link.download='Mockup-'+project.width+'-'+project.spread+'.zip';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 hint.textContent='Распакуйте ZIP и запустите Open.cmd. В Blender нажмите N → Mockup.'
 }catch(err){console.error(err);hint.textContent='Не удалось собрать проект. Обновите страницу и повторите экспорт.'}
 finally{btn.disabled=false}
}
