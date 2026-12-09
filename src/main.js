import * as THREE from 'three';
import './style.css';

const canvas = document.querySelector('#orb-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.z = 7.2;
const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
const group = new THREE.Group();
scene.add(group);

const coreGeo = new THREE.IcosahedronGeometry(1.45, 5);
const coreMat = new THREE.MeshPhysicalMaterial({
  color: 0x14221e, roughness: 0.32, metalness: 0.45,
  clearcoat: 0.8, clearcoatRoughness: 0.22,
  emissive: 0x07150f, emissiveIntensity: 0.7
});
const core = new THREE.Mesh(coreGeo, coreMat);
group.add(core);

const wire = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.92, 2),
  new THREE.MeshBasicMaterial({color:0x77998a, wireframe:true, transparent:true, opacity:0.14})
);
group.add(wire);

const ringMat = new THREE.MeshBasicMaterial({color:0x80cba4, transparent:true, opacity:0.19});
const rings = [];
for(let i=0;i<3;i++){
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.02 + i*.08, .009, 8, 180), ringMat.clone());
  ring.rotation.set(0.7+i*.65, 0.25+i*.8, i*.7);
  group.add(ring); rings.push(ring);
}

const eyeMat = new THREE.MeshBasicMaterial({color:0xc9f3dc});
const eyes = [];
for(const x of [-.52,.52]){
  const eye = new THREE.Mesh(new THREE.SphereGeometry(.095,20,14), eyeMat);
  eye.scale.set(1.9,.22,.5); eye.position.set(x,.05,1.39); group.add(eye); eyes.push(eye);
}
const mouth = new THREE.Mesh(new THREE.TorusGeometry(.13,.018,8,40,Math.PI), new THREE.MeshBasicMaterial({color:0x9ccdb2}));
mouth.position.set(0,-.48,1.4); mouth.rotation.z=Math.PI; group.add(mouth);

const starGeo = new THREE.BufferGeometry();
const starPositions=[];
for(let i=0;i<220;i++){starPositions.push((Math.random()-.5)*11,(Math.random()-.5)*9,(Math.random()-.5)*5-1)}
starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
const stars = new THREE.Points(starGeo,new THREE.PointsMaterial({color:0x8ce6b5,size:.018,transparent:true,opacity:.65}));
scene.add(stars);

let speaking=false, listening=false, soundOn=true;
function resize(){
 const r=canvas.getBoundingClientRect();
 renderer.setSize(r.width,r.height,false);
 camera.aspect=r.width/Math.max(r.height,1);camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas); resize();
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const t=clock.getElapsedTime();
 group.rotation.y=Math.sin(t*.22)*.16;
 group.rotation.x=Math.sin(t*.18)*.08;
 core.scale.setScalar(1+Math.sin(t*1.3)*(speaking?.025:.009));
 wire.rotation.y=-t*.055; wire.rotation.x=t*.025;
 rings.forEach((r,i)=>{r.rotation.z+=.0015*(i+1);});
 eyes.forEach(e=>{e.scale.y=(speaking?.22+Math.abs(Math.sin(t*13))*.12:.22);});
 mouth.scale.y=speaking?1+Math.abs(Math.sin(t*14))*.65:1;
 stars.rotation.y=t*.008;
 renderer.render(scene,camera);
}
animate();

const form=document.querySelector('#chat-form');
const input=document.querySelector('#prompt');
const messages=document.querySelector('#messages');
const state=document.querySelector('#orb-state');
const mic=document.querySelector('#mic-btn');
const soundToggle=document.querySelector('#sound-toggle');
const attach=document.querySelector('#attach-btn');

function setState(value){state.textContent=value;document.querySelector('#orb-wrap').classList.toggle('is-active',value!=='ASKARA SIAP')}
function addMessage(role,text){
 const el=document.createElement('div');el.className=`message ${role}`;el.textContent=text;
 messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;
}
function speak(text){
 if(!soundOn || !('speechSynthesis' in window)) return;
 speechSynthesis.cancel();
 const utterance=new SpeechSynthesisUtterance(text);
 utterance.lang='id-ID';utterance.rate=1.02;utterance.pitch=1;
 utterance.onstart=()=>{speaking=true;setState('ASKARA BERBICARA')};
 utterance.onend=()=>{speaking=false;setState('ASKARA SIAP')};
 speechSynthesis.speak(utterance);
}
async function sendMessage(text){
 const clean=text.trim();if(!clean)return;
 addMessage('user',clean);input.value='';setState('SEDANG BERPIKIR');
 const waiting=addMessage('assistant','Askara sedang berpikir...');
 try{
   const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:clean})});
   const data=await response.json();
   if(!response.ok) throw new Error(data.error||'Permintaan gagal.');
   waiting.textContent=data.reply||'Maaf, belum ada jawaban.';
   setState('ASKARA SIAP');speak(waiting.textContent);
 }catch(err){
   waiting.textContent=`Belum bisa terhubung ke AI: ${err.message}\n\nPastikan API key sudah dipasang di Environment Variables Vercel.`;
   setState('PERIKSA KONEKSI');
 }
}
form.addEventListener('submit',e=>{e.preventDefault();sendMessage(input.value)});
document.querySelectorAll('.suggestion').forEach(b=>b.addEventListener('click',()=>sendMessage(b.dataset.prompt)));
soundToggle.addEventListener('click',()=>{soundOn=!soundOn;soundToggle.style.opacity=soundOn?'1':'.4';if(!soundOn)speechSynthesis?.cancel()});
attach.addEventListener('click',()=>addMessage('assistant','Fitur lampiran belum diaktifkan pada versi awal Askara AI.'));

const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let recognition;
if(SpeechRecognition){
 recognition=new SpeechRecognition();recognition.lang='id-ID';recognition.interimResults=true;
 recognition.onstart=()=>{listening=true;mic.classList.add('active');setState('MENDENGARKAN')};
 recognition.onresult=e=>{let text='';for(let i=e.resultIndex;i<e.results.length;i++)text+=e.results[i][0].transcript;input.value=text;if(e.results[e.results.length-1].isFinal){listening=false;mic.classList.remove('active');setState('ASKARA SIAP');sendMessage(text)}};
 recognition.onerror=()=>{listening=false;mic.classList.remove('active');setState('ASKARA SIAP')};
 recognition.onend=()=>{listening=false;mic.classList.remove('active');if(state.textContent==='MENDENGARKAN')setState('ASKARA SIAP')};
 mic.addEventListener('click',()=>{try{if(listening)recognition.stop();else recognition.start()}catch{}});
}else{
 mic.addEventListener('click',()=>addMessage('assistant','Browser ini belum mendukung pengenalan suara. Coba Chrome Android dan izinkan akses mikrofon.'));
}
  
