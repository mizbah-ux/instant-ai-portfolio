import { supabase, USING_MOCK_SUPABASE } from '../supabase.js';
import { store } from '../state.js';

export class AuthView {
  constructor() {
    this.isSignUp = false;
    this.loading = false;
    this.errorMessage = '';
  }

  async render() {
    const mockBadge = USING_MOCK_SUPABASE 
      ? `<div class="absolute top-4 right-4 bg-[#b99457]/10 text-[#e7d6b4] border border-[#b99457]/25 px-3 py-1 rounded-full text-xs font-medium">
          Offline Dev Mode Active
         </div>`
      : '';

    return `
      <main class="relative min-h-screen flex items-center justify-center p-6 bg-[#050504] overflow-hidden">
        ${mockBadge}

        <div class="absolute inset-x-0 top-0 h-[45vh] bg-[radial-gradient(circle_at_50%_0%,rgba(185,148,87,0.18),transparent_55%)] pointer-events-none"></div>
        <div class="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[length:46px_46px] opacity-20 pointer-events-none"></div>

        <div class="w-full max-w-md border border-[#d7c29a]/15 bg-[#11100d]/90 p-8 rounded-lg shadow-[0_24px_80px_rgba(0,0,0,0.45)] relative z-10 backdrop-blur-xl">
          <div class="text-center mb-8">
            <p class="text-[10px] tracking-[0.32em] text-[#b99457] font-semibold uppercase mb-3">Instant Studio</p>
            <h1 class="text-3xl font-semibold tracking-tight text-[#f7f0df] font-sans">
              PORTFOLIO BUILDER
            </h1>
            <p class="text-[#a79d8d] text-sm mt-4 leading-relaxed">
              Build a polished, export-ready portfolio with guided structure, live preview, and clean navigation.
            </p>
          </div>

          <div id="auth-error-container" class="hidden mb-5 p-3.5 bg-red-950/20 border border-red-500/20 rounded-lg text-red-300 text-xs flex items-start space-x-2">
            <span class="mt-0.5">!</span>
            <span id="auth-error-text" class="leading-relaxed"></span>
          </div>

          <form id="auth-form" class="space-y-4">
            <div>
              <label for="email" class="block text-[10px] font-bold uppercase tracking-wider text-[#a79d8d] mb-1.5">Email Address</label>
              <input type="email" id="email" required 
                class="w-full px-3.5 py-3 rounded-md border border-[#d7c29a]/15 bg-white/[0.03] text-sm text-[#f7f0df] placeholder:text-[#6f6658] focus:outline-none focus:border-[#d7c29a]/60 focus:ring-2 focus:ring-[#b99457]/15 transition-all duration-200" 
                placeholder="name@domain.com">
            </div>

            <div>
              <label for="password" class="block text-[10px] font-bold uppercase tracking-wider text-[#a79d8d] mb-1.5">Password</label>
              <input type="password" id="password" required 
                class="w-full px-3.5 py-3 rounded-md border border-[#d7c29a]/15 bg-white/[0.03] text-sm text-[#f7f0df] placeholder:text-[#6f6658] focus:outline-none focus:border-[#d7c29a]/60 focus:ring-2 focus:ring-[#b99457]/15 transition-all duration-200" 
                placeholder="Password">
            </div>

            <button type="submit" id="auth-submit-btn" 
              class="w-full py-3 rounded-md bg-[#f3e5c4] hover:bg-white text-[#14110d] font-bold text-xs tracking-wider uppercase transition-colors duration-200 flex justify-center items-center active:scale-[0.99]">
              <span id="btn-text">Sign In</span>
              <div id="btn-spinner" class="hidden w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin ml-2"></div>
            </button>
          </form>

          <button id="demo-login-btn" type="button" class="w-full mt-3 py-3 rounded-md border border-[#d7c29a]/20 text-[#e7d6b4] hover:bg-[#d7c29a]/10 text-xs tracking-wider uppercase transition-colors">
            Continue with Demo
          </button>

          <div class="mt-6 pt-5 border-t border-[#d7c29a]/10 text-center text-xs text-[#8f8678]">
            <span id="auth-toggle-prompt">Don't have an account?</span>
            <button id="auth-toggle-btn" class="text-[#e7d6b4] hover:text-white font-semibold ml-1 focus:outline-none hover:underline">
              Create one
            </button>
          </div>
        </div>
      </main>
    `;
  }

  init() {
    const form = document.getElementById('auth-form');
    const submitBtn = document.getElementById('auth-submit-btn');
    const btnText = document.getElementById('btn-text');
    const btnSpinner = document.getElementById('btn-spinner');
    const toggleBtn = document.getElementById('auth-toggle-btn');
    const togglePrompt = document.getElementById('auth-toggle-prompt');
    const errorContainer = document.getElementById('auth-error-container');
    const errorText = document.getElementById('auth-error-text');
    const demoLoginBtn = document.getElementById('demo-login-btn');

    const updateFormState = () => {
      if (this.isSignUp) {
        btnText.textContent = 'Create Account';
        togglePrompt.textContent = 'Already have an account?';
        toggleBtn.textContent = 'Sign In';
      } else {
        btnText.textContent = 'Sign In';
        togglePrompt.textContent = "Don't have an account?";
        toggleBtn.textContent = 'Create one';
      }
    };

    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.isSignUp = !this.isSignUp;
      this.errorMessage = '';
      errorContainer.classList.add('hidden');
      updateFormState();
    });

    demoLoginBtn.addEventListener('click', () => {
      const demoUser = { id: 'demo-user', email: 'demo@portfolio.local' };
      const demoSession = { access_token: 'demo-local-session', user: demoUser };

      try {
        localStorage.setItem('mock_session', JSON.stringify(demoUser));
      } catch (err) {
        console.warn('Unable to persist demo session:', err);
      }

      store.set('user', demoUser);
      store.set('session', demoSession);
      window.location.hash = '#/dashboard';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (this.loading) return;

      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      this.loading = true;
      btnSpinner.classList.remove('hidden');
      submitBtn.disabled = true;
      errorContainer.classList.add('hidden');

      let response;
      if (this.isSignUp) {
        response = await supabase.auth.signUp({ email, password });
      } else {
        response = await supabase.auth.signInWithPassword({ email, password });
      }

      this.loading = false;
      btnSpinner.classList.add('hidden');
      submitBtn.disabled = false;

      if (response.error) {
        this.errorMessage = response.error.message;
        errorText.textContent = this.errorMessage;
        errorContainer.classList.remove('hidden');
      } else {
        // Success! Set the user in the global store
        const sessionUser = response.data?.user || response.data?.session?.user;
        store.set('user', sessionUser);
        store.set('session', response.data?.session);
        
        // Redirect to dashboard
        window.location.hash = '#/dashboard';
      }
    });
  }

  destroy() {
    // Cleanup event listeners if any reference is held globally
  }
}
