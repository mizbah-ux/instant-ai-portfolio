import { store } from '../state.js';
import { refinePortfolioData } from '../utils/ai.js';
import { templateWarehouse } from '../utils/templates.js';
import { exportPortfolioZip } from '../utils/exporter.js';

const FORM_CONFIG = {
  'software-engineer': {
    socialLabel: 'GitHub Profile Link',
    socialPlaceholder: 'github.com/username',
    skillsLabel: 'Add Technical Skills (Comma Separated)',
    skillsPlaceholder: 'JavaScript, Node.js, WebGL, PostgreSQL, CSS',
    timelineLabel: '// WORK TIMELINE',
    projectTitleLabel: 'Project Name',
    projectTitlePlaceholder: 'GuardianPipeline: Automated DevSecOps Orchestrator',
    projectTechLabel: 'Tech Stack / Frameworks',
    projectTechPlaceholder: 'AWS, Kubernetes, Terraform, GitHub Actions, Trivy',
    projectLinkLabel: 'Link',
    projectLinkPlaceholder: 'https://github.com/your-username/guardian-pipeline',
    projectDescLabel: 'Summary Description',
    projectDescPlaceholder: 'infrastructure-as-code (IaC) scanning with Terraform compliance checks...',
    defaultIntro: 'Brief 1-sentence hook to capture immediate attention.',
    defaultAboutMe: 'Elaborate on your career, principles, and engineering methodologies...'
  },
  'uiux-designer': {
    socialLabel: 'Dribbble / Behance Profile Link',
    socialPlaceholder: 'behance.net/username',
    skillsLabel: 'Add Design Skills & Tools (Comma Separated)',
    skillsPlaceholder: 'Figma, User Research, Wireframing, Design Systems, Typography',
    timelineLabel: '// DESIGN CHRONOLOGY',
    projectTitleLabel: 'Design Case Study Title',
    projectTitlePlaceholder: 'E-Commerce Checkout Redesign',
    projectTechLabel: 'Design Tools & Methodologies',
    projectTechPlaceholder: 'Figma, User Testing, Wireframing, Design Systems',
    projectLinkLabel: 'Prototype / Case Study Link',
    projectLinkPlaceholder: 'https://figma.com/file/...',
    projectDescLabel: 'Design Process & Impact',
    projectDescPlaceholder: 'Streamlined the user checkout flow to reduce drop-offs by 15% through rapid prototyping and user testing...',
    defaultIntro: 'A short hook summarizing your design philosophy.',
    defaultAboutMe: 'Discuss your user-centered design approach, principles, and process...'
  },
  'product-manager': {
    socialLabel: 'Personal Blog / Website',
    socialPlaceholder: 'yourblog.com',
    skillsLabel: 'Add PM Skills & Tools (Comma Separated)',
    skillsPlaceholder: 'Agile, Roadmapping, SQL, A/B Testing, Jira, Mixpanel',
    timelineLabel: '// PRODUCT LAUNCH TIMELINE',
    projectTitleLabel: 'Product Launch / Initiative',
    projectTitlePlaceholder: 'SaaS Analytics Dashboard Launch',
    projectTechLabel: 'Product Metrics / Stack',
    projectTechPlaceholder: 'Mixpanel, SQL, Jira, Amplitude',
    projectLinkLabel: 'Launch Case Study / Slide Deck Link',
    projectLinkPlaceholder: 'https://slideshare.net/...',
    projectDescLabel: 'Key Outcomes & Strategy',
    projectDescPlaceholder: 'Defined product strategy, managed product roadmap, and coordinated cross-functional execution leading to a 30% increase in weekly active users...',
    defaultIntro: 'A brief hook explaining the impact you deliver as a product leader.',
    defaultAboutMe: 'Elaborate on how you bridge user needs, business goals, and engineering velocity...'
  },
  'data-scientist': {
    socialLabel: 'Kaggle / GitHub Profile Link',
    socialPlaceholder: 'kaggle.com/username',
    skillsLabel: 'Add Analytical Skills & Tools (Comma Separated)',
    skillsPlaceholder: 'Python, R, PyTorch, SQL, Pandas, Tableau, Machine Learning',
    timelineLabel: '// ANALYTICAL TIMELINE',
    projectTitleLabel: 'Model / Analysis Name',
    projectTitlePlaceholder: 'Predictive Customer Churn Classifier',
    projectTechLabel: 'ML Frameworks / Libraries',
    projectTechPlaceholder: 'Python, Scikit-Learn, XGBoost, SQL, Docker',
    projectLinkLabel: 'Kaggle Notebook / GitHub Repo Link',
    projectLinkPlaceholder: 'https://github.com/username/churn-predictor',
    projectDescLabel: 'ML Models & Research Summary',
    projectDescPlaceholder: 'Built an end-to-end classification pipeline predicting churn with 89% accuracy, directly contributing to targeted retention campaigns...',
    defaultIntro: 'A 1-sentence hook stating your specialization in data and machine learning.',
    defaultAboutMe: 'Elaborate on your approach to extraction, modeling, statistical validation, and deployment...'
  },
  'growth-marketer': {
    socialLabel: 'LinkedIn / Marketing Site Link',
    socialPlaceholder: 'linkedin.com/in/username',
    skillsLabel: 'Add Marketing Skills & Tools (Comma Separated)',
    skillsPlaceholder: 'SEO, Google Ads, Meta Ads, GA4, HubSpot, A/B Testing, PPC',
    timelineLabel: '// CAMPAIGN CHRONOLOGY',
    projectTitleLabel: 'Campaign / Growth Initiative',
    projectTitlePlaceholder: 'Q1 User Acquisition Campaign',
    projectTechLabel: 'Channels & Analytics Tools Used',
    projectTechPlaceholder: 'Google Ads, Meta Ads, GA4, HubSpot, Semrush',
    projectLinkLabel: 'Campaign Case Study / Report Link',
    projectLinkPlaceholder: 'https://marketingreports.com/...',
    projectDescLabel: 'Campaign Performance & ROI',
    projectDescPlaceholder: 'Executed multi-channel acquisition campaign reducing CAC by 18% and generating over 5,000 new trial signups in 60 days...',
    defaultIntro: 'A brief 1-sentence hook describing how you drive growth and scale conversion metrics.',
    defaultAboutMe: 'Detail your data-driven marketing frameworks, experiments, and customer acquisition strategies...'
  },
  'content-writer': {
    socialLabel: 'Medium / Substack Profile Link',
    socialPlaceholder: 'medium.com/@username',
    skillsLabel: 'Add Writing Niches & Skills (Comma Separated)',
    skillsPlaceholder: 'Technical Writing, SEO Writing, Copywriting, Editing, Ghostwriting',
    timelineLabel: '// EDITORIAL CHRONOLOGY',
    projectTitleLabel: 'Article / Publication Title',
    projectTitlePlaceholder: 'Deep Dive into Decentralized Web Architecture',
    projectTechLabel: 'Topics / Target Keywords',
    projectTechPlaceholder: 'Web3, Cryptography, Blockchain, SEO, Technology Editorial',
    projectLinkLabel: 'Live Article / Portfolio Link',
    projectLinkPlaceholder: 'https://medium.com/article-slug',
    projectDescLabel: 'Brief Summary / Word Count',
    projectDescPlaceholder: 'A 3,000-word comprehensive technical guide outlining decentralized protocols and state channels, optimized for search...',
    defaultIntro: 'A short hook about your storytelling style or technical writing domain.',
    defaultAboutMe: 'Describe your writing philosophy, research process, content strategy, and target publications...'
  }
};

