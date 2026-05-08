import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://xiumuvnusvccqlbmwveg.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhpdW11dm51c3ZjY3FsYm13dmVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1NDE3ODAsImV4cCI6MjA5MzExNzc4MH0.Wj9tA9TY0TRjG7_Va7q6VjfeKtsUZ_mNNd5mFeytWFM";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
