import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

// Project URL and publishable (anon) key are safe to ship in the app.
// Never put the service_role key here.
const SUPABASE_URL = "https://twwkvdndctphxoffoplw.supabase.co";
const SUPABASE_KEY = "sb_publishable_xVYNYfjSRcoaN-7tx3lmGA__rvYkel5";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