const TOTAL_STEPS = 5;

const SAMPLE_PROFILES = {
  'software-engineer': {
    personal: {
      fullName: 'Maya Chen',
      title: 'Senior Full-Stack Engineer',
      email: 'maya.chen@example.com',
      github: 'github.com/mayachen',
      linkedin: 'linkedin.com/in/mayachen',
      avatarUrl: 'https://api.dicebear.com/7.x/personas/svg?seed=Maya%20Chen'
    },
    bio: {
      shortIntro: 'I design resilient product systems that feel fast, calm, and dependable at scale.',
      aboutMe: 'I work across product engineering, platform architecture, and interface craft. My strongest work happens where performance, accessibility, and clear developer experience need to meet without ceremony.'
    },
    skills: ['JavaScript', 'TypeScript', 'Node.js', 'React', 'PostgreSQL', 'WebGL'],
    experience: [
      {
        company: 'Northstar Cloud',
        role: 'Senior Full-Stack Engineer',
        duration: '2023 - Present',
        description: 'Led the rebuild of a customer analytics console, improving load speed and reducing support escalations through clearer data flows.'
      },
      {
        company: 'Arc Labs',
        role: 'Frontend Engineer',
        duration: '2020 - 2023',
        description: 'Built reusable interface systems, API integrations, and release workflows for multi-tenant SaaS products.'
      }
    ],
    projects: [
      {
        title: 'SignalBoard',
        techStack: 'TypeScript, Node.js, PostgreSQL, Tailwind',
        link: 'github.com/mayachen/signalboard',
        description: 'A real-time product metrics dashboard with role-aware views, streaming updates, and exportable reports.'
      },
      {
        title: 'Atlas UI Kit',
        techStack: 'React, Storybook, CSS Variables',
        link: 'github.com/mayachen/atlas-ui',
        description: 'A production component library with accessible primitives, design tokens, and usage analytics.'
      }
    ]
  },
  'uiux-designer': {
    personal: {
      fullName: 'Ari Kapoor',
      title: 'Product Designer',
      email: 'ari.kapoor@example.com',
      github: 'behance.net/arikapoor',
      linkedin: 'linkedin.com/in/arikapoor',
      avatarUrl: 'https://api.dicebear.com/7.x/personas/svg?seed=Ari%20Kapoor'
    },
    bio: {
      shortIntro: 'I shape interfaces that make complex tools feel elegant, legible, and human.',
      aboutMe: 'My practice blends systems thinking, research synthesis, and detailed visual craft. I focus on calm workflows, high-signal layouts, and design systems that teams can confidently ship.'
    },
    skills: ['Figma', 'Design Systems', 'User Research', 'Prototyping', 'Accessibility', 'Typography'],
    experience: [
      {
        company: 'Lumen Studio',
        role: 'Product Designer',
        duration: '2022 - Present',
        description: 'Designed analytics, onboarding, and account management workflows for enterprise product teams.'
      }
    ],
    projects: [
      {
        title: 'Treasury Console Redesign',
        techStack: 'Figma, Prototyping, User Testing',
        link: 'behance.net/arikapoor',
        description: 'Reframed a dense finance dashboard into a clearer review and approval experience for operators.'
      }
    ]
  },
  'product-manager': {
    personal: {
      fullName: 'Noah Rivera',
      title: 'Product Manager',
      email: 'noah.rivera@example.com',
      github: 'noahrivera.com',
      linkedin: 'linkedin.com/in/noahrivera',
      avatarUrl: 'https://api.dicebear.com/7.x/personas/svg?seed=Noah%20Rivera'
    },
    bio: {
      shortIntro: 'I turn uncertain product spaces into focused roadmaps, measurable launches, and durable customer value.',
      aboutMe: 'I partner closely with design, engineering, sales, and customers to define practical bets, instrument outcomes, and keep teams aligned around the work that matters.'
    },
    skills: ['Roadmapping', 'Customer Discovery', 'SQL', 'A/B Testing', 'Jira', 'Launch Strategy'],
    experience: [
      {
        company: 'BrightLayer',
        role: 'Product Manager',
        duration: '2021 - Present',
        description: 'Owned the roadmap for reporting and billing workflows used by mid-market operations teams.'
      }
    ],
    projects: [
      {
        title: 'Usage Insights Launch',
        techStack: 'Amplitude, SQL, Jira, Customer Interviews',
        link: 'noahrivera.com/case-study',
        description: 'Defined and launched a usage analytics feature that improved expansion conversations and account health visibility.'
      }
    ]
  },
  'data-scientist': {
    personal: {
      fullName: 'Leena Shah',
      title: 'Data Scientist',
      email: 'leena.shah@example.com',
      github: 'github.com/leenashah',
      linkedin: 'linkedin.com/in/leenashah',
      avatarUrl: 'https://api.dicebear.com/7.x/personas/svg?seed=Leena%20Shah'
    },
    bio: {
      shortIntro: 'I build interpretable models and data products that help teams make better decisions.',
      aboutMe: 'My work spans data cleaning, feature engineering, model validation, and executive-ready explanation. I care about repeatable analysis as much as prediction quality.'
    },
    skills: ['Python', 'SQL', 'Pandas', 'Scikit-Learn', 'Tableau', 'Model Validation'],
    experience: [
      {
        company: 'Quantive Health',
        role: 'Data Scientist',
        duration: '2022 - Present',
        description: 'Built forecasting and segmentation workflows for operations, retention, and growth teams.'
      }
    ],
    projects: [
      {
        title: 'Retention Risk Model',
        techStack: 'Python, XGBoost, SQL, Tableau',
        link: 'github.com/leenashah/retention-risk',
        description: 'Created a churn risk pipeline with explainable drivers and dashboard reporting for customer success leaders.'
      }
    ]
  },
  'growth-marketer': {
    personal: {
      fullName: 'Evan Brooks',
      title: 'Growth Marketing Lead',
      email: 'evan.brooks@example.com',
      github: 'evanbrooks.co',
      linkedin: 'linkedin.com/in/evanbrooks',
      avatarUrl: 'https://api.dicebear.com/7.x/personas/svg?seed=Evan%20Brooks'
    },
    bio: {
      shortIntro: 'I build efficient acquisition systems that turn creative tests into repeatable growth.',
      aboutMe: 'I combine channel strategy, conversion research, analytics, and lifecycle experimentation to improve how teams acquire, activate, and retain customers.'
    },
    skills: ['SEO', 'Google Ads', 'GA4', 'HubSpot', 'A/B Testing', 'Lifecycle Email'],
    experience: [
      {
        company: 'LaunchGrid',
        role: 'Growth Marketing Lead',
        duration: '2021 - Present',
        description: 'Managed acquisition, activation experiments, and reporting for B2B SaaS pipeline growth.'
      }
    ],
    projects: [
      {
        title: 'Activation Funnel Sprint',
        techStack: 'GA4, HubSpot, Webflow, Google Ads',
        link: 'evanbrooks.co/funnel-sprint',
        description: 'Improved trial-to-activation conversion by pairing landing page tests with lifecycle email experiments.'
      }
    ]
  },
  'content-writer': {
    personal: {
      fullName: 'Sara Mitchell',
      title: 'Technical Content Writer',
      email: 'sara.mitchell@example.com',
      github: 'medium.com/@saramitchell',
      linkedin: 'linkedin.com/in/saramitchell',
      avatarUrl: 'https://api.dicebear.com/7.x/personas/svg?seed=Sara%20Mitchell'
    },
    bio: {
      shortIntro: 'I translate complex technical ideas into sharp, useful narratives for builders and buyers.',
      aboutMe: 'My writing blends research discipline, editorial judgment, and conversion-aware structure. I specialize in clear technical explainers, launch content, and evergreen SEO assets.'
    },
    skills: ['Technical Writing', 'SEO', 'Editing', 'Interviewing', 'Content Strategy', 'Copywriting'],
    experience: [
      {
        company: 'Syntax House',
        role: 'Technical Content Writer',
        duration: '2020 - Present',
        description: 'Wrote developer guides, product launch narratives, and thought leadership for infrastructure teams.'
      }
    ],
    projects: [
      {
        title: 'API Security Guide',
        techStack: 'Security, APIs, SEO, Editorial Research',
        link: 'medium.com/@saramitchell',
        description: 'Produced a long-form guide for engineering leaders evaluating practical API security patterns.'
      }
    ]
  }
};

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cloneSampleProfile(profession) {
  const profile = SAMPLE_PROFILES[profession] || SAMPLE_PROFILES['software-engineer'];
  return {
    personal: { ...profile.personal },
    bio: { ...profile.bio },
    skills: profile.skills.map(name => ({ name, level: 88 })),
    experience: profile.experience.map(item => ({ ...item })),
    projects: profile.projects.map(item => ({ ...item }))
  };
}

