import { store } from './state.js';
import { supabase } from './supabase.js';
import HashRouter from './router.js';
import { AuthView } from './views/auth.js';
import { DashboardView } from './views/dashboard.js';
import { BuilderView } from './views/builder.js';

// Route mappings mapping hash URL path to View Class
const routes = {
  '#/auth': { view: AuthView },
  '#/dashboard': { view: DashboardView },
  '#/builder': { view: BuilderView }
};

// Initialize App
async function initApp() {
  // 1. Fetch initial user session (checks localStorage for mock or actual JWT session)
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (session && !error) {
      store.set('user', session.user);
      store.set('session', session);
    }
  } catch (err) {
    console.error('Session retrieval error:', err);
  }

  // 2. Set up live Auth change triggers to sync routing automatically
  supabase.auth.onAuthStateChange((event, session) => {
    const currentUser = session?.user || null;
    const currentSession = session || null;

    // Only update and trigger if different
    if (JSON.stringify(store.state.user) !== JSON.stringify(currentUser)) {
      store.set('user', currentUser);
      store.set('session', currentSession);
      
      // Dynamic Redirects based on Auth Change
      if (currentUser) {
        if (window.location.hash === '#/auth') {
          window.location.hash = '#/dashboard';
        }
      } else {
        window.location.hash = '#/auth';
      }
    }
  });

  // 3. Mount and start Router
  const router = new HashRouter(routes);
  router.init();
}

// Boot application when content is fully loaded
document.addEventListener('DOMContentLoaded', initApp);
