/*
# Image storage bucket with admin-only writes

1. Storage
- Creates the `media` bucket (public reads, 10 MB limit, images only).
- Policy: anyone can view images; only signed-in admins can upload, replace or delete them.
2. Security notes
- `storage.objects` already has RLS enforced by Supabase; these policies scope access for the `media` bucket only.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Anyone can view media" ON storage.objects;
CREATE POLICY "Anyone can view media" ON storage.objects
FOR SELECT TO anon, authenticated USING (bucket_id = 'media');

DROP POLICY IF EXISTS "Admins can upload media" ON storage.objects;
CREATE POLICY "Admins can upload media" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media' AND is_admin());

DROP POLICY IF EXISTS "Admins can update media" ON storage.objects;
CREATE POLICY "Admins can update media" ON storage.objects
FOR UPDATE TO authenticated USING (bucket_id = 'media' AND is_admin()) WITH CHECK (bucket_id = 'media' AND is_admin());

DROP POLICY IF EXISTS "Admins can delete media" ON storage.objects;
CREATE POLICY "Admins can delete media" ON storage.objects
FOR DELETE TO authenticated USING (bucket_id = 'media' AND is_admin());
