// Operator-only: read authorized staging, restore only to a fresh loopback PostgreSQL cluster.
import { spawn, spawnSync } from 'node:child_process';
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { userInfo } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import process from 'node:process';

const ref='btglolctzfhcuaaqugfj';
if(process.platform!=='win32'||process.env.LOC_APPROVE_RESTORE_SOURCE!==ref) throw Error('Explicit authorized staging ref and Windows DPAPI required');
const baseEnv=Object.fromEntries(Object.entries(process.env).filter(([k])=>!k.startsWith('PG')));
const root=process.cwd(), bin=resolve(process.env.LOC_PG_BIN||'test-results/pg-tools/pgsql/bin');
const out=resolve('test-results/db-recovery',randomUUID());
if(!out.startsWith(resolve('test-results')+sep)||!existsSync(join(bin,'pg_dump.exe'))) throw Error('Local tools/output guard failed');
mkdirSync(out,{recursive:true});
const acl=spawnSync('icacls.exe',[out,'/inheritance:r','/grant:r',userInfo().username+':(OI)(CI)F'],{encoding:'utf8',windowsHide:true});
if(acl.status!==0) throw Error('Cannot restrict private backup directory');
let clusterStarted=false,snapshotSession,localEnv,report={at:new Date().toISOString(),sourceRef:ref,applicationRowsWrittenOnSource:false,shortLivedCliLoginInitialized:true,restoreDestination:'fresh native PostgreSQL 17.12 on 127.0.0.1',privateBackupPath:relative(root,out).replaceAll('\\','/'),scopes:['public','auth','storage','supabase_migrations'],storageObjectsBackedUp:false,supabaseServicesRestored:false};
const quote=s=>'"'+s.replaceAll('"','""')+'"';
function run(tool,args,env=process.env,input){
 const result=spawnSync(join(bin,tool+'.exe'),args,{env,encoding:'utf8',input,windowsHide:true,stdio:tool==='pg_ctl'?'ignore':'pipe',timeout:120000,maxBuffer:32*1024*1024});
 if(result.status!==0){writeFileSync(join(out,tool+'-private-error.log'),result.stderr||'Process did not complete');throw Error(tool+' failed; private diagnostic retained locally');}
 return (result.stdout||'').trim();
}
function query(sql,env){return run('psql',['-X','-q','-A','-t','-v','ON_ERROR_STOP=1','-d',env.PGDATABASE,'-c',(env.PGHOST==='127.0.0.1'?'':'set role postgres; ')+sql],env);}
function fingerprints(tables){return `select coalesce(jsonb_agg(x order by x.name collate "C"),'[]'::jsonb) from (${tables.map(t=>`select '${t.schema}.${t.name}' as name, count(*) as rows, md5(coalesce(string_agg(to_jsonb(t)::text,E'\\n' order by to_jsonb(t)::text collate "C"),'')) as md5 from ${quote(t.schema)}.${quote(t.name)} t`).join(' union all ')}) x;`;}
async function getSnapshot(env){
 const child=spawn(join(bin,'psql.exe'),['-X','-q','-A','-t','-v','ON_ERROR_STOP=1','-d','postgres'],{env,windowsHide:true,stdio:['pipe','pipe','pipe']});
 child.stderr.on('data',()=>{});
 const data=await new Promise((ok,fail)=>{let buffer='';const timer=setTimeout(()=>{child.kill();fail(Error('Source snapshot timed out'));},20000);child.once('error',()=>{clearTimeout(timer);fail(Error('Source snapshot process failed'));});child.once('exit',code=>{if(code){clearTimeout(timer);fail(Error('Source snapshot failed'));}});child.stdout.on('data',chunk=>{buffer+=chunk;for(const line of buffer.split(/\r?\n/)){if(line.startsWith('{')){clearTimeout(timer);try{ok(JSON.parse(line));}catch{fail(Error('Source snapshot metadata invalid'));}return;}}});child.stdin.write(`set role postgres; begin isolation level repeatable read read only; set timezone='UTC'; select jsonb_build_object('snapshot',pg_export_snapshot(),'roles',(select jsonb_agg(jsonb_build_object('name',rolname,'bypass',rolbypassrls)) from pg_roles where rolname not like 'pg_%'),'tables',(select jsonb_agg(jsonb_build_object('schema',n.nspname,'name',c.relname) order by n.nspname,c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind='r' and n.nspname in ('public','auth','storage','supabase_migrations')));\n`);});
 return {child,...data};
}
try{
 const cli=spawnSync('pwsh.exe',['-NoProfile','-Command','npx --yes supabase@3.6.0 db dump --remote=btglolctzfhcuaaqugfj --schema public --dry-run'],{encoding:'utf8',windowsHide:true,timeout:60000,maxBuffer:1024*1024});
 if(cli.status!==0) throw Error('Cannot initialize short-lived CLI database login');
 const settings={};for(const name of ['PGHOST','PGPORT','PGUSER','PGPASSWORD','PGDATABASE']){const match=cli.stdout.match(new RegExp('^export '+name+'="([^"\\r\\n]*)"','m'));if(!match)throw Error('CLI login metadata unavailable');settings[name]=match[1];}
 if(settings.PGHOST!=='db.'+ref+'.supabase.co'||settings.PGUSER!=='cli_login_postgres')throw Error('Source database identity mismatch');
 let remote={...baseEnv,...settings,PGSSLMODE:'require',PGCONNECT_TIMEOUT:'8',PGTZ:'UTC',PGOPTIONS:'',PGPASSFILE:'NUL'};
 try{query('select 1;',remote);}catch{
  const pooler=new URL(readFileSync('supabase/.temp/pooler-url','utf8').trim());
  if(!pooler.hostname.endsWith('.pooler.supabase.com')||decodeURIComponent(pooler.username)!=='postgres.'+ref||pooler.password)throw Error('Pooler identity mismatch');
  remote={...remote,PGHOST:pooler.hostname,PGPORT:pooler.port||'5432',PGUSER:'cli_login_postgres.'+ref};query('select 1;',remote);
 }
 snapshotSession=await getSnapshot(remote);
 if(!/^[0-9a-f-]+$/i.test(snapshotSession.snapshot)||!snapshotSession.tables.length)throw Error('Invalid exported snapshot');
 const snapshotSql=`begin isolation level repeatable read read only; set transaction snapshot '${snapshotSession.snapshot}'; set timezone='UTC'; `;
 const sourceRoles=snapshotSession.roles;
 const sourceCatalog=JSON.parse(query(snapshotSql+readFileSync('supabase/audit/catalog.sql','utf8'),remote));
 const sourceRows=JSON.parse(query(snapshotSql+fingerprints(snapshotSession.tables),remote));
 const dump=join(out,'database.dump');
 run('pg_dump',['--format=custom','--no-owner','--role=postgres','--snapshot='+snapshotSession.snapshot,...report.scopes.map(s=>'--schema='+s),'--file='+dump,'--lock-wait-timeout=10s'],remote);
 snapshotSession.child.stdin.end('rollback;\n\\q\n');snapshotSession=undefined;
 report.sourceTableCount=sourceRows.length;report.sourceFingerprints=sourceRows;
 // Encrypt the archive; only the current Windows account can unwrap its AES key via DPAPI.
 const key=randomBytes(32),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv),plain=readFileSync(dump);
 const encrypted=Buffer.concat([iv,cipher.update(plain),cipher.final(),cipher.getAuthTag()]);
 const protectedKey=spawnSync('pwsh.exe',['-NoProfile','-Command',"Add-Type -AssemblyName System.Security; [Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Protect([Convert]::FromBase64String([Console]::In.ReadToEnd().Trim()),$null,[Security.Cryptography.DataProtectionScope]::CurrentUser))"],{input:key.toString('base64'),encoding:'utf8',windowsHide:true});
 if(protectedKey.status!==0)throw Error('Windows key protection failed');
 writeFileSync(join(out,'database.aesgcm'),encrypted);writeFileSync(join(out,'key.dpapi'),protectedKey.stdout.trim());unlinkSync(dump);
 const decoded=spawnSync('pwsh.exe',['-NoProfile','-Command',"Add-Type -AssemblyName System.Security; [Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Unprotect([Convert]::FromBase64String([Console]::In.ReadToEnd().Trim()),$null,[Security.Cryptography.DataProtectionScope]::CurrentUser))"],{input:protectedKey.stdout.trim(),encoding:'utf8',windowsHide:true});
 if(decoded.status!==0)throw Error('Windows key unprotect failed');
 const decipher=createDecipheriv('aes-256-gcm',Buffer.from(decoded.stdout.trim(),'base64'),encrypted.subarray(0,12));decipher.setAuthTag(encrypted.subarray(-16));
 const restoredArchive=Buffer.concat([decipher.update(encrypted.subarray(12,-16)),decipher.final()]);
 if(!plain.equals(restoredArchive))throw Error('Encrypted archive round-trip mismatch');
 writeFileSync(dump,restoredArchive);
 report.encryptedBackupSha256=createHash('sha256').update(encrypted).digest('hex');report.encryptedWith='AES-256-GCM + Windows DPAPI CurrentUser; private directory ACL';
 const server=createServer();await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const port=server.address().port;await new Promise(ok=>server.close(ok));
 localEnv={...baseEnv,PGHOST:'127.0.0.1',PGPORT:String(port),PGUSER:'postgres',PGPASSWORD:randomBytes(32).toString('hex'),PGDATABASE:'postgres',PGSSLMODE:'disable',PGTZ:'UTC',PGOPTIONS:'',PGPASSFILE:'NUL'};
 const cluster=join(out,'cluster');
 const localPasswordFile=join(out,'init-password.tmp');writeFileSync(localPasswordFile,localEnv.PGPASSWORD+'\n');
 try{run('initdb',['-D',cluster,'-U','postgres','--encoding=UTF8','--locale=C','--auth=scram-sha-256','--pwfile='+localPasswordFile],localEnv);}finally{unlinkSync(localPasswordFile);}
 run('pg_ctl',['-D',cluster,'-l',join(out,'postgres.log'),'-o',`-p ${port} -h 127.0.0.1 -F`,'-w','start'],localEnv);clusterStarted=true;
 // Roles are read from the same exported metadata, without passwords or login privileges.
 const roleNames=sourceRoles;
 query(roleNames.filter(x=>x.name!=='postgres').map(x=>`create role ${quote(x.name)} nologin ${x.bypass?'bypassrls':'nobypassrls'};`).join('\n'),localEnv);
 run('createdb',['--template=template0','loc_restore'],localEnv);localEnv.PGDATABASE='loc_restore';
 query('create schema extensions; create extension pgcrypto with schema extensions; create extension "uuid-ossp" with schema extensions;',localEnv);
 const toc=run('pg_restore',['--list',dump],localEnv).split(/\r?\n/).map(line=>/ SCHEMA - public /.test(line)?';'+line:line).join('\n');
 writeFileSync(join(out,'restore.list'),toc);
 run('pg_restore',['--exit-on-error','--single-transaction','--no-owner','--use-list='+join(out,'restore.list'),'--dbname=loc_restore',dump],localEnv);
 const restoredRows=JSON.parse(query(fingerprints(JSON.parse(query("select jsonb_agg(jsonb_build_object('schema',n.nspname,'name',c.relname) order by n.nspname,c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind='r' and n.nspname in ('public','auth','storage','supabase_migrations');",localEnv))),localEnv));
 report.restoredFingerprints=restoredRows;
 report.fingerprintDifferences=sourceRows.filter(x=>!restoredRows.some(y=>y.name===x.name&&y.rows===x.rows&&y.md5===x.md5)).map(x=>({name:x.name,sourceRows:x.rows,restoredRows:restoredRows.find(y=>y.name===x.name)?.rows}));
 if(JSON.stringify(sourceRows)!==JSON.stringify(restoredRows))throw Error('Restored row counts/fingerprints differ');
 const catalog=JSON.parse(query(readFileSync('supabase/audit/catalog.sql','utf8'),localEnv));
 report.catalogMatchesSnapshot=Object.fromEntries(['tables','functions','policies','triggers'].map(section=>[section,JSON.stringify(sourceCatalog[section])===JSON.stringify(catalog[section])]));
 if(Object.values(report.catalogMatchesSnapshot).some(x=>!x))throw Error('Restored catalog/grants differ from snapshot');
 if(!catalog.tables.every(t=>t.rls)||catalog.tables.length<26)throw Error('Restored RLS inventory failed');
 const wallet=catalog.tables.find(t=>t.name==='loc_wallets');if(wallet.authenticated_update||wallet.anon_select)throw Error('Restored wallet grants failed');
 const qaId='8e8d8908-2ff7-4981-86f3-e263e81ebce5';
 const qa=JSON.parse(query("select jsonb_build_object('email',email,'confirmed',email_confirmed_at is not null) from auth.users where id='"+qaId+"';",localEnv));
 if(!qa?.confirmed||!qa.email.endsWith('@loc.invalid'))throw Error('Isolated QA identity guard failed');
 if(query("select exists(select 1 from public.loc_admins where user_id='"+qaId+"');",localEnv)!=='f')throw Error('QA must not be admin in source backup');
 const actor="set role authenticated; set request.jwt.claim.sub='"+qaId+"'; ";
 const contentKey='restore-drill-'+randomUUID();
 const denied=()=>{const r=spawnSync(join(bin,'psql.exe'),['-X','-q','-A','-t','-v','ON_ERROR_STOP=1','-d','loc_restore','-c',actor+"select public.loc_admin_write('greeting','"+contentKey+"','{}');"],{env:localEnv,encoding:'utf8',windowsHide:true});if(r.status===0||!r.stderr?.includes('admin_required'))throw Error('Isolated nonadmin gate did not reject correctly');};
 denied();
 const membership=operation=>run('psql',['-X','-q','-v','ON_ERROR_STOP=1','-d','loc_restore','-v','admin_uuid='+qaId,'-v','admin_email='+qa.email,'-v','admin_action='+operation,'-f','supabase/operations/admin.sql'],localEnv);
 membership('grant');membership('grant');
 const draft=Number(query(actor+"select public.loc_admin_write('greeting','"+contentKey+"','{\"text\":\"Restore rehearsal\"}');",localEnv));
 if(query("set role anon; select count(*) from public.loc_admin_content where content_key='"+contentKey+"';",localEnv)!=='0')throw Error('Draft visible to anonymous reader');
 query(actor+"select public.loc_admin_publish('greeting','"+contentKey+"',"+draft+");",localEnv);
 if(query("set role anon; select count(*) from public.loc_admin_content where content_key='"+contentKey+"';",localEnv)!=='1')throw Error('Published content not visible');
 membership('revoke');membership('revoke');denied();
 const actions=JSON.parse(query("select jsonb_agg(action order by id) from public.loc_admin_audit where actor_id='"+qaId+"';",localEnv));
 for(const action of ['membership.grant','draft.save','publish','membership.revoke'])if(actions.filter(x=>x===action).length!==1)throw Error('Isolated admin audit action missing or duplicated');
 report.isolatedAdmin={negativeBeforeGrant:true,draftPrivate:true,publishVisible:true,revocationImmediate:true,auditPreserved:true,repeatGrantRevokeNoOp:true,cloudAdminGranted:false};
 report.status='PASS';report.allRowFingerprintsMatched=true;report.restoredLocTables=catalog.tables.length;report.allLocTablesRls=true;report.restoredMigrations=Number(query('select count(*) from supabase_migrations.schema_migrations;',localEnv));report.sourceSnapshotConsistent=true;report.archivePlaintextRemoved=true;report.databaseDeleted=false;
 console.log('PASS: consistent live logical backup decrypted and restored to isolated native PostgreSQL; '+sourceRows.length+' table fingerprints match');
} catch(e){report.status='FAIL';report.failure=e.message;process.exitCode=1;console.error(e.message);}
finally{
 if(snapshotSession){snapshotSession.child.stdin.end('rollback;\n\\q\n');snapshotSession.child.kill();}
 if(clusterStarted){try{run('pg_ctl',['-D',join(out,'cluster'),'-m','fast','-w','stop'],localEnv);report.localClusterStopped=true;}catch{report.localClusterStopped=false;process.exitCode=1;}}
 if(existsSync(join(out,'database.dump')))unlinkSync(join(out,'database.dump'));
 writeFileSync(join(out,'verification.json'),JSON.stringify(report,null,2)+'\n');
 mkdirSync('docs/evidence/wave4a',{recursive:true});writeFileSync('docs/evidence/wave4a/db-recovery-verification.json',JSON.stringify(report,null,2)+'\n');
 console.log('Evidence: docs/evidence/wave4a/db-recovery-verification.json; private archive remains Git-ignored');
}
