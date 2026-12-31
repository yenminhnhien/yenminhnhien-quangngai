import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://tnumjsedmmazwloriibg.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRudW1qc2VkbW1hendsb3JpaWJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2NDgxODAsImV4cCI6MjExNDIyNDE4MH0.jMW795wM1uHgClT-gSNhymPwnomQevMxwmUUWUGxF58';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
