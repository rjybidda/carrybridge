import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export function AccountLink({ onNavigate }: { onNavigate?: () => void }) {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setSignedIn(Boolean(session)),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  return signedIn ? (
    <button
      type="button"
      className="text-sm font-medium"
      onClick={() => {
        onNavigate?.();
        void supabase.auth.signOut();
      }}
    >
      Sign out
    </button>
  ) : (
    <div className="flex items-center gap-4 text-sm font-medium">
      <Link to="/login" {...(onNavigate && { onClick: onNavigate })}>
        Sign in
      </Link>
      <Link to="/signup" {...(onNavigate && { onClick: onNavigate })}>
        Sign up
      </Link>
    </div>
  );
}
