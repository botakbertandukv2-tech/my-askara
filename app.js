const $ = (s) => document.querySelector(s);
const form = $("#chatForm"), promptBox = $("#prompt"), messagesEl = $("#messages");
const welcome = $("#welcome"), sendButton = $("#sendButton"), modelSelect = $("#modelSelect");
const historyEl = $("#history");
const SYSTEM = "Kamu adalah ASKARA AI, asisten AI general yang ramah, jelas, jujur, dan membantu. Jawab dalam bahasa yang digunakan pengguna (utamakan Bahasa Indonesia bila pengguna memakai Bahasa Indonesia). Berikan jawaban terstruktur dan praktis. Jika tidak tahu atau tidak yakin, katakan dengan jujur. Jangan mengarang fakta atau sumber.";
let conversations = [], current = [], busy = false, activeId = null;

function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2800)}
function newId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function titleOf(items){const t=items.find(x=>x.role==="user")?.content||"Percakapan baru";return t.slice(0,42)+(t.length>42?"…":"")}
function save(){try{localStorage.setItem("askara_chats",JSON.stringify(conversations.slice(0,30)))}catch{}}
function load(){try{conversations=JSON.parse(localStorage.getItem("askara_chats")||"[]")}catch{conversations=[]}renderHistory()}
function renderHistory(){historyEl.innerHTML="";if(!conversations.length){historyEl.innerHTML='<div class="history-empty">Percakapanmu akan muncul di sini.</div>';return}conversations.forEach(c=>{const b=document.createElement("button");b.className="history-item";b.textContent=c.title;b.onclick=()=>openChat(c.id);historyEl.append(b)})}
function openChat(id){const c=conversations.find(x=>x.id===id);if(!c)return;activeId=id;current=c.messages;renderMessages();welcome.hidden=true;$("#sidebar").classList.remove("open")}
function startNew(){current=[];activeId=null;messagesEl.innerHTML="";welcome.hidden=false;promptBox.focus();$("#sidebar").classList.remove("open")}
function escapeHTML(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function formatText(s){let x=escapeHTML(s);x=x.replace(/```([\s\S]*?)```/g,(_,c)=>`<pre><code>${c.trim()}</code></pre>`);x=x.replace(/`([^`]+)`/g,"<code>$1</code>");x=x.replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>");return x}
function addMessage(role,content){const row=document.createElement("div");row.className="message "+(role==="user"?"user":"assistant");const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent=role==="user"?"U":"A";const body=document.createElement("div");body.className="message-content";body.innerHTML=formatText(content);row.append(avatar,body);messagesEl.append(row);row.scrollIntoView({behavior:"smooth",block:"end"})}
function renderMessages(){messagesEl.innerHTML="";current.forEach(m=>{if(m.role!=="system")addMessage(m.role,m.content)})}
async function send(text){if(busy||!text.trim())return;const userText=text.trim();promptBox.value="";resize();welcome.hidden=true;busy=true;sendButton.disabled=true;
current.push({role:"user",content:userText});addMessage("user",userText);
const typing=document.createElement("div");typing.className="typing";typing.textContent="ASKARA sedang berpikir…";messagesEl.append(typing);typing.scrollIntoView({behavior:"smooth",block:"end"});
try{
 const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:modelSelect.value,messages:[{role:"system",content:SYSTEM},...current]})});
 const data=await response.json();if(!response.ok)throw new Error(data.error||"Permintaan gagal.");
 const answer=String(data.answer||"").trim();if(!answer)throw new Error("Jawaban kosong dari model.");
 typing.remove();current.push({role:"assistant",content:answer});addMessage("assistant",answer);
 if(!activeId)activeId=newId();let c=conversations.find(x=>x.id===activeId);if(!c){c={id:activeId,title:titleOf(current),messages:current};conversations.unshift(c)}else{c.messages=current;c.title=titleOf(current);conversations=conversations.filter(x=>x.id!==activeId);conversations.unshift(c)}save();renderHistory();
}catch(e){typing.remove();addMessage("assistant","Maaf, terjadi kendala: "+e.message+"\n\nPeriksa API key, saldo/akses model, dan konfigurasi Vercel lalu coba lagi.");}
finally{busy=false;sendButton.disabled=false;promptBox.focus()}
}
function resize(){promptBox.style.height="auto";promptBox.style.height=Math.min(promptBox.scrollHeight,160)+"px"}
form.addEventListener("submit",e=>{e.preventDefault();send(promptBox.value)});
promptBox.addEventListener("input",resize);promptBox.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit()}});
$("#newChat").onclick=startNew;$("#clearHistory").onclick=()=>{if(confirm("Hapus semua riwayat percakapan di perangkat ini?")){conversations=[];save();renderHistory();startNew()}};
$("#themeToggle").onclick=()=>document.body.classList.toggle("dark");
$("#mobileMenu").onclick=()=>$("#sidebar").classList.toggle("open");
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>send(b.dataset.prompt));
async function loadModels(){try{const r=await fetch("/api/models");if(!r.ok)throw 0;const data=await r.json();const list=Array.isArray(data)?data:(data.data||data.models||[]);const usable=list.filter(m=>m.id||m.name);if(!usable.length)throw 0;modelSelect.innerHTML="";usable.forEach(m=>{const id=m.id||m.name;const o=document.createElement("option");o.value=id;o.textContent=(m.name&&m.name!==id?m.name+" · ":"")+id;modelSelect.append(o)});const preferred=usable.find(m=>/gpt-oss-20b|gpt-5.4-nano/i.test(m.id||m.name));if(preferred)modelSelect.value=preferred.id||preferred.name;}catch{modelSelect.innerHTML='<option value="openai/gpt-oss-20b">openai/gpt-oss-20b</option>';}}
load();loadModels();
