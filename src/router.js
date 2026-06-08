import { store } from './state.js';

class HashRouter {
  constructor(routes, containerId = 'app') {
    this.routes = routes;
    this.container = document.getElementById(containerId);
    this.currentView = null;

    // Listen to hash change events
    window.addEventListener('hashchange', () => this.handleRouting());
    
    // Subscribe to state activeRoute updates to keep program routes in sync
    store.subscribe('activeRoute', (newRoute) => {
      if (window.location.hash !== newRoute) {
        window.location.hash = newRoute;
      }
    });
  }

  init() {
    // If no hash is set, default to #/auth
    if (!window.location.hash) {
      window.location.hash = '#/auth';
    } else {
      this.handleRouting();
    }
  }

  async handleRouting() {
    const hash = window.location.hash || '#/auth';
    store.state.activeRoute = hash;

    const user = store.state.user;
    const route = this.routes[hash];

    if (!route) {
      window.location.hash = user ? '#/dashboard' : '#/auth';
      return;
    }

    // Auth Route Guard
    if (hash !== '#/auth' && !user) {
      // Redirect to login if not authenticated
      window.location.hash = '#/auth';
      return;
    }

    if (hash === '#/auth' && user) {
      // If already logged in, redirect to dashboard
      window.location.hash = '#/dashboard';
      return;
    }

    // Safety check: Cleanup current view to prevent memory leaks (Crucial for ThreeJS canvas)
    if (this.currentView && typeof this.currentView.destroy === 'function') {
      try {
        this.currentView.destroy();
      } catch (err) {
        console.error('Error destroying view:', err);
      }
    }

    // Instantiation/Mounting of new View
    this.container.innerHTML = ''; // Clear container
    
    try {
      this.currentView = new route.view();
      const viewHtml = await this.currentView.render();
      
      // Inject rendering
      if (typeof viewHtml === 'string') {
        this.container.innerHTML = viewHtml;
      } else if (viewHtml instanceof HTMLElement) {
        this.container.appendChild(viewHtml);
      }

      // Initialize any scripts/event handlers needed for that view
      if (typeof this.currentView.init === 'function') {
        this.currentView.init();
      }
    } catch (e) {
      console.error('Routing load error:', e);
      this.container.innerHTML = `
        <div class="flex flex-col items-center justify-center min-h-[500px]">
          <h2 class="text-2xl font-bold text-red-500 mb-2">Navigation Error</h2>
          <p class="text-gray-400">Failed to render the view.</p>
          <a href="#/auth" class="mt-4 px-4 py-2 bg-purple-600 rounded text-white hover:bg-purple-700">Go to Auth</a>
        </div>
      `;
    }
  }
}

export default HashRouter;
