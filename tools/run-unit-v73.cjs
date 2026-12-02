'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..');
const command=JSON.parse(fs.readFileSync(path.join(root,'package.json'))).scripts.test.replace('node --test ','node --test --test-reporter=tap '),r=cp.spawnSync(command,{cwd:root,shell:true,encoding:'utf8'});
const report={tested_at:new Date().toISOString(),passed:Number(r.stdout.match(/^# pass (\d+)/m)?.[1]),failed:Number(r.stdout.match(/^# fail (\d+)/m)?.[1]),exit_code:r.status};
fs.mkdirSync(path.join(root,'docs/evidence/v73'),{recursive:true});fs.writeFileSync(path.join(root,'docs/evidence/v73/unit-regression.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));if(r.status)process.stdout.write(r.stdout);process.stderr.write(r.stderr);assert.equal(r.status,0);assert.equal(report.failed,0);assert.equal(report.passed,51);
