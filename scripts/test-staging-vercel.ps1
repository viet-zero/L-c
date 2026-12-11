# Staging-only verification. Temporary Vercel bypass is revoked in finally.
param([switch]$BrowserOnly,[switch]$ConcurrencyOnly,[switch]$PublicProfileOnly,[switch]$Wave4Only)
$projectId='prj_oo4v3yS5SdeULs9tC33lofhjJR45'
$repoRoot=Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $repoRoot
$testExit=1
$existingKeys=@()
$selectedLogs=if($Wave4Only){@('docs/evidence/wave4a/online-wave4.log')}elseif($PublicProfileOnly){@('docs/evidence/supabase-live/online-public-profile.log')}elseif($ConcurrencyOnly){@('docs/evidence/supabase-live/online-concurrency.log')}elseif($BrowserOnly){@('docs/evidence/supabase-live/online-browser.log')}else{@('docs/evidence/supabase-live/online-tests.log','docs/evidence/supabase-live/online-browser.log')}
try {
 if(@($BrowserOnly,$ConcurrencyOnly,$PublicProfileOnly,$Wave4Only).Where({[bool]$_}).Count -gt 1){throw 'Choose only one staging test mode'}
 node -e "const fs=require('fs');if(fs.existsSync('.env.local'))process.loadEnvFile('.env.local');const e=process.env,n=['LOC_TEST_EMAIL_A','LOC_TEST_PASSWORD_A','LOC_TEST_EMAIL_B','LOC_TEST_PASSWORD_B','SUPABASE_PUBLISHABLE_KEY'];if(n.some(k=>!e[k])||e.LOC_ENVIRONMENT!=='staging'||e.LOC_TEST_PROJECT_REF!=='btglolctzfhcuaaqugfj'||e.LOC_ALLOW_TEST_MUTATIONS!=='btglolctzfhcuaaqugfj'||e.LOC_TEST_ORIGIN!=='https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app'){console.error('Staging QA configuration missing or target mismatch; no remote test started');process.exitCode=1;}"
 if($LASTEXITCODE){throw 'Staging QA preflight configuration failed'}
 if(-not (Test-Path -LiteralPath '.vercel/project.json')){throw 'Link this checkout first: npx --yes vercel@68.9.0 link --yes --scope viet-zero --project loc-staging'}
 $linked=Get-Content .vercel/project.json -Raw | ConvertFrom-Json
 if($linked.projectId -ne $projectId){throw 'Vercel checkout project mismatch; no bypass or remote test started'}
 $beforeText=npx --yes vercel@68.9.0 api "/v9/projects/$projectId" --scope viet-zero --raw
 if($LASTEXITCODE){throw 'Cannot read staging protection baseline'}
 $before=$beforeText | ConvertFrom-Json
 $existingKeys=@($before.protectionBypass.PSObject.Properties | ForEach-Object {$_.Name})
 if($existingKeys.Count -ne 0){throw 'Expected isolated staging test with zero existing bypasses'}
 try {
  npx --yes vercel@68.9.0 curl '/api/health?probe=provider' --deployment loc-staging-git-loc-wave2-online-viet-zero.vercel.app --scope viet-zero -- --silent --show-error --output test-results/staging-test-warmup.txt --write-out '%{http_code}'
  $currentText=npx --yes vercel@68.9.0 api "/v9/projects/$projectId" --scope viet-zero --raw
  if($LASTEXITCODE){throw 'Cannot identify staging test bypass'}
  $current=$currentText | ConvertFrom-Json
  $created=@($current.protectionBypass.PSObject.Properties | Where-Object {$_.Name -notin $existingKeys -and $_.Value.scope -eq 'automation-bypass'})
  if($created.Count -ne 1){throw 'Test bypass not uniquely identified'}
  $env:LOC_TEST_PROTECTION_BYPASS=$created[0].Name
  node -e "(async()=>{const origin='https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app';for(let i=0;i<12;i++){const r=await fetch(origin+'/api/health?probe=provider',{redirect:'manual',headers:{'x-vercel-protection-bypass':process.env.LOC_TEST_PROTECTION_BYPASS}});if(r.status===200){const x=await r.json();if(x.environment==='staging'&&x.provider?.projectHost==='btglolctzfhcuaaqugfj.supabase.co'&&x.provider.anonymousChecksPassed){require('fs').writeFileSync('docs/evidence/supabase-live/vercel-provider-ready.json',JSON.stringify(x,null,2)+'\n');console.log('Authorized staging provider ready');return;}}await new Promise(resolve=>setTimeout(resolve,1000));}throw Error('Staging readiness did not pass');})().catch(()=>{console.error('Staging preflight failed before test mutations');process.exitCode=1});"
  if($LASTEXITCODE){throw 'Staging provider preflight failed'}
  $testExit=0
  if($Wave4Only){
   node --test tests/online-wave4.test.mjs *> docs/evidence/wave4a/online-wave4.log
   $testExit=$LASTEXITCODE
  }
  if($PublicProfileOnly){
   node --test tests/online-public-profile.test.mjs *> docs/evidence/supabase-live/online-public-profile.log
   $testExit=$LASTEXITCODE
  }
  if($ConcurrencyOnly){
   node --test tests/online-concurrency.test.mjs *> docs/evidence/supabase-live/online-concurrency.log
   $testExit=$LASTEXITCODE
  }
  if(-not $BrowserOnly -and -not $ConcurrencyOnly -and -not $PublicProfileOnly -and -not $Wave4Only){
   npm run test:online *> docs/evidence/supabase-live/online-tests.log
   $testExit=$LASTEXITCODE
  }
  if($testExit -eq 0 -and -not $ConcurrencyOnly -and -not $PublicProfileOnly -and -not $Wave4Only){
   node --test tests/online-browser.test.mjs *> docs/evidence/supabase-live/online-browser.log
   $testExit=$LASTEXITCODE
  }
 } finally {
  node -e "const fs=require('fs');if(fs.existsSync('.env.local'))process.loadEnvFile('.env.local');for(const p of ['docs/evidence/supabase-live/online-tests.log','docs/evidence/supabase-live/online-browser.log','docs/evidence/supabase-live/online-concurrency.log','docs/evidence/supabase-live/online-public-profile.log','docs/evidence/wave4a/online-wave4.log'])if(fs.existsSync(p)){let t=fs.readFileSync(p,'utf8');for(const n of ['LOC_TEST_PROTECTION_BYPASS','LOC_TEST_PASSWORD_A','LOC_TEST_PASSWORD_B','SUPABASE_PUBLISHABLE_KEY'])if(process.env[n])t=t.replaceAll(process.env[n],'[REDACTED]');t=t.replace(/Bearer\s+[A-Za-z0-9._-]+/g,'Bearer [REDACTED]').replace(/loc-(?:access|refresh)=[^;\s]+/g,'loc-session=[REDACTED]');fs.writeFileSync(p,t);}"
  Remove-Item Env:LOC_TEST_PROTECTION_BYPASS -ErrorAction SilentlyContinue
  $afterText=npx --yes vercel@68.9.0 api "/v9/projects/$projectId" --scope viet-zero --raw
  if($LASTEXITCODE){throw 'Cannot verify test bypass cleanup'}
  $after=$afterText | ConvertFrom-Json
  $owned=@($after.protectionBypass.PSObject.Properties | Where-Object {$_.Name -notin $existingKeys -and $_.Value.scope -eq 'automation-bypass'})
  if($owned.Count -eq 1){
   $createdAt=$owned[0].Value.createdAt
   $body=@{revoke=@{secret=$owned[0].Name;regenerate=$false}} | ConvertTo-Json -Compress
   $body | npx --yes vercel@68.9.0 api "/v1/projects/$projectId/protection-bypass" --method PATCH --input - --scope viet-zero --silent
   if($LASTEXITCODE){throw 'Temporary test bypass revocation failed'}
   @{projectId=$projectId;createdAt=$createdAt;revoked=$true;cleanupInSameExecution=$true} | ConvertTo-Json | Set-Content -Encoding utf8 docs/evidence/supabase-live/online-bypass-cleanup.json
  } elseif($owned.Count -gt 1){throw 'Ambiguous new bypasses; unrelated credentials preserved'}
 }
 foreach($log in $selectedLogs){if(Test-Path -LiteralPath $log){Get-Content -LiteralPath $log -Tail 24}}
} finally {Pop-Location}
exit $testExit
