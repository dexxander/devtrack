import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

function getClient() {
  if (!supabase)
    throw new Error(
      "Supabase is not configured. Add the required VITE_SUPABASE_* values and restart the app.",
    );
  return supabase;
}

export const authService = {
  subscribe(
    listener: (event: AuthChangeEvent, session: Session | null) => void,
  ) {
    const { data } = getClient().auth.onAuthStateChange(listener);
    return () => data.subscription.unsubscribe();
  },

  async signIn(email: string, password: string) {
    const { error } = await getClient().auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  },

  async signUp(email: string, password: string) {
    const { data, error } = await getClient().auth.signUp({ email, password });
    if (error) throw error;
    return { needsEmailConfirmation: !data.session };
  },

  async signOut() {
    const { error } = await getClient().auth.signOut();
    if (error) throw error;
  },
};
