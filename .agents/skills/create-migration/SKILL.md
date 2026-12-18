---
name: create-migration
description: Run whenever a Supabase schema change is required.
  Use when adding a table, changing columns, or adding RLS
  policies to local Supabase.
---

1. `npx supabase migration new <descriptive_name>`
2. Edit ONLY the generated SQL file.
3. If creating a table:
   - enable RLS immediately
   - add owner-scoped policies (auth.uid() = owner_id)
   - note: any unique index for products must NOT filter archived rows
4. Apply locally: `npx supabase db reset`
5. Regenerate types: `npx supabase gen types typescript --local > src/types/database.ts`
6. Report the migration filename and any type changes.
