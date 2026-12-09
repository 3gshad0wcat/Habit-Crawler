window.SYNC=(()=>{
const cfg=window.HC_CONFIG||{},ok=!!(cfg.url&&cfg.anonKey&&!/YOUR_/.test(cfg.url+cfg.anonKey));
let sb=null,user=null,st=ok?"signed out":"not configured",timer=null,busy=false;
if(ok&&window.supabase)try{sb=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true}})}catch(e){}
const set=s=>{st=s;const e=document.getElementById("syncst");if(e)e.textContent=s},val=id=>document.getElementById(id).value,esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const icon=()=>user?(st.startsWith("synced")?"☁️":st.startsWith("offline")?"📴":st.startsWith("sync error")?"⚠️":"🔄"):"";
/* merge: logs are unioned by id minus tombstones; everything else comes from whichever copy changed last */
function merge(a,b){const del=[...new Set([...(a.del||[]),...(b.del||[])])].slice(-3000),ds=new Set(del),seen=new Set(),logs=[];
[...(a.logs||[]),...(b.logs||[])].forEach(l=>{if(!ds.has(l.id)&&!seen.has(l.id)){seen.add(l.id);logs.push(l)}});
const w=(b.mt||0)>(a.mt||0)?b:a;return{...w,logs,del,mt:Math.max(a.mt||0,b.mt||0)}}
function repaint(){render();const h=document.querySelector("#modal h1");if(document.querySelector("#modal.open")&&h&&h.textContent=="Settings")A.settings()}
async function sync(){if(!sb||!user||busy)return;busy=true;set("syncing…");
try{const{data,error}=await sb.from("app_state").select("data").eq("user_id",user.id).maybeSingle();if(error)throw error;
const m=data&&data.data&&data.data.habits?merge(S,data.data):S;
if(JSON.stringify(m)!==JSON.stringify(S)){S=m;lastIds=new Set(S.logs.map(l=>l.id));try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}render()}
const{error:e2}=await sb.from("app_state").upsert({user_id:user.id,data:S,updated_at:new Date().toISOString()});if(e2)throw e2;
set("synced "+new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}))}
catch(e){set(navigator.onLine?"sync error: "+(e.message||e):"offline, changes saved on this device")}finally{busy=false;const b=document.querySelector('[data-a="settings"]');if(b)b.textContent="⚙ "+icon()}}
const push=()=>{if(!sb||!user)return;clearTimeout(timer);set("pending…");timer=setTimeout(sync,1500)};
function panel(){const h='<div class="card"><b>☁ Cloud sync</b>';
if(!ok)return h+'<p class="mut">Not configured yet. Add your Supabase URL and key to config.js.</p></div>';
if(!sb)return h+'<p class="mut">The sync library didn’t load (you may be offline). The app still works and saves on this device.</p></div>';
return user?h+`<p class="mut">Signed in as ${esc(user.email)}</p><p id="syncst">${esc(st)}</p><div class="row"><button class="btn g" data-a="snow">Sync now</button><button class="btn g" data-a="sout">Sign out</button></div></div>`
:h+`<label>Email</label><input id="se" type="email" autocomplete="email"><label>Password (6+ characters)</label><input id="sp" type="password" autocomplete="current-password"><p id="syncst" class="mut">${esc(st)}</p><div class="row"><button class="btn" data-a="sin">Sign in</button><button class="btn g" data-a="sup">Create account</button></div></div>`}
const acts={
async sin(){set("signing in…");const{error}=await sb.auth.signInWithPassword({email:val("se").trim(),password:val("sp")});if(error)set(error.message)},
async sup(){set("creating account…");const{data,error}=await sb.auth.signUp({email:val("se").trim(),password:val("sp")});if(error)return set(error.message);if(!data.session)set("Check your email to confirm, then sign in.")},
async sout(){await sb.auth.signOut()},snow(){sync()}};
async function init(){if(!sb)return;const{data}=await sb.auth.getSession();user=data.session?data.session.user:null;
sb.auth.onAuthStateChange((ev,s)=>{const had=!!user;user=s?s.user:null;if(!!user!==had){set(user?"signing in…":"signed out");if(user)sync();repaint()}});
if(user)sync();addEventListener("online",sync);document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});setInterval(()=>{if(!document.hidden)sync()},60000)}
return{init,push,panel,icon,acts,merge}})();
