'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),expected=JSON.parse(fs.readFileSync(path.join(root,'build-manifest.json'))),base=(process.env.PUBLIC_URL||'https://compound-eye-prototype.github.io/').replace(/\/?$/,'/');
const sha=b=>crypto.createHash('sha256').update(b.toString('utf8').replace(/\r\n/g,'\n')).digest('hex');
async function get(url){const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(25000)});assert.equal(r.status,200,url);return Buffer.from(await r.arrayBuffer());}
(async()=>{
 let last,manifest;
 for(let i=0;i<24;i++){try{manifest=JSON.parse(await get(base+'build-manifest.json?verify='+Date.now()));assert.equal(manifest.app_version,'v72');assert.equal(manifest.source_commit,expected.source_commit);assert.equal(sha(await get(base+'?verify='+Date.now())),expected.source_files_sha256['index.html']);last=null;break;}catch(e){last=e;console.log('Waiting for Pages build:',i+1);await new Promise(r=>setTimeout(r,5000));}}
 if(last)throw last;
 for(const [file,digest] of Object.entries(expected.source_files_sha256))assert.equal(sha(await get(base+file+'?build='+expected.source_commit)),digest,file);
 for(const entry of [expected.public_appearance,expected.ybot_config])assert.equal(sha(await get(base+entry.path+'?build='+expected.source_commit)),entry.sha256,entry.path);
 console.log('PASS public source / manifest / appearance / motion configuration hashes');
 cp.execFileSync(process.execPath,['tests/browser-v70.cjs'],{cwd:root,stdio:'inherit',env:{...process.env,UI70_BASE_URL:base}});
 cp.execFileSync(process.execPath,['tests/browser-v71.cjs'],{cwd:root,stdio:'inherit',env:{...process.env,UI71_BASE_URL:base}});
 cp.execFileSync(process.execPath,['tests/browser-ybot-bcd.cjs'],{cwd:root,stdio:'inherit',env:{...process.env,UI71_BASE_URL:base}});
 cp.execFileSync(process.execPath,['tests/browser-v72.cjs'],{cwd:root,stdio:'inherit',env:{...process.env,UI72_BASE_URL:base}});
 const old='https://andre20290810.github.io/compound-eye-vr/',baseline=cp.execFileSync('git',['show','45a44c9c0f9e09256b4383e5b38b5e924e581f5e:index.html'],{cwd:root,maxBuffer:8e6});
 assert.equal(sha(await get(old+'?verify='+Date.now())),sha(baseline),'original personal Pages must remain byte-equivalent to the original source');
 fs.writeFileSync(path.join(root,'docs/evidence/v72/public-verification.json'),JSON.stringify({checked_at:new Date().toISOString(),status:'PASS',url:base,source_commit:expected.source_commit,source_hashes:'matched',comparison_suite:JSON.parse(fs.readFileSync(path.join(root,'docs/evidence/v72/public-comparison-regression.json'))).summary,workspace_suite:JSON.parse(fs.readFileSync(path.join(root,'docs/evidence/v71/public-ui-regression.json'))).summary,motion_suite:JSON.parse(fs.readFileSync(path.join(root,'docs/evidence/v71/public-motion-regression.json'))).summary,public_ui_suite:JSON.parse(fs.readFileSync(path.join(root,'docs/evidence/v70/public-regression.json'))).summary,original_site:{url:old,status:'unchanged',html_sha256:sha(baseline)}},null,2)+'\n');
 console.log('PASS original personal site preserved');
})().catch(e=>{console.error(e);process.exitCode=1;});
