const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
test('effectif fields have visible explanatory labels, no missing IDs and local scroll area',()=>{
 const section=html.slice(html.indexOf('id="view-effectif"'),html.indexOf('<!-- OBJECTIFS INDIVIDUELS -->'));
 for(const [id,label] of Object.entries({jNom:'Nom et prénom',jNum:'N° de maillot',jLicence:'N° de licence',jPoste:'Poste',jTaille:'Taille',jNaissance:'Date de naissance',jEmail:'Email'})){
  const match=section.match(new RegExp('<label[^>]*>([^<]*)<(?:input|select)[^>]*id="'+id+'"'));
  assert.ok(match,id);assert.ok(match[1].includes(label),label);
 }
 assert.match(section,/role="region" aria-label="Tableau effectif défilant" tabindex="0"/);
 assert.match(section,/id="btnAddJoueur"/);
});
test('narrow screen keeps readable inputs, responsive grid and locally scrolling table',()=>{
 assert.match(html,/\.effectif-add-form\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(html,/\.effectif-name,\.effectif-license,\.effectif-email,\.effectif-add-form #btnAddJoueur\{grid-column:1\/-1\}/);
 assert.match(html,/#view-effectif #filtreEffectif,#view-effectif #teamPhotoUrl,#season\{font-size:16px\}/);
 assert.match(html,/#view-effectif \.table-wrap\{overflow-x:auto;max-width:100%;min-width:0\}/);
 assert.match(html,/@media screen and \(max-width:350px\)\{\s*\.effectif-add-form\{grid-template-columns:minmax\(0,1fr\)\}/);
});
test('login overlay excludes the app from keyboard and accessibility navigation until closed',()=>{
 assert.match(html,/<body class="auth-open">/);
 assert.match(html,/<div class="app" inert>/);
 assert.match(html,/id="auth" role="dialog" aria-modal="true" aria-labelledby="authTitre"/);
 const a=html.slice(html.indexOf('function majEcranAuth()'),html.indexOf('/* bandeau permanent'));
 const box={classList:{add(){},remove(){}}},state={closed:false,body:new Set(['auth-open']),inert:true},app={removeAttribute(k){assert.equal(k,'inert');state.inert=false}};
 const doc={getElementById:()=>box,body:{classList:{remove:x=>state.body.delete(x)}},querySelector:()=>app};
 const ctx=vm.createContext({document:doc});vm.runInContext(a,ctx);ctx.fermerEcranAuth();
 assert.equal(state.inert,false);assert.equal(state.body.has('auth-open'),false);
 assert.match(a,/setAttribute\('inert',''\)/);
});
