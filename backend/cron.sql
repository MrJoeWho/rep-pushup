-- Run AFTER deploying the Edge Function and creating both Vault secrets (see SETUP-NL.md).
create extension if not exists pg_cron;
create extension if not exists pg_net;
-- Remove an earlier schedule with the same name if you are reinstalling.
select cron.unschedule(jobid) from cron.job where jobname='rep-reminders-every-minute';
select cron.schedule('rep-reminders-every-minute','* * * * *', $$
 select net.http_post(
  url := (select decrypted_secret from vault.decrypted_secrets where name='rep_project_url') || '/functions/v1/rep-reminders',
  headers := jsonb_build_object('Content-Type','application/json','x-rep-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='rep_cron_secret')),
  body := '{}'::jsonb, timeout_milliseconds := 120000
 );
$$);
