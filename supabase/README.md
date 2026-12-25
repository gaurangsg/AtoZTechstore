# Supabase setup

Supabase creates and manages the PostgreSQL database when the project is provisioned; do not run `CREATE DATABASE` for a hosted project. The commerce schema and customer-profile trigger are defined in the migrations in this directory.

## Apply the schema

In the Supabase Dashboard, open **SQL Editor** for the project configured by `backend/.env` and run these files in order:

1. `migrations/20261213000000_initial_commerce_schema.sql`
2. `migrations/20261213001000_rls_triggers_and_storage.sql`
3. `migrations/20261224000000_whatsapp_orders_and_admin_updates.sql`
4. `migrations/20261224001000_regrant_whatsapp_order_execution.sql`

The second migration installs row-level security, storage policies, commerce triggers, and the `auth.users` trigger that creates a `public.profiles` row for each new account. The third migration creates the transactional order RPC and admin order update RPC. The fourth explicitly grants the server-only checkout RPC to Supabase's `service_role`. Supabase Auth and Storage must be enabled for the project.

To confirm the schema exists in SQL Editor, run:

```sql
SELECT to_regclass('public.products') AS products_table,
       to_regclass('public.profiles') AS profiles_table;
```

Both results should be non-null. The backend catalogue endpoint should then respond to `GET /api/products` without a `DATABASE_NOT_READY` error.

## Registration configuration

Keep `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env` only. Never expose the service-role key through a `VITE_` variable or browser code. Configure the Supabase Auth site URL and allowed redirect URLs for the frontend before testing email confirmation. The frontend submits sign-up, sign-in, and session refresh requests to the backend at `/api/auth/register`, `/api/auth/login`, and `/api/auth/refresh`.