export class BuilderView {
  constructor() {
    this.currentStep = 1;
    this.isRefining = false;
    this.activeTab = 'form'; // 'form' or 'preview' (mobile toggle)
    
    // Subscriptions cleanup hooks
    this.unsubscribes = [];
  }

  async render() {
    const profession = store.state.selectedProfession || 'software-engineer';
    const formattedProfession = profession.replace('-', ' ').toUpperCase();
    const cfg = FORM_CONFIG[profession] || FORM_CONFIG['software-engineer'];

    return `
      <div class="min-h-screen flex flex-col justify-between bg-[#050504] text-[#f7f0df] relative select-none">
        <!-- AI Loading Overlay (Decoupled & Monochrome) -->
        <div id="ai-overlay" class="hidden fixed inset-0 bg-[#050504]/98 backdrop-blur-md z-50 flex flex-col items-center justify-center space-y-6">
          <div class="relative w-16 h-16 flex items-center justify-center">
            <div class="absolute inset-0 border-[0.5px] border-[#d7c29a]/15 border-t-[#f3e5c4] rounded-full animate-spin"></div>
            <div class="absolute w-12 h-12 bg-[#d7c29a]/10 rounded-full blur-lg"></div>
          </div>
          <div class="text-center space-y-1.5 max-w-sm px-6">
            <h3 class="text-xs font-bold text-[#f7f0df] tracking-[0.2em] uppercase">Refining Workspace</h3>
            <p id="ai-progress-text" class="text-[9px] text-[#a79d8d] font-mono uppercase tracking-widest">Analyzing Credentials...</p>
          </div>
        </div>

        <!-- Header -->
        <header class="w-full px-6 lg:px-8 py-4 flex justify-between items-center border-b border-[#d7c29a]/10 bg-[#050504]/90 backdrop-blur-md sticky top-0 z-30">
          <div class="flex items-center space-x-3.5">
            <a href="#/dashboard" class="text-[#a79d8d] hover:text-[#f7f0df] transition text-xs font-mono">Back</a>
            <span class="text-xs font-semibold tracking-[0.25em] text-[#f7f0df] font-sans uppercase">
              PORTFOLIO BUILDER
            </span>
            <span class="text-[8px] uppercase tracking-widest border border-[#d7c29a]/15 px-2 py-0.5 rounded font-mono text-[#b99457] font-medium bg-[#d7c29a]/[0.04]">
              ${formattedProfession}
            </span>
          </div>
          
          <div class="flex items-center space-x-4">
            <button id="download-zip-btn" class="hidden md:flex px-4 py-2 rounded-md bg-[#f3e5c4] hover:bg-white font-bold text-[9px] font-mono tracking-widest text-[#14110d] transition items-center space-x-1 hover:scale-[1.01] active:scale-[0.99]">
              <span>DOWNLOAD SOURCE CODE</span>
            </button>
            <a href="#/dashboard" class="text-[9px] font-mono tracking-widest uppercase text-[#a79d8d] hover:text-[#f7f0df] px-3 py-1.5 border border-[#d7c29a]/15 rounded-md transition">
              Exit
            </a>
          </div>
        </header>

        <!-- Main Workspace -->
        <main class="flex-grow flex flex-col md:flex-row h-[calc(100vh-63px)] overflow-hidden relative">
          <!-- Mobile Tab Toggle -->
          <div class="flex md:hidden border-b border-[#d7c29a]/10 bg-[#050504] p-2 justify-center space-x-2 shrink-0">
            <button id="tab-form-btn" class="flex-1 py-2 text-[9px] font-mono uppercase tracking-widest rounded transition ${this.activeTab === 'form' ? 'bg-white/[0.03] text-white border border-white/10' : 'text-gray-500'}">
              Edit Form
            </button>
            <button id="tab-preview-btn" class="flex-1 py-2 text-[9px] font-mono uppercase tracking-widest rounded transition ${this.activeTab === 'preview' ? 'bg-white/[0.03] text-white border border-white/10' : 'text-gray-500'}">
              Live Preview
            </button>
          </div>

          <!-- Left Pane: Smart Form -->
          <section id="builder-form-pane" class="w-full md:w-[45%] h-full flex flex-col overflow-y-auto border-r border-[#d7c29a]/10 p-6 lg:p-8 bg-[#0d0c09]/78 shrink-0 ${this.activeTab === 'form' ? 'block' : 'hidden md:block'}">
            <!-- Step Navigation Headers (5 Steps) -->
            <div class="flex border-b border-white/5 pb-4 mb-8 justify-between text-[9px] text-gray-500 font-mono tracking-widest uppercase shrink-0">
              <button id="step-nav-1" class="border-b-2 pb-2 ${this.currentStep === 1 ? 'border-white text-white' : 'border-transparent'}">01. Design</button>
              <button id="step-nav-2" class="border-b-2 pb-2 ${this.currentStep === 2 ? 'border-white text-white' : 'border-transparent'}">02. Profile</button>
              <button id="step-nav-3" class="border-b-2 pb-2 ${this.currentStep === 3 ? 'border-white text-white' : 'border-transparent'}">03. Biography</button>
              <button id="step-nav-4" class="border-b-2 pb-2 ${this.currentStep === 4 ? 'border-white text-white' : 'border-transparent'}">04. Timeline</button>
              <button id="step-nav-5" class="border-b-2 pb-2 ${this.currentStep === 5 ? 'border-white text-white' : 'border-transparent'}">05. Works</button>
            </div>

            <!-- Form Content -->
            <form id="portfolio-form" class="flex-grow space-y-6" onsubmit="return false;">
              
              <!-- STEP 1: Design / Template Selection -->
              <div id="step-section-1" class="${this.currentStep === 1 ? 'block' : 'hidden'} space-y-5 animate-fade-in">
                <span class="text-[9px] font-mono text-gray-500 tracking-widest uppercase block mb-2">// SELECT PORTFOLIO DESIGN TEMPLATE</span>
                <div class="grid grid-cols-1 gap-4">
                  ${Object.keys(templateWarehouse).map(key => {
                    const t = templateWarehouse[key];
                    const isSelected = store.state.selectedTemplate === key;
                    const desc = key === 'interactive-kinetic' ? 'Premium glassmorphism, dynamic grids, kinetic micro-interactions' :
                                 key === 'minimalist-atelier' ? 'Thin architectural lines, monochromatic structural layouts' :
                                 key === 'obsidian-executive' ? 'Obsidian editorial layout, elegant spacing, serif highlights' :
                                 key === 'brutalist-neo' ? 'Stark borders, raw monospaced layouts, neon retro accentuation' :
                                 'Fluid background glows, blurred aurora circles, premium typography';
                    return `
                      <div data-template-key="${key}" class="template-card-option p-5 border ${isSelected ? 'border-white bg-white/[0.04]' : 'border-white/10 bg-transparent'} hover:border-white/30 cursor-pointer rounded-lg transition-all duration-300">
                        <h4 class="text-xs font-bold uppercase tracking-wider text-white">${t.name}</h4>
                        <p class="text-[9px] text-gray-500 font-mono mt-1.5 uppercase tracking-widest leading-relaxed">
                          ${desc}
                        </p>
                      </div>
                    `;
                  }).join('')}
                </div>
                <div class="border border-[#d7c29a]/15 bg-[#d7c29a]/[0.04] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h4 class="text-xs font-bold uppercase tracking-wider text-[#f7f0df]">Fast-start with sample content</h4>
                    <p class="text-[10px] text-[#a79d8d] mt-1.5 leading-relaxed">
                      Load a polished draft for this profession, then replace details with your own.
                    </p>
                  </div>
                  <button type="button" id="load-sample-btn" class="px-4 py-2 rounded-md bg-[#f3e5c4] text-[#14110d] hover:bg-white text-[9px] font-bold uppercase tracking-widest transition shrink-0">
                    Load Sample
                  </button>
                </div>
              </div>

              <!-- STEP 2: Personal Info -->
              <div id="step-section-2" class="${this.currentStep === 2 ? 'block' : 'hidden'} space-y-5 animate-fade-in">
                <span class="text-[9px] font-mono text-gray-500 tracking-widest uppercase block mb-2">// PERSONAL PROFILE</span>
                <div>
                  <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1.5">Full Name</label>
                  <input type="text" id="form-fullName" class="w-full bg-transparent border-b border-white/10 py-2 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300" placeholder="Alex Mercer">
                </div>
                <div>
                  <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1.5">Professional Title</label>
                  <input type="text" id="form-title" class="w-full bg-transparent border-b border-white/10 py-2 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300" placeholder="Architect / Lead Engineer">
                </div>
                <div>
                  <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1.5">Email Address</label>
                  <input type="email" id="form-email" class="w-full bg-transparent border-b border-white/10 py-2 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300" placeholder="alex@mercer.dev">
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1.5">${cfg.socialLabel}</label>
                    <input type="text" inputmode="url" id="form-github" class="w-full bg-transparent border-b border-white/10 py-2 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300" placeholder="${cfg.socialPlaceholder}">
                  </div>
                  <div>
                    <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1.5">LinkedIn Profile Link</label>
                    <input type="text" inputmode="url" id="form-linkedin" class="w-full bg-transparent border-b border-white/10 py-2 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300" placeholder="linkedin.com/in/username">
                  </div>
                </div>
                <div>
                  <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1.5">Avatar / Headshot URL (Optional)</label>
                  <input type="text" inputmode="url" id="form-avatarUrl" class="w-full bg-transparent border-b border-white/10 py-2 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300" placeholder="https://api.dicebear.com/svg">
                </div>
              </div>

              <!-- STEP 3: Biography -->
              <div id="step-section-3" class="${this.currentStep === 3 ? 'block' : 'hidden'} space-y-5 animate-fade-in">
                <span class="text-[9px] font-mono text-gray-500 tracking-widest uppercase block mb-2">// INTRO & CORE CAPABILITIES</span>
                <div>
                  <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1.5">Short Intro Pitch (Hero statement)</label>
                  <input type="text" id="form-shortIntro" class="w-full bg-transparent border-b border-white/10 py-2 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300" placeholder="${cfg.defaultIntro}">
                </div>
                <div>
                  <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1.5">Detailed Biography (Manifesto)</label>
                  <textarea id="form-aboutMe" rows="5" class="w-full bg-transparent border border-white/10 rounded-lg p-3 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300 resize-none" placeholder="${cfg.defaultAboutMe}"></textarea>
                </div>
                <div>
                  <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1.5">${cfg.skillsLabel}</label>
                  <input type="text" id="form-skills" class="w-full bg-transparent border-b border-white/10 py-2 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300" placeholder="${cfg.skillsPlaceholder}">
                </div>
              </div>

              <!-- STEP 4: Experience -->
              <div id="step-section-4" class="${this.currentStep === 4 ? 'block' : 'hidden'} space-y-5 animate-fade-in">
                <div class="flex justify-between items-center mb-2">
                  <span class="text-[9px] font-mono text-gray-500 tracking-widest uppercase block">${cfg.timelineLabel}</span>
                  <button type="button" id="add-exp-btn" class="px-3 py-1.5 text-[8px] border border-white/10 text-white rounded font-mono uppercase tracking-widest hover:bg-white/[0.02] hover:border-white/20 transition">
                    + Add Record
                  </button>
                </div>
                <div id="experience-list-container" class="space-y-5">
                  <!-- Injected experience cards dynamically -->
                </div>
              </div>

              <!-- STEP 5: Projects -->
              <div id="step-section-5" class="${this.currentStep === 5 ? 'block' : 'hidden'} space-y-5 animate-fade-in">
                <div class="flex justify-between items-center mb-2">
                  <span class="text-[9px] font-mono text-gray-500 tracking-widest uppercase block">// PORTFOLIO SHOWCASE</span>
                  <button type="button" id="add-project-btn" class="px-3 py-1.5 text-[8px] border border-white/10 text-white rounded font-mono uppercase tracking-widest hover:bg-white/[0.02] hover:border-white/20 transition">
                    + Add Work
                  </button>
                </div>
                <div id="projects-list-container" class="space-y-5">
                  <!-- Injected project cards dynamically -->
                </div>
              </div>

              <!-- Action Controls Navigation -->
              <div class="flex justify-between items-center pt-6 border-t border-white/5 shrink-0">
                <button type="button" id="prev-step-btn" class="px-4 py-2.5 text-[8px] font-mono tracking-widest uppercase text-gray-500 border border-white/10 hover:bg-white/[0.02] hover:text-white rounded transition disabled:opacity-30 disabled:hover:bg-transparent" ${this.currentStep === 1 ? 'disabled' : ''}>
                  Previous Step
                </button>
                
                ${this.currentStep === 5 
                  ? `<button type="submit" id="trigger-ai-btn" class="px-5 py-2.5 text-[8px] font-mono tracking-widest uppercase bg-white hover:bg-neutral-200 text-black font-bold rounded transition active:scale-[0.99]">
                      <span>Optimize with AI</span>
                     </button>`
                  : `<button type="button" id="next-step-btn" class="px-5 py-2.5 text-[8px] font-mono tracking-widest uppercase bg-white hover:bg-neutral-200 text-black font-semibold rounded transition">
                      Next Step
                     </button>`
                }
              </div>
            </form>
          </section>

          <!-- Right Pane: Split-Screen Live Preview -->
          <section id="preview-pane" class="flex-grow h-full flex flex-col bg-[#050504] overflow-hidden ">
            <!-- Preview Controls Bar -->
            <div class="p-3 border-b border-[#d7c29a]/10 bg-[#050504]/60 flex justify-between items-center flex-wrap gap-3 shrink-0">
              <div class="flex items-center space-x-2.5">
                <label class="text-[9px] font-mono uppercase text-gray-500 tracking-widest font-bold">TEMPLATE SYSTEM:</label>
                <select id="template-select" class="bg-[#11100d] border border-[#d7c29a]/15 rounded-md px-2.5 py-1.5 text-[9px] font-mono tracking-widest uppercase focus:outline-none focus:border-[#d7c29a]/60 transition-colors duration-200 text-[#f7f0df]">
                  <!-- Templates options loaded dynamically -->
                </select>
              </div>

              <button id="preview-download-zip-btn" class="md:hidden px-4 py-2 rounded-md bg-[#f3e5c4] font-bold text-[8px] font-mono tracking-widest text-[#14110d]">
                Download Code
              </button>
            </div>

            <!-- Preview Iframe Mount -->
            <div class="flex-grow w-full relative bg-[#0d0c09]">
              <div id="no-preview-overlay" class="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#050504] z-20 space-y-3.5">
                <div class="w-14 h-14 rounded-full border border-[#d7c29a]/15 bg-[#d7c29a]/[0.04]"></div>
                <h3 class="text-xs font-bold text-[#f7f0df] uppercase tracking-widest">INPUT ANALYSIS PENDING</h3>
                <p class="text-[10px] text-[#a79d8d] max-w-xs leading-relaxed">
                  Fill in step matrices and run the AI Optimisation engine to structure and compile the Live dynamic preview.
                </p>
              </div>
              <iframe id="preview-iframe" class="w-full h-full border-none z-10 relative"></iframe>
            </div>
          </section>
        </main>
      </div>
    `;
  }

