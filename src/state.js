/**
 * Global Application State (Reactive Vanilla Store)
 */
class StateStore {
  constructor() {
    this.state = {
      user: null,
      session: null,
      activeRoute: '#/auth',
      selectedProfession: null,
      builderData: {
        personal: {
          fullName: '',
          title: '',
          email: '',
          github: '',
          linkedin: '',
          avatarUrl: ''
        },
        bio: {
          shortIntro: '',
          aboutMe: '',
        },
        projects: [],
        experience: [],
        skills: []
      },
      refinedData: null, // Structured payload optimized by AI
      currentStep: 1,
      selectedTemplate: 'interactive-kinetic' // Default template
    };

    // Dictionary of listener arrays keyed by state property paths
    this.listeners = {};
  }

  // Retrieve current state
  get() {
    return this.state;
  }

  // Update a top-level state key and notify subscribers
  set(key, val) {
    const prevVal = this.state[key];
    this.state[key] = val;
    this._notify(key, val, prevVal);
  }

  // Update builder fields deeply and notify
  updateBuilderData(section, data) {
    const prevVal = { ...this.state.builderData };
    this.state.builderData[section] = {
      ...this.state.builderData[section],
      ...data
    };
    this._notify('builderData', this.state.builderData, prevVal);
  }

  // Subscribe to changes in a state property
  subscribe(key, callback) {
    if (!this.listeners[key]) {
      this.listeners[key] = [];
    }
    this.listeners[key].push(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners[key] = this.listeners[key].filter(cb => cb !== callback);
    };
  }

  // Internal notify triggers matching listeners
  _notify(key, newVal, oldVal) {
    if (this.listeners[key]) {
      this.listeners[key].forEach(callback => {
        try {
          callback(newVal, oldVal);
        } catch (e) {
          console.error(`Error in state listener for ${key}:`, e);
        }
      });
    }
  }
}

export const store = new StateStore();
