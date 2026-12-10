-- Read-only catalog evidence. No player rows, tokens, emails or SMTP settings.
select jsonb_build_object(
  'database', current_database(),
  'migration_history_exists', to_regclass('supabase_migrations.schema_migrations') is not null,
  'tables', coalesce((select jsonb_agg(jsonb_build_object(
    'name',c.relname,'rls',c.relrowsecurity,'force_rls',c.relforcerowsecurity,
    'anon_select',has_table_privilege('anon',c.oid,'SELECT'),
    'authenticated_insert',has_table_privilege('authenticated',c.oid,'INSERT'),
    'authenticated_update',has_table_privilege('authenticated',c.oid,'UPDATE')
  ) order by c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind='r' and c.relname like 'loc\_%' escape '\'),'[]'::jsonb),
  'functions', coalesce((select jsonb_agg(jsonb_build_object(
    'name',p.proname,'args',pg_get_function_identity_arguments(p.oid),
    'security_definer',p.prosecdef,'settings',p.proconfig,
    'anon_execute',has_function_privilege('anon',p.oid,'EXECUTE'),
    'authenticated_execute',has_function_privilege('authenticated',p.oid,'EXECUTE'),
    'definition_md5',md5(pg_get_functiondef(p.oid))
  ) order by p.proname) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname like 'loc\_%' escape '\'),'[]'::jsonb),
  'policies', coalesce((select jsonb_agg(jsonb_build_object(
    'table',tablename,'name',policyname,'roles',roles,'command',cmd,'using',qual,'check',with_check
  ) order by tablename,policyname) from pg_policies
    where schemaname='public' and tablename like 'loc\_%' escape '\'),'[]'::jsonb),
  'triggers', coalesce((select jsonb_agg(jsonb_build_object(
    'schema',n.nspname,'table',c.relname,'name',t.tgname,'enabled',t.tgenabled
  ) order by t.tgname) from pg_trigger t join pg_class c on c.oid=t.tgrelid
    join pg_namespace n on n.oid=c.relnamespace
    where not t.tgisinternal and t.tgname like 'loc\_%' escape '\'),'[]'::jsonb)
) as loc_catalog_audit;
