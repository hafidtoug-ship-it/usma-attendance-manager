(function(root){
  'use strict';
  const KEY='coachpro_offline_v1',TTL=86400000,ITER=600000,MAX=640000;
  const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true});
  const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(x);
  function day(x){if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;const t=Date.parse(x+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===x;}
  function only(obj,keys){return obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(obj,k));}
  const str=(x,n)=>typeof x==='string'&&x.length<=n;
  function b64(bytes){let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
  function un64(x){if(typeof x!=='string'||x.length>MAX||!x.length||!/^[A-Za-z0-9_-]+$/.test(x))throw Error('Copie locale invalide.');return Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-x.length%4)%4)),c=>c.charCodeAt(0));}
  async function hash(x){return b64(new Uint8Array(await crypto.subtle.digest('SHA-256',te.encode(x))));}
  async function tags(c){if(!uuid(c.owner)||!uuid(c.club)||!uuid(c.team)||!['staff','player'].includes(c.role))throw Error('Compte ou équipe invalide.');return {owner_tag:await hash(c.owner.toLowerCase()),scope_tag:await hash([c.owner,c.club,c.team,c.role].join(':').toLowerCase())};}
  function same(a,b){return !!a&&!!b&&a.owner===b.owner&&a.club===b.club&&a.team===b.team&&a.role===b.role;}
  function validate(s,now=Date.now()){
    if(!only(s,['version','owner','club','team','role','club_name','team_name','created_at','expires_at','from_date','to_date','sessions','matches'])||s.version!==1||!uuid(s.owner)||!uuid(s.club)||!uuid(s.team)||!['staff','player'].includes(s.role)||!str(s.club_name,120)||!str(s.team_name,120)||!s.club_name||!s.team_name)throw Error('Copie non conforme.');
    if(!Number.isSafeInteger(s.created_at)||!Number.isSafeInteger(s.expires_at)||s.expires_at-s.created_at!==TTL||s.created_at>now+300000||s.expires_at<=now)throw Error('Copie expirée ou heure de l’appareil incorrecte.');
    if(!day(s.from_date)||!day(s.to_date)||Date.parse(s.to_date)-Date.parse(s.from_date)!==14*TTL||!Array.isArray(s.sessions)||s.sessions.length>200||!Array.isArray(s.matches)||s.matches.length>200)throw Error('Programme invalide ou incomplet.');
    const inRange=x=>day(x)&&x>=s.from_date&&x<=s.to_date;
    for(const x of s.sessions)if(!only(x,['date','time','title','location'])||!inRange(x.date)||!(x.time===null||typeof x.time==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time))||!str(x.title,100)||!str(x.location,140))throw Error('Séance non conforme.');
    for(const x of s.matches)if(!only(x,['date','opponent','venue'])||!inRange(x.date)||!str(x.opponent,100)||!x.opponent||!str(x.venue,100))throw Error('Rencontre non conforme.');
    return s;
  }
  function envelope(e,now=Date.now(),fresh=true){
    if(!only(e,['version','salt','iv','owner_tag','scope_tag','created_at','expires_at','cipher'])||e.version!==1||!Number.isSafeInteger(e.created_at)||!Number.isSafeInteger(e.expires_at)||e.expires_at-e.created_at!==TTL||e.created_at>now+300000||(fresh&&e.expires_at<=now))throw Error('Copie expirée ou invalide.');
    if(!/^[A-Za-z0-9_-]{43}$/.test(e.owner_tag)||! /^[A-Za-z0-9_-]{43}$/.test(e.scope_tag)||un64(e.salt).length!==16||un64(e.iv).length!==12||un64(e.cipher).length<16)throw Error('Copie invalide.');
    return e;
  }
  function aad(e){return te.encode(JSON.stringify([e.version,e.salt,e.iv,e.owner_tag,e.scope_tag,e.created_at,e.expires_at]));}
  function password(p){if(typeof p!=='string'||[...p].length<10||p.length>256||!p.trim())throw Error('Choisis une phrase secrète de 10 caractères minimum.');return p;}
  async function keyFor(pass,salt){const material=await crypto.subtle.importKey('raw',te.encode(password(pass)),{name:'PBKDF2'},false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITER,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
  async function sealKey(s,key,salt,prior){
    validate(s);const t=await tags(s);if(prior&&(prior.owner_tag!==t.owner_tag||prior.scope_tag!==t.scope_tag||s.created_at<prior.created_at))throw Error('La nouvelle copie ne correspond pas au compte ou est plus ancienne.');
    const iv=crypto.getRandomValues(new Uint8Array(12));let e={version:1,salt:b64(salt),iv:b64(iv),...t,created_at:s.created_at,expires_at:s.expires_at,cipher:''};
    const input=te.encode(JSON.stringify(s));if(input.length>460000)throw Error('Programme trop volumineux pour cet appareil.');
    e.cipher=b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(e),tagLength:128},key,input)));
    if(JSON.stringify(e).length>MAX)throw Error('Copie trop volumineuse.');
    return e;
  }
  async function seal(s,pass){validate(s);const salt=crypto.getRandomValues(new Uint8Array(16));const key=await keyFor(pass,salt);return sealKey(s,key,salt,null);}
  async function unlock(e,pass){
    envelope(e);const key=await keyFor(pass,un64(e.salt));let s;
    try{s=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(e.iv),additionalData:aad(e),tagLength:128},key,un64(e.cipher))));}
    catch{throw Error('Phrase secrète incorrecte ou copie altérée.');}
    validate(s);const t=await tags(s);if(t.owner_tag!==e.owner_tag||t.scope_tag!==e.scope_tag||s.created_at!==e.created_at||s.expires_at!==e.expires_at)throw Error('Copie non conforme.');
    return {snapshot:s,key};
  }
  async function reseal(s,e,key){envelope(e);if(!key||key.extractable!==false)throw Error('Copie verrouillée.');return sealKey(s,key,un64(e.salt),e);}
  function read(){try{const raw=localStorage.getItem(KEY);if(!raw)return null;if(raw.length>MAX)throw Error('Taille de copie invalide.');return envelope(JSON.parse(raw),Date.now(),false);}catch{return null;}}
  function write(e){envelope(e);const raw=JSON.stringify(e);if(raw.length>MAX)throw Error('Copie trop volumineuse.');localStorage.setItem(KEY,raw);}
  function clear(){try{localStorage.removeItem(KEY);}catch{}}
  function localDay(){const d=new Date(),p=x=>String(x).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
  root.CoachOffline=Object.freeze({KEY,TTL,validate,tags,same,hash,seal,unlock,reseal,read,write,clear,localDay});
})(globalThis);
