import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "../services/supabase";
import { api } from "../services/api";
const AuthContext = createContext<any>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  async function refresh() {
    try {
      const session = supabase
        ? (await supabase.auth.getSession()).data.session
        : null;
      if (!session) {
        setUser(null);
        return;
      }
      setUser(await api("/me"));
      setError("");
    } catch (e) {
      setUser(null);
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void refresh();
    const listener = supabase?.auth.onAuthStateChange(() => {
      setTimeout(() => void refresh(), 0);
    });
    return () => listener?.data.subscription.unsubscribe();
  }, []);
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        refresh,
        logout: async () => {
          await supabase?.auth.signOut();
          setUser(null);
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
