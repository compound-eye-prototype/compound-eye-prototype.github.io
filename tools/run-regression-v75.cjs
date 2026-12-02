'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'docs/evidence/v75');fs.mkdirSync(out,{recursive:true});
const env={...process.env,BROWSER_EXECUTABLE:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'};
const suites=[['browser-v63.cjs','v63/browser-regression.json','research-core'],['browser-v63-ui.cjs','v63/ui-regression.json','research-ui'],['browser-v63-additions.cjs','v63/additions-regression.json','appearance'],['browser-v63-visor.cjs','v63/visor-regression.json','visor'],['browser-v69.cjs','v69/workspace-regression.json','timeline'],['browser-v70.cjs','v70/ui-regression.json','primary-ui'],['browser-v71.cjs','v71/ui-regression.json','workspace'],['browser-ybot-bcd.cjs','v71/motion-regression.json','motions'],['browser-v72.cjs','v72/comparison-regression.json','comparison-regression'],['browser-v73.cjs','v73/repair-regression.json','repair-regression'],['browser-v74.cjs','v74/dynamics-regression.json','dynamics-regression'],['browser-v75.cjs','v75/replay-focus-regression.json','replay-focus']];
const only=process.argv.find(x=>x.startsWith('--only='))?.slice(7).split(',');
const reports=[];
for(const [script,file,name] of suites){
 if(only&&!only.includes(name)){const previous=JSON.parse(fs.readFileSync(path.join(out,name+'.json')));reports.push({path:'docs/evidence/v75/'+name+'.json',summary:previous.summary,exit_code:previous.summary.failed?1:0,retained_after_test_metric_selection_fix:true});continue;}
 console.log('START',script,new Date().toISOString());const r=cp.spawnSync(process.execPath,['tests/'+script],{cwd:root,env,stdio:'inherit'});
 const from=path.join(root,'docs/evidence',file),to=path.join(out,name+'.json');if(from!==to)fs.copyFileSync(from,to);
 const report=JSON.parse(fs.readFileSync(to));reports.push({path:'docs/evidence/v75/'+name+'.json',summary:report.summary,exit_code:r.status});
}
const full={tested_at:new Date().toISOString(),suites:reports,summary:{passed:reports.reduce((n,r)=>n+(r.summary?.passed||0),0),failed:reports.reduce((n,r)=>n+(r.summary?.failed||0)+(r.exit_code&&!r.summary?.failed?1:0),0)}};
fs.writeFileSync(path.join(out,'full-browser-regression.json'),JSON.stringify(full,null,2)+'\n');console.log('FULL SUMMARY',JSON.stringify(full.summary));assert.equal(full.summary.failed,0);assert.equal(full.suites.length,12);assert.ok(full.summary.passed>=169);