  init() {
    this.loadStateToForm();

    // Attach step transition hooks
    this.setupStepNavigation();
    this.setupDirectStepNav();
    this.setupTemplateCards();
    this.setupSampleProfileButton();
    
    // Wire up list modifiers
    this.renderExperienceList();
    this.renderProjectsList();
    
    const addExpBtn = document.getElementById('add-exp-btn');
    if (addExpBtn) addExpBtn.addEventListener('click', () => this.addExperienceItem());

    const addProjBtn = document.getElementById('add-project-btn');
    if (addProjBtn) addProjBtn.addEventListener('click', () => this.addProjectItem());

    // Bind AI button
    const form = document.getElementById('portfolio-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.runAiRefiningPipeline();
      });
    }

    // Bind templates dropdown options
    const select = document.getElementById('template-select');
    if (select) {
      Object.keys(templateWarehouse).forEach(key => {
        const opt = document.createElement('option');
        opt.value = key;
        opt.textContent = templateWarehouse[key].name;
        opt.selected = store.state.selectedTemplate === key;
        select.appendChild(opt);
      });

      select.addEventListener('change', (e) => {
        store.set('selectedTemplate', e.target.value);
        this.updateLivePreview();
      });
    }

    // Zip Export Download
    const dlBtn = document.getElementById('download-zip-btn');
    const previewDlBtn = document.getElementById('preview-download-zip-btn');
    const dlAction = () => {
      if (!store.state.refinedData) {
        alert('Please run the AI Refine step first before downloading.');
        return;
      }
      exportPortfolioZip(store.state.refinedData, store.state.selectedTemplate);
    };
    if (dlBtn) dlBtn.addEventListener('click', dlAction);
    if (previewDlBtn) previewDlBtn.addEventListener('click', dlAction);

    // Mobile Tabs
    const formTabBtn = document.getElementById('tab-form-btn');
    const previewTabBtn = document.getElementById('tab-preview-btn');
    if (formTabBtn && previewTabBtn) {
      formTabBtn.addEventListener('click', () => {
        this.activeTab = 'form';
        this.updateMobileTabStyles();
      });
      previewTabBtn.addEventListener('click', () => {
        this.activeTab = 'preview';
        this.updateMobileTabStyles();
      });
    }

    // Subscribe to refinedData updates
    const subRefined = store.subscribe('refinedData', (newVal) => {
      const dlButton = document.getElementById('download-zip-btn');
      const previewOverlay = document.getElementById('no-preview-overlay');
      if (newVal) {
        if (dlButton) dlButton.classList.remove('hidden');
        if (previewOverlay) previewOverlay.classList.add('hidden');
        this.updateLivePreview();
      } else {
        if (dlButton) dlButton.classList.add('hidden');
        if (previewOverlay) previewOverlay.classList.remove('hidden');
      }
    });
    this.unsubscribes.push(subRefined);

    // If pre-existing refined data exists, load it immediately
    if (store.state.refinedData) {
      const overlay = document.getElementById('no-preview-overlay');
      if (overlay) overlay.classList.add('hidden');
      const dlButton = document.getElementById('download-zip-btn');
      if (dlButton) dlButton.classList.remove('hidden');
      this.updateLivePreview();
    }
  }

  loadStateToForm() {
    const builder = store.state.builderData;
    
    // Inject values
    document.getElementById('form-fullName').value = builder.personal.fullName;
    document.getElementById('form-title').value = builder.personal.title;
    document.getElementById('form-email').value = builder.personal.email;
    document.getElementById('form-github').value = builder.personal.github;
    document.getElementById('form-linkedin').value = builder.personal.linkedin;
    document.getElementById('form-avatarUrl').value = builder.personal.avatarUrl;

    document.getElementById('form-shortIntro').value = builder.bio.shortIntro;
    document.getElementById('form-aboutMe').value = builder.bio.aboutMe;
    document.getElementById('form-skills').value = builder.skills.map(s => s.name).join(', ');
  }

  saveFormToState() {
    const skillsString = document.getElementById('form-skills').value;
    const skillsArray = skillsString 
      ? skillsString.split(',').map(s => ({ name: s.trim(), level: 85 })).filter(s => s.name)
      : [];

    const personal = {
      fullName: document.getElementById('form-fullName').value.trim(),
      title: document.getElementById('form-title').value.trim(),
      email: document.getElementById('form-email').value.trim(),
      github: document.getElementById('form-github').value.trim(),
      linkedin: document.getElementById('form-linkedin').value.trim(),
      avatarUrl: document.getElementById('form-avatarUrl').value.trim(),
    };

    const bio = {
      shortIntro: document.getElementById('form-shortIntro').value.trim(),
      aboutMe: document.getElementById('form-aboutMe').value.trim()
    };

    store.state.builderData.personal = personal;
    store.state.builderData.bio = bio;
    store.state.builderData.skills = skillsArray;
  }

  setupStepNavigation() {
    const prevBtn = document.getElementById('prev-step-btn');
    const nextBtn = document.getElementById('next-step-btn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (this.currentStep > 1) {
          this.currentStep--;
          this.rebuildFormAndBind();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (this.currentStep < TOTAL_STEPS) {
          this.currentStep++;
          this.rebuildFormAndBind();
        }
      });
    }
  }

  setupDirectStepNav() {
    for (let i = 1; i <= TOTAL_STEPS; i++) {
      const nav = document.getElementById(`step-nav-${i}`);
      if (nav) {
        nav.addEventListener('click', () => {
          this.currentStep = i;
          this.rebuildFormAndBind();
        });
      }
    }
  }

  setupTemplateCards() {
    document.querySelectorAll('.template-card-option').forEach(card => {
      card.addEventListener('click', () => {
        const templateKey = card.dataset.templateKey;
        if (!templateWarehouse[templateKey]) return;

        store.set('selectedTemplate', templateKey);

        const select = document.getElementById('template-select');
        if (select) select.value = templateKey;

        this.refreshTemplateCardStyles();
        this.updateLivePreview();
      });
    });

    this.refreshTemplateCardStyles();
  }

  refreshTemplateCardStyles() {
    document.querySelectorAll('.template-card-option').forEach(card => {
      const isSelected = card.dataset.templateKey === store.state.selectedTemplate;
      card.classList.toggle('border-white', isSelected);
      card.classList.toggle('bg-white/[0.04]', isSelected);
      card.classList.toggle('border-white/10', !isSelected);
      card.classList.toggle('bg-transparent', !isSelected);
    });
  }

  setupSampleProfileButton() {
    const sampleBtn = document.getElementById('load-sample-btn');
    if (!sampleBtn) return;

    sampleBtn.addEventListener('click', () => {
      const profession = store.state.selectedProfession || 'software-engineer';
      store.state.builderData = cloneSampleProfile(profession);
      store.set('refinedData', null);
      this.currentStep = 2;
      this.rebuildFormAndBind({ skipSave: true });
    });
  }

  rebuildFormAndBind({ skipSave = false } = {}) {
    if (!skipSave) {
      this.saveFormToState();
    }
    
    const wrapper = document.getElementById('portfolio-form');
    this.render().then(html => {
      const temp = document.createElement('div');
      temp.innerHTML = html;
      const newForm = temp.querySelector('#portfolio-form');
      wrapper.innerHTML = newForm.innerHTML;
      
      // Update Step Headers Class
      for (let i = 1; i <= TOTAL_STEPS; i++) {
        const nav = document.getElementById(`step-nav-${i}`);
        if (nav) {
          if (i === this.currentStep) {
            nav.classList.add('border-white', 'text-white');
            nav.classList.remove('border-transparent');
          } else {
            nav.classList.remove('border-white', 'text-white');
            nav.classList.add('border-transparent');
          }
        }
      }
      
      // Reload inputs
      this.loadStateToForm();
      this.setupStepNavigation();
      this.setupTemplateCards();
      this.setupSampleProfileButton();
      this.renderExperienceList();
      this.renderProjectsList();
      
      // Rebind list dynamic events
      const addExpBtn = document.getElementById('add-exp-btn');
      if (addExpBtn) addExpBtn.addEventListener('click', () => this.addExperienceItem());

      const addProjBtn = document.getElementById('add-project-btn');
      if (addProjBtn) addProjBtn.addEventListener('click', () => this.addProjectItem());
    });
  }

  // --- Dynamic Experience List ---
  renderExperienceList() {
    const container = document.getElementById('experience-list-container');
    if (!container) return;

    container.innerHTML = '';
    const experiences = store.state.builderData.experience;

    if (experiences.length === 0) {
      container.innerHTML = `<div class="text-[10px] text-gray-500 font-mono py-4 text-center border border-white/5 border-dashed rounded-lg">// NO TIMELINE ENTRIES ACTIVE</div>`;
      return;
    }

    experiences.forEach((exp, index) => {
      const card = document.createElement('div');
      card.className = 'border border-white/5 bg-white/[0.01] p-5 rounded-lg relative space-y-4 hover:border-white/10 transition-colors duration-300';
      card.innerHTML = `
        <button type="button" data-exp-idx="${index}" class="remove-exp-btn absolute top-4 right-4 text-neutral-500 hover:text-white font-mono text-[9px] tracking-wider uppercase select-none">
          [DELETE]
        </button>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1">Company</label>
            <input type="text" value="${escapeHtml(exp.company)}" data-field="company" data-exp-idx="${index}" class="exp-input w-full bg-transparent border-b border-white/10 py-1.5 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300">
          </div>
          <div>
            <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1">Role</label>
            <input type="text" value="${escapeHtml(exp.role)}" data-field="role" data-exp-idx="${index}" class="exp-input w-full bg-transparent border-b border-white/10 py-1.5 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300">
          </div>
        </div>
        <div>
          <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1">Duration</label>
          <input type="text" value="${escapeHtml(exp.duration)}" data-field="duration" data-exp-idx="${index}" class="exp-input w-full bg-transparent border-b border-white/10 py-1.5 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300">
        </div>
        <div>
          <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1">Contributions</label>
          <textarea rows="3" data-field="description" data-exp-idx="${index}" class="exp-input w-full bg-transparent border border-white/10 rounded-lg p-3 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300 resize-none">${escapeHtml(exp.description)}</textarea>
        </div>
      `;

      container.appendChild(card);
    });

    // Listen to changes in inputs
    container.querySelectorAll('.exp-input').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.dataset.expIdx);
        const field = e.target.dataset.field;
        store.state.builderData.experience[idx][field] = e.target.value.trim();
      });
    });

    // Listen to remove buttons
    container.querySelectorAll('.remove-exp-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.dataset.expIdx);
        store.state.builderData.experience.splice(idx, 1);
        this.renderExperienceList();
      });
    });
  }

  addExperienceItem() {
    store.state.builderData.experience.push({
      company: '',
      role: '',
      duration: '',
      description: ''
    });
    this.renderExperienceList();
  }

  // --- Dynamic Projects List ---
  renderProjectsList() {
    const container = document.getElementById('projects-list-container');
    if (!container) return;

    container.innerHTML = '';
    const projects = store.state.builderData.projects;

    if (projects.length === 0) {
      container.innerHTML = `<div class="text-[10px] text-gray-500 font-mono py-4 text-center border border-white/5 border-dashed rounded-lg">// NO WORK SHOWCASES ACTIVE</div>`;
      return;
    }

    projects.forEach((proj, index) => {
      const card = document.createElement('div');
      card.className = 'border border-white/5 bg-white/[0.01] p-5 rounded-lg relative space-y-4 hover:border-white/10 transition-colors duration-300';
      card.innerHTML = `
        <button type="button" data-proj-idx="${index}" class="remove-proj-btn absolute top-4 right-4 text-neutral-500 hover:text-white font-mono text-[9px] tracking-wider uppercase select-none">
          [DELETE]
        </button>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1">Project Name</label>
            <input type="text" value="${escapeHtml(proj.title)}" data-field="title" data-proj-idx="${index}" class="proj-input w-full bg-transparent border-b border-white/10 py-1.5 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300">
          </div>
          <div>
            <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1">Tech Stack</label>
            <input type="text" value="${escapeHtml(proj.techStack)}" data-field="techStack" data-proj-idx="${index}" class="proj-input w-full bg-transparent border-b border-white/10 py-1.5 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300">
          </div>
        </div>
        <div>
          <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1">Link</label>
          <input type="text" inputmode="url" value="${escapeHtml(proj.link)}" data-field="link" data-proj-idx="${index}" class="proj-input w-full bg-transparent border-b border-white/10 py-1.5 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300">
        </div>
        <div>
          <label class="block text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-medium mb-1">Summary Description</label>
          <textarea rows="3" data-field="description" data-proj-idx="${index}" class="proj-input w-full bg-transparent border border-white/10 rounded-lg p-3 text-xs text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-colors duration-300 resize-none">${escapeHtml(proj.description)}</textarea>
        </div>
      `;

      container.appendChild(card);
    });

    // Listen to changes in inputs
    container.querySelectorAll('.proj-input').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.dataset.projIdx);
        const field = e.target.dataset.field;
        store.state.builderData.projects[idx][field] = e.target.value.trim();
      });
    });

    // Listen to remove buttons
    container.querySelectorAll('.remove-proj-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.dataset.projIdx);
        store.state.builderData.projects.splice(idx, 1);
        this.renderProjectsList();
      });
    });
  }

  addProjectItem() {
    store.state.builderData.projects.push({
      title: '',
      techStack: '',
      link: '',
      description: ''
    });
    this.renderProjectsList();
  }

  // --- Mobile Tabs Toggle ---
  updateMobileTabStyles() {
    const formTabBtn = document.getElementById('tab-form-btn');
    const previewTabBtn = document.getElementById('tab-preview-btn');
    const formPane = document.getElementById('builder-form-pane');
    const previewPane = document.getElementById('preview-pane');

    if (this.activeTab === 'form') {
      formTabBtn.className = 'flex-1 py-2 text-[9px] font-mono uppercase tracking-widest rounded transition bg-white/[0.03] text-white border border-white/10';
      previewTabBtn.className = 'flex-1 py-2 text-[9px] font-mono uppercase tracking-widest rounded transition text-gray-500';
      formPane.classList.remove('hidden');
      previewPane.classList.add('hidden');
    } else {
      previewTabBtn.className = 'flex-1 py-2 text-[9px] font-mono uppercase tracking-widest rounded transition bg-white/[0.03] text-white border border-white/10';
      formTabBtn.className = 'flex-1 py-2 text-[9px] font-mono uppercase tracking-widest rounded transition text-gray-500';
      formPane.classList.add('hidden');
      previewPane.classList.remove('hidden');
    }
  }

  // --- AI copywriting Refiner Trigger ---
  async runAiRefiningPipeline() {
    this.saveFormToState();
    
    // Validate required fields
    const builder = store.state.builderData;
    if (!builder.personal.fullName || !builder.personal.title || !builder.personal.email) {
      alert('Please fill in the required fields in Step 2 (Full Name, Professional Title, and Email Address) before optimizing.');
      this.currentStep = 2;
      this.rebuildFormAndBind();
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(builder.personal.email)) {
      alert('Please enter a valid email address in Step 2.');
      this.currentStep = 2;
      this.rebuildFormAndBind();
      return;
    }

    const overlay = document.getElementById('ai-overlay');
    const progressText = document.getElementById('ai-progress-text');
    
    if (overlay) overlay.classList.remove('hidden');
    
    const stages = [
      'Scanning Resume Credentials...',
      'Polishing Hero Statements...',
      'Refining Project Summaries...',
      'Injecting Micro-Styles...',
      'Structuring Document Object...'
    ];

    for (let i = 0; i < stages.length; i++) {
      if (progressText) progressText.textContent = stages[i];
      await new Promise(resolve => setTimeout(resolve, 400));
    }

    try {
      const refined = await refinePortfolioData(
        store.state.builderData,
        store.state.selectedProfession || 'software-engineer'
      );
      
      store.set('refinedData', refined);
      
      this.activeTab = 'preview';
      this.updateMobileTabStyles();
    } catch (err) {
      alert('AI copywriting refinement error: ' + err.message);
    } finally {
      if (overlay) overlay.classList.add('hidden');
    }
  }

  updateLivePreview() {
    const iframe = document.getElementById('preview-iframe');
    const refined = store.state.refinedData;
    const activeTemplate = store.state.selectedTemplate;

    if (iframe && refined) {
      try {
        const renderFunc = templateWarehouse[activeTemplate].renderer;
        const html = renderFunc(refined);
        
        iframe.srcdoc = html;
      } catch (err) {
        console.error('Error rendering live preview:', err);
      }
    }
  }

  destroy() {
    this.unsubscribes.forEach(unsub => unsub());
    this.unsubscribes = [];
  }
}
