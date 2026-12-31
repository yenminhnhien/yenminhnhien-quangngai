/*
# Enable RLS on the new admin and category tables

1. Security fixes
- Enables Row Level Security on `categories`, `post_categories`, `admin_profiles`, `admin_setup_codes`. The previous migration created these tables with policies but did not switch RLS on, which would have allowed anyone to write categories or self-assign admin rights through the API.
- Tightens `admin_profiles` privileges: authenticated users may only SELECT their own row (enforced by RLS); all write access is removed from every client role. Admin rows are only ever created by the `claim_admin` security-definer function.
- `admin_setup_codes` stays fully locked: RLS enabled and zero grants, so codes are unreadable through the API.
2. No data changes — schema and existing rows are untouched.
*/

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_setup_codes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON admin_profiles FROM anon, authenticated;
GRANT SELECT (id, email, role, created_at, updated_at) ON admin_profiles TO authenticated;

DROP POLICY IF EXISTS "Users can view own admin profile" ON admin_profiles;
CREATE POLICY "Users can view own admin profile" ON admin_profiles
FOR SELECT TO authenticated USING (id = auth.uid());
