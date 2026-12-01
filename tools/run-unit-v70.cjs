'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),command=JSON.parse(fs.readFileSync(path.join(root,'package.json'))).scripts.test.replace('node --test ','node --test --test-reporter=tap ');
const result=cp.spawnSync(command,{cwd:root,shell:true,encoding:'utf8'});process.stdout.write(result.stdout);process.stderr.write(result.stderr);
const report={tested_at:new Date().toISOString(),passed:Number(result.stdout.match(/^# pass (\d+)/m)?.[1]),failed:Number(result.stdout.match(/^# fail (\d+)/m)?.[1]),exit_code:result.status};
fs.mkdirSync(path.join(root,'docs/evidence/v70'),{recursive:true});fs.writeFileSync(path.join(root,'docs/evidence/v70/unit-regression.json'),JSON.stringify(report,null,2)+'\n');assert.equal(result.status,0);assert.equal(report.passed,49);assert.equal(report.failed,0);
