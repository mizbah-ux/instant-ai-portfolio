import { createClient } from '@supabase/supabase-js';

// Load keys from environment or placeholders
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://mock-project-id.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'mock-anon-key';

let isMockMode = false;
let supabaseInstance = null;

// Determine if we should run in Mock Mode (either default keys or explicitly missing)
if (SUPABASE_URL.includes('mock-project-id') || !SUPABASE_ANON_KEY || SUPABASE_ANON_KEY === 'mock-anon-key') {
  isMockMode = true;
  console.warn('Supabase URL/Key is missing or using placeholders. Running in local Mock Mode.');
} else {
  try {
    supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch (err) {
    console.error('Failed to initialize Supabase client. Defaulting to Mock Mode.', err);
    isMockMode = true;
  }
}

/**
 * Mock Auth & DB fallback using LocalStorage
 */
class LocalMockClient {
  constructor() {
    this.auth = {
      signUp: async ({ email, password }) => {
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulate latency
        const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
        if (users.find(u => u.email === email)) {
          return { data: null, error: { message: 'User already exists' } };
        }
        const newUser = { id: 'mock-user-' + Math.random().toString(36).substr(2, 9), email };
        users.push({ ...newUser, password });
        localStorage.setItem('mock_users', JSON.stringify(users));
        
        // Log in automatically
        localStorage.setItem('mock_session', JSON.stringify(newUser));
        return { data: { user: newUser, session: { access_token: 'mock-jwt-token' } }, error: null };
      },

      signInWithPassword: async ({ email, password }) => {
        await new Promise(resolve => setTimeout(resolve, 800));
        const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        if (!user) {
          return { data: null, error: { message: 'Invalid login credentials' } };
        }
        const sessionUser = { id: user.id, email: user.email };
        localStorage.setItem('mock_session', JSON.stringify(sessionUser));
        return { data: { user: sessionUser, session: { access_token: 'mock-jwt-token' } }, error: null };
      },

      signOut: async () => {
        localStorage.removeItem('mock_session');
        return { error: null };
      },

      getSession: async () => {
        const session = localStorage.getItem('mock_session');
        if (session) {
          return { data: { session: { user: JSON.parse(session) } }, error: null };
        }
        return { data: { session: null }, error: null };
      },

      onAuthStateChange: (callback) => {
        // Simple listener mapping for auth changes
        const checkAuth = () => {
          const session = localStorage.getItem('mock_session');
          const user = session ? JSON.parse(session) : null;
          callback(user ? 'SIGNED_IN' : 'SIGNED_OUT', user ? { user } : null);
        };
        
        // Polling loop or custom trigger (e.g. storage events) to emulate triggers
        window.addEventListener('storage', checkAuth);
        
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                window.removeEventListener('storage', checkAuth);
              }
            }
          }
        };
      }
    };
  }
}

export const supabase = isMockMode ? new LocalMockClient() : supabaseInstance;
export const USING_MOCK_SUPABASE = isMockMode;
