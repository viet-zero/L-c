-- Read-only schema/grant inventory. Run against the staging target after migration.
select c.relname,c.relrowsecurity from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relname like 'loc_%' order by c.relname;
select p.proname,p.prosecdef,p.proconfig from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'loc_%' order by p.proname;
select schemaname,tablename,policyname,roles,cmd from pg_catalog.pg_policies where schemaname='public' and tablename like 'loc_%' order by tablename,policyname;
select event_object_table,trigger_name,action_timing,event_manipulation from information_schema.triggers where trigger_schema in ('public','auth') order by event_object_table,trigger_name;
select has_function_privilege('authenticated','public.loc_claim_activity_reward(text,uuid)','execute') as client_must_be_false;
select has_table_privilege('authenticated','public.loc_wallets','update') as direct_wallet_write_must_be_false;
