/**
 * Portfolio Templates Warehouse - Luxury Edition
 * Generates standalone, responsive HTML portfolio pages injected with user data.
 */

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeCssValue(value, fallback) {
  const raw = String(value || '').trim();
  return /^[#(),.%\w\s-]+$/.test(raw) ? raw : fallback;
}

function normalizeExternalUrl(value = '') {
  const raw = String(value).trim();
  if (!raw) return '';

  try {
    const withProtocol = /^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`;
    const url = new URL(withProtocol);
    if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) return '#';
    return escapeHtml(url.href);
  } catch (err) {
    return '#';
  }
}

function getInitials(label = 'Portfolio') {
  const initials = String(label)
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/[^a-zA-Z0-9\s._-]/g, ' ')
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');

  return initials || 'AI';
}

function makePortfolioAvatarDataUri(label) {
  const initials = getInitials(label);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f7e7c2"/>
          <stop offset="0.45" stop-color="#8bd3c7"/>
          <stop offset="1" stop-color="#d987bb"/>
        </linearGradient>
      </defs>
      <rect width="160" height="160" rx="80" fill="#11100d"/>
      <circle cx="80" cy="80" r="70" fill="url(#g)" opacity="0.22"/>
      <text x="80" y="93" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="48" font-weight="700" fill="#f7f0df">${initials}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function sanitizePortfolioData(data = {}) {
  const personalRaw = data.personal || {};
  const themeRaw = data.theme || {};
  const fullName = escapeHtml(personalRaw.fullName || 'Alex Mercer');
  const avatarUrl = normalizeExternalUrl(personalRaw.avatarUrl);

  return {
    personal: {
      fullName,
      title: escapeHtml(personalRaw.title || 'Portfolio Professional'),
      email: escapeHtml(personalRaw.email || 'alex@example.com'),
      github: normalizeExternalUrl(personalRaw.github),
      linkedin: normalizeExternalUrl(personalRaw.linkedin),
      avatarUrl: avatarUrl && avatarUrl !== '#' ? avatarUrl : makePortfolioAvatarDataUri(fullName)
    },
    bio: {
      shortIntro: escapeHtml(data.bio?.shortIntro || 'Building elegant work with clarity, polish, and purpose.'),
      aboutMe: escapeHtml(data.bio?.aboutMe || 'A focused professional shaping useful products, systems, and experiences.')
    },
    projects: (data.projects || []).map(project => ({
      title: escapeHtml(project.title || 'Untitled Project'),
      techStack: (Array.isArray(project.techStack) ? project.techStack : String(project.techStack || '').split(','))
        .map(item => escapeHtml(String(item).trim()))
        .filter(Boolean),
      link: normalizeExternalUrl(project.link),
      description: escapeHtml(project.description || 'A focused body of work with measurable impact.')
    })),
    experience: (data.experience || []).map(item => ({
      company: escapeHtml(item.company || 'Independent'),
      role: escapeHtml(item.role || 'Professional'),
      duration: escapeHtml(item.duration || 'Present'),
      description: escapeHtml(item.description || 'Delivered high-quality work across strategy, execution, and collaboration.')
    })),
    skills: (data.skills || []).map(skill => ({
      name: escapeHtml(typeof skill === 'string' ? skill : skill.name || ''),
      level: Math.max(0, Math.min(100, Number.parseInt(skill.level, 10) || 85))
    })).filter(skill => skill.name),
    theme: {
      primaryColor: sanitizeCssValue(themeRaw.primaryColor, '#b99457'),
      secondaryColor: sanitizeCssValue(themeRaw.secondaryColor, '#8bd3c7'),
      accentColor: sanitizeCssValue(themeRaw.accentColor, '#d987bb'),
      bgColor: sanitizeCssValue(themeRaw.bgColor, '#050504'),
      textColor: sanitizeCssValue(themeRaw.textColor, '#f7f0df'),
      fontFamily: sanitizeCssValue(themeRaw.fontFamily, 'Outfit, sans-serif')
    }
  };
}

function renderOpeningOverlay(personal, title) {
  const displayName = personal.fullName || title || 'Portfolio';
  const avatarUrl = personal.avatarUrl || makePortfolioAvatarDataUri(displayName);

  return `
    <div id="portfolio-opening" class="portfolio-opening" aria-hidden="true">
      <div class="portfolio-opening__portrait" aria-hidden="true">
        <span>${getInitials(displayName)}</span>
        <img src="${avatarUrl}" alt="" onerror="this.style.display='none'">
      </div>
      <p class="portfolio-opening__eyebrow">Portfolio Dashboard</p>
      <h1>${displayName}</h1>
    </div>
  `;
}

// Helper to inject base HTML wrap, Tailwind CDN, Fonts and scripts
function wrapTemplate(title, bodyHtml, theme, inlineStyle = '', personal = {}) {
  return `<!DOCTYPE html>
<html lang="en" class="h-full scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  
  <!-- Premium Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Syne:wght@400;500;700;800&display=swap" rel="stylesheet">
  
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            primary: '${theme.primaryColor}',
            secondary: '${theme.secondaryColor}',
            accent: '${theme.accentColor}',
            darkbg: '${theme.bgColor}'
          },
          fontFamily: {
            outfit: ['Outfit', 'sans-serif'],
            space: ['Space Grotesk', 'sans-serif'],
            playfair: ['Playfair Display', 'serif'],
            syne: ['Syne', 'sans-serif']
          }
        }
      }
    }
  </script>

  <style>
    :root {
      --primary: ${theme.primaryColor};
      --secondary: ${theme.secondaryColor};
      --accent: ${theme.accentColor};
      --bg: ${theme.bgColor};
      --text: ${theme.textColor};
    }
    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: ${theme.fontFamily};
    }
    
    /* Smooth Scroll and scrollbar modifications */
    html {
      scroll-behavior: smooth;
    }
    ::-webkit-scrollbar {
      width: 4px;
    }
    ::-webkit-scrollbar-track {
      background: rgba(0, 0, 0, 0.2);
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 2px;
    }

    .portfolio-opening {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      text-align: center;
      background:
        radial-gradient(circle at 50% 35%, rgba(255,255,255,0.08), transparent 34%),
        linear-gradient(180deg, #070604 0%, #050504 100%);
      animation: portfolio-curtain-lift 6.35s cubic-bezier(0.74, 0, 0.16, 1) forwards;
      will-change: transform;
    }

    .portfolio-opening__portrait {
      width: 132px;
      height: 132px;
      padding: 5px;
      border-radius: 999px;
      position: relative;
      display: grid;
      place-items: center;
      margin-bottom: 28px;
      background: conic-gradient(from 0deg, #ff4d8d, #ffd166, #4ade80, #38bdf8, #a78bfa, #ff4d8d);
      box-shadow: 0 0 0 1px rgba(255,255,255,0.12), 0 0 44px rgba(255,255,255,0.2);
      animation: portfolio-rainbow-pulse 1.05s ease-in-out infinite;
      overflow: hidden;
    }

    .portfolio-opening__portrait::before {
      content: '';
      position: absolute;
      inset: 8px;
      border-radius: inherit;
      background: #11100d;
      z-index: 0;
    }

    .portfolio-opening__portrait img,
    .portfolio-opening__portrait span {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      border-radius: inherit;
    }

    .portfolio-opening__portrait img {
      object-fit: cover;
      background: #11100d;
    }

    .portfolio-opening__portrait span {
      display: grid;
      place-items: center;
      color: #f7f0df;
      font: 700 42px Inter, system-ui, sans-serif;
      position: absolute;
      inset: 5px;
      width: auto;
      height: auto;
    }

    .portfolio-opening__eyebrow {
      color: #b99457;
      font: 700 10px Inter, system-ui, sans-serif;
      letter-spacing: 0.34em;
      text-transform: uppercase;
      margin-bottom: 12px;
    }

    .portfolio-opening h1 {
      color: #f7f0df;
      font: 600 clamp(2rem, 6vw, 4.5rem) Outfit, Inter, system-ui, sans-serif;
      letter-spacing: 0;
      max-width: 900px;
      line-height: 1;
      margin: 0;
    }

    .portfolio-shell {
      animation: portfolio-dashboard-reveal 6.45s ease both;
    }

    @keyframes portfolio-rainbow-pulse {
      0%, 100% {
        transform: scale(1);
        filter: hue-rotate(0deg) saturate(1);
      }
      50% {
        transform: scale(1.075);
        filter: hue-rotate(160deg) saturate(1.35);
      }
    }

    @keyframes portfolio-curtain-lift {
      0%, 78% {
        transform: translateY(0);
      }
      100% {
        transform: translateY(-110%);
      }
    }

    @keyframes portfolio-dashboard-reveal {
      0%, 72% {
        opacity: 0;
        transform: translateY(24px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .portfolio-opening {
        animation-duration: 1ms;
        opacity: 0;
        pointer-events: none;
      }
      .portfolio-opening__portrait,
      .portfolio-shell {
        animation: none;
      }
    }
    
    ${inlineStyle}
  </style>
</head>
<body class="min-h-screen selection:bg-white selection:text-black antialiased relative">
  ${renderOpeningOverlay(personal, title)}
  <div id="portfolio-dashboard" class="portfolio-shell">
    ${bodyHtml}
  </div>

  <!-- Injected Luxury Smooth Navigation Script & On-Scroll Reveal Observer -->
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      // 1. Intercept Navigation Clicks for Perfect Smooth Scroll
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
          const href = this.getAttribute('href');
          if (href === '#') return;
          
          e.preventDefault();
          const targetEl = document.getElementById(href.slice(1));
          if (targetEl) {
            targetEl.scrollIntoView({ 
              behavior: 'smooth',
              block: 'start'
            });
          }
        });
      });

      // 2. IntersectionObserver for Reveal-on-Scroll effects
      const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('opacity-0', 'translate-y-8');
            entry.target.classList.add('opacity-100', 'translate-y-0');
            // Unobserve once shown for luxury performance
            observer.unobserve(entry.target);
          }
        });
      };

      const revealObserver = new IntersectionObserver(revealCallback, {
        root: null,
        rootMargin: '0px 0px -50px 0px', // Trigger slightly before element enters center view
        threshold: 0.05
      });

      document.querySelectorAll('.reveal-on-scroll').forEach(el => {
        revealObserver.observe(el);
      });
    });
  </script>
</body>
</html>`;
}

/**
 * 1. "Interactive Kinetic" Template
 * Premium glassmorphism panels, fluid glows, kinetic micro-interactions
 */
export function renderInteractiveKinetic(data) {
  data = sanitizePortfolioData(data);
  const { personal, bio, projects, experience, skills, theme } = data;

  const projectCards = projects.map(p => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out p-6 rounded-xl border border-white/5 bg-white/[0.01] backdrop-blur-md hover:bg-white/[0.03] hover:border-white/20 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-white/[0.02]">
      <div class="flex justify-between items-start mb-4">
        <h4 class="text-md font-bold text-white tracking-tight">${p.title}</h4>
        ${p.link && p.link !== '#' ? `<a href="${p.link}" target="_blank" rel="noopener noreferrer" class="text-white/60 hover:text-white transition text-xs font-mono">LINK ↗</a>` : ''}
      </div>
      <p class="text-gray-400 text-xs mb-4 leading-relaxed font-light">${p.description}</p>
      <div class="flex flex-wrap gap-1.5">
        ${p.techStack.map(t => `<span class="px-2 py-0.5 text-[10px] bg-white/[0.03] border border-white/5 rounded text-gray-300 font-mono">${t}</span>`).join('')}
      </div>
    </div>
  `).join('');

  const expItems = experience.map(e => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out relative pl-8 border-l border-white/5 pb-8 last:pb-0">
      <div class="absolute left-[-2.5px] top-2 w-[5px] h-[5px] rounded-full bg-white"></div>
      <div class="flex flex-col sm:flex-row sm:justify-between items-start mb-2">
        <div>
          <h4 class="font-bold text-white text-sm">${e.role}</h4>
          <p class="text-gray-400 text-xs mt-0.5">${e.company}</p>
        </div>
        <span class="text-[10px] text-gray-500 font-mono mt-1 sm:mt-0">${e.duration}</span>
      </div>
      <p class="text-gray-400 text-xs leading-relaxed font-light mt-2">${e.description}</p>
    </div>
  `).join('');

  const skillItems = skills.map(s => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out border border-white/5 bg-white/[0.01] p-4 rounded-lg flex justify-between items-center">
      <span class="text-xs text-gray-300 font-light tracking-wide">${s.name}</span>
      <span class="text-[10px] text-white/50 font-mono">${s.level}%</span>
    </div>
  `).join('');

  const body = `
    <!-- Subtle Dynamic Grid Background -->
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.01)_0%,transparent_80%)] pointer-events-none z-0"></div>

    <div class="max-w-4xl mx-auto px-8 py-16 relative z-10">
      <!-- Navbar -->
      <nav class="flex justify-between items-center py-6 mb-24 border-b border-white/5">
        <div class="flex items-center space-x-2.5">
          ${personal.avatarUrl ? `<img src="${personal.avatarUrl}" class="w-7 h-7 rounded-full filter grayscale" alt="Avatar">` : ''}
          <span class="font-medium text-white tracking-widest uppercase text-xs font-outfit">${personal.fullName}</span>
        </div>
        <div class="flex space-x-6 text-[10px] text-gray-400 uppercase tracking-widest font-mono">
          <a href="#about" class="hover:text-white transition">About</a>
          <a href="#skills" class="hover:text-white transition">Skills</a>
          <a href="#projects" class="hover:text-white transition">Projects</a>
          <a href="#experience" class="hover:text-white transition">Timeline</a>
        </div>
      </nav>

      <!-- Hero Section -->
      <header id="about" class="mb-32 reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out">
        <span class="text-[10px] tracking-widest text-white/40 uppercase font-mono mb-4 block">PORTFOLIO INSTANCE</span>
        <h1 class="text-4xl sm:text-5xl font-semibold tracking-tight text-white leading-tight font-outfit mb-4">
          ${personal.fullName}
        </h1>
        <h2 class="text-lg text-gray-400 font-light mb-8">${personal.title}</h2>
        <p class="text-gray-300 text-sm leading-relaxed max-w-xl mb-8 font-light">${bio.shortIntro}</p>
        <div class="flex flex-wrap gap-3">
          ${personal.github ? `<a href="${personal.github}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 border border-white/10 hover:border-white/30 text-white text-[10px] font-mono uppercase tracking-widest transition">GITHUB</a>` : ''}
          ${personal.linkedin ? `<a href="${personal.linkedin}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 border border-white/10 hover:border-white/30 text-white text-[10px] font-mono uppercase tracking-widest transition">LINKEDIN</a>` : ''}
          <a href="mailto:${personal.email}" class="px-4 py-2 bg-white text-black text-[10px] font-mono uppercase tracking-widest transition hover:bg-gray-200">CONTACT</a>
        </div>
      </header>

      <!-- Manifesto biography -->
      <section class="mb-24 pt-16 border-t border-white/5 reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out">
        <h3 class="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-6">MANIFESTO / PROFILE</h3>
        <p class="text-gray-400 leading-relaxed text-sm font-light max-w-2xl">${bio.aboutMe}</p>
      </section>

      <!-- Skills Grid -->
      <section id="skills" class="mb-24 pt-16 border-t border-white/5">
        <h3 class="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-8">SKILLS & CORE MATRIX</h3>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          ${skillItems}
        </div>
      </section>

      <!-- Projects Grid -->
      <section id="projects" class="mb-24 pt-16 border-t border-white/5">
        <h3 class="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-8">SELECTED WORK</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          ${projectCards}
        </div>
      </section>

      <!-- Experience Timeline -->
      <section id="experience" class="mb-32 pt-16 border-t border-white/5">
        <h3 class="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-10">CHRONOLOGY</h3>
        <div class="max-w-2xl">
          ${expItems}
        </div>
      </section>

      <!-- Footer -->
      <footer class="border-t border-white/5 pt-12 flex justify-between items-center text-[10px] text-gray-500 font-mono">
        <p>© ${new Date().getFullYear()} ${personal.fullName}.</p>
        <p class="uppercase tracking-widest">KINETIC GRID SYSTEM</p>
      </footer>
    </div>
  `;

  return wrapTemplate(personal.fullName, body, theme, `
    body {
      background-color: #030303 !important;
      color: #94a3b8 !important;
    }
  `, personal);
}

/**
 * 2. "Minimalist Atelier" Template
 * Monochromatic structural grid layouts, thin architectural lines, high-contrast layouts.
 */
export function renderMinimalistAtelier(data) {
  data = sanitizePortfolioData(data);
  const { personal, bio, projects, experience, skills, theme } = data;

  const projectCards = projects.map(p => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out border-[0.5px] border-black/10 bg-white p-6 hover:bg-neutral-50 transition-colors duration-300">
      <div class="flex justify-between items-baseline mb-3">
        <h4 class="text-sm font-semibold uppercase tracking-wider text-black">${p.title}</h4>
        ${p.link && p.link !== '#' ? `<a href="${p.link}" target="_blank" rel="noopener noreferrer" class="text-xs text-neutral-400 hover:text-black font-mono">↗</a>` : ''}
      </div>
      <p class="text-neutral-600 text-xs mb-4 leading-relaxed font-light">${p.description}</p>
      <div class="flex flex-wrap gap-1 font-mono text-[9px] text-neutral-400">
        ${p.techStack.join(' • ')}
      </div>
    </div>
  `).join('');

  const expItems = experience.map(e => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out grid grid-cols-1 md:grid-cols-4 gap-4 py-6 border-b border-neutral-100 last:border-0">
      <div class="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">${e.duration}</div>
      <div class="md:col-span-3">
        <h4 class="text-xs font-semibold text-black uppercase tracking-wider">${e.role}</h4>
        <p class="text-[10px] text-neutral-400 font-mono uppercase mt-0.5">${e.company}</p>
        <p class="text-neutral-600 text-xs leading-relaxed font-light mt-3">${e.description}</p>
      </div>
    </div>
  `).join('');

  const skillItems = skills.map(s => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out py-2.5 border-b border-neutral-100 flex justify-between text-xs font-light">
      <span class="text-neutral-800 tracking-wide">${s.name}</span>
      <span class="font-mono text-neutral-400">${s.level}%</span>
    </div>
  `).join('');

  const body = `
    <div class="max-w-4xl mx-auto px-8 py-16">
      <!-- Navbar -->
      <nav class="flex justify-between items-center py-6 border-b border-black/10 mb-20">
        <span class="font-semibold text-black text-xs uppercase tracking-widest">${personal.fullName}</span>
        <div class="flex space-x-6 text-[9px] font-mono uppercase tracking-widest text-neutral-400">
          <a href="#about" class="hover:text-black transition">About</a>
          <a href="#skills" class="hover:text-black transition">Skills</a>
          <a href="#projects" class="hover:text-black transition">Projects</a>
          <a href="#experience" class="hover:text-black transition">Archive</a>
        </div>
      </nav>

      <!-- Headings / Hero -->
      <header id="about" class="mb-24 reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out">
        <span class="text-[9px] font-mono text-neutral-400 tracking-widest uppercase mb-4 block">// STUDIO PORTFOLIO</span>
        <h1 class="text-3xl sm:text-5xl font-light tracking-tight text-black font-syne mb-6 uppercase">
          ${personal.fullName}
        </h1>
        <h2 class="text-xs font-mono uppercase tracking-widest text-neutral-500 mb-8">${personal.title}</h2>
        <div class="h-[0.5px] bg-black/10 w-full mb-8"></div>
        <p class="text-neutral-600 text-sm leading-loose max-w-xl font-light">${bio.shortIntro}</p>
      </header>

      <!-- Biography Details -->
      <section class="mb-24 reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out">
        <h3 class="text-[9px] font-mono text-neutral-400 tracking-widest uppercase mb-6">// PROFILE MANIFESTO</h3>
        <p class="text-neutral-600 text-sm leading-loose font-light max-w-2xl">${bio.aboutMe}</p>
      </section>

      <!-- Grid Columns Skills -->
      <section id="skills" class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24 pt-12 border-t border-black/10">
        <div>
          <h3 class="text-[9px] font-mono text-neutral-400 tracking-widest uppercase mb-4">// SKILLS ARCHIVE</h3>
          <p class="text-[11px] text-neutral-400 leading-relaxed font-light font-sans">
            Technical competencies, tool matrices, and structured experience benchmarks.
          </p>
        </div>
        <div class="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
          ${skillItems}
        </div>
      </section>

      <!-- Grid Projects -->
      <section id="projects" class="mb-24 pt-12 border-t border-black/10">
        <h3 class="text-[9px] font-mono text-neutral-400 tracking-widest uppercase mb-8">// SELECTED SCHEMATICS</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${projectCards}
        </div>
      </section>

      <!-- Chronology Experience -->
      <section id="experience" class="mb-24 pt-12 border-t border-black/10">
        <h3 class="text-[9px] font-mono text-neutral-400 tracking-widest uppercase mb-6">// TIMELINE</h3>
        <div class="border-t border-black/10">
          ${expItems}
        </div>
      </section>

      <!-- Footer -->
      <footer class="border-t border-black/10 pt-10 flex justify-between items-center text-[9px] font-mono text-neutral-400">
        <p>© ${new Date().getFullYear()} ${personal.fullName}.</p>
        <p>ATELIER STRUCTURAL STANDARD v1</p>
      </footer>
    </div>
  `;

  return wrapTemplate(personal.fullName, body, theme, `
    body {
      background-color: #fcfcfc !important;
      color: #333333 !important;
    }
  `, personal);
}

/**
 * 3. "Obsidian Executive" Template
 * Dark mode, heavy editorial serif typography, premium margins and luxury spacing.
 */
export function renderObsidianExecutive(data) {
  data = sanitizePortfolioData(data);
  const { personal, bio, projects, experience, skills, theme } = data;

  const projectCards = projects.map(p => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out py-8 border-b border-neutral-800/60 group hover:border-white/20 transition-colors duration-300">
      <div class="flex justify-between items-baseline mb-2">
        <h4 class="text-lg font-normal text-white font-playfair group-hover:text-neutral-300 transition duration-300">${p.title}</h4>
        ${p.link && p.link !== '#' ? `<a href="${p.link}" target="_blank" rel="noopener noreferrer" class="text-xs text-neutral-500 hover:text-white font-mono transition">LINK ↗</a>` : ''}
      </div>
      <p class="text-neutral-400 text-xs leading-relaxed font-light mb-4 max-w-2xl">${p.description}</p>
      <div class="flex flex-wrap gap-2 text-[10px] font-mono text-neutral-500">
        ${p.techStack.join(' • ')}
      </div>
    </div>
  `).join('');

  const expItems = experience.map(e => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out grid grid-cols-1 md:grid-cols-4 gap-4 py-8 border-b border-neutral-800/60 last:border-b-0">
      <div class="text-[10px] font-mono text-neutral-500 uppercase mt-1 tracking-widest">${e.duration}</div>
      <div class="md:col-span-3">
        <h4 class="text-base font-normal text-white font-playfair">${e.role}</h4>
        <p class="text-[10px] text-neutral-500 font-mono mt-0.5 uppercase tracking-wide">${e.company}</p>
        <p class="text-neutral-400 text-xs leading-relaxed font-light mt-3 max-w-xl">${e.description}</p>
      </div>
    </div>
  `).join('');

  const skillItems = skills.map(s => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out flex justify-between py-3 border-b border-neutral-800/40 text-xs">
      <span class="text-neutral-300 font-light">${s.name}</span>
      <span class="font-mono text-neutral-500">${s.level}%</span>
    </div>
  `).join('');

  const body = `
    <div class="max-w-3xl mx-auto px-8 py-20 relative z-10">
      <!-- Header -->
      <header class="mb-24 border-b border-neutral-800/60 pb-12">
        <div class="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-6">
          <div>
            <h1 class="text-3xl sm:text-4xl font-normal tracking-tight text-white font-playfair">${personal.fullName}</h1>
            <p class="text-[10px] font-mono tracking-widest text-neutral-500 uppercase mt-2">${personal.title}</p>
          </div>
          <div class="flex flex-col text-left sm:text-right text-[10px] font-mono text-neutral-500 space-y-1.5">
            <a href="mailto:${personal.email}" class="hover:text-white transition">${personal.email}</a>
            ${personal.github ? `<a href="${personal.github}" target="_blank" rel="noopener noreferrer" class="hover:text-white transition">github.com</a>` : ''}
            ${personal.linkedin ? `<a href="${personal.linkedin}" target="_blank" rel="noopener noreferrer" class="hover:text-white transition">linkedin.com</a>` : ''}
          </div>
        </div>
      </header>

      <!-- Overview -->
      <section id="about" class="mb-20 reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out">
        <h3 class="text-[9px] font-mono tracking-widest text-neutral-500 uppercase mb-6">Overview</h3>
        <p class="text-xl italic font-light text-neutral-300 leading-relaxed font-playfair mb-6">${bio.shortIntro}</p>
        <p class="text-neutral-400 text-xs leading-loose font-light">${bio.aboutMe}</p>
      </section>

      <!-- Competencies -->
      <section id="skills" class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24 pt-10 border-t border-neutral-800/60">
        <div>
          <h3 class="text-[9px] font-mono tracking-widest text-neutral-500 uppercase mb-4">Competencies</h3>
          <p class="text-[11px] text-neutral-500 leading-relaxed font-light">Structured technical domains developed over executive career cycles.</p>
        </div>
        <div class="md:col-span-2">
          ${skillItems}
        </div>
      </section>

      <!-- Works -->
      <section id="projects" class="mb-24 pt-10 border-t border-neutral-800/60">
        <h3 class="text-[9px] font-mono tracking-widest text-neutral-500 uppercase mb-4">Selected Works</h3>
        <div class="border-t border-neutral-800/60">
          ${projectCards}
        </div>
      </section>

      <!-- Timeline -->
      <section id="experience" class="mb-24 pt-10 border-t border-neutral-800/60">
        <h3 class="text-[9px] font-mono tracking-widest text-neutral-500 uppercase mb-4">Chronology</h3>
        <div>
          ${expItems}
        </div>
      </section>

      <!-- Footer -->
      <footer class="border-t border-neutral-800/60 pt-12 flex justify-between items-center text-[9px] font-mono text-neutral-500">
        <p>© ${new Date().getFullYear()} ${personal.fullName}.</p>
        <p>OBSIDIAN EXECUTIVE v2</p>
      </footer>
    </div>
  `;

  return wrapTemplate(personal.fullName, body, theme, `
    body {
      background-color: #070709 !important;
      color: #94a3b8 !important;
    }
  `, personal);
}

/**
 * 4. "Brutalist Neo" Template
 * Raw, bold monospaced typography, thick borders, heavy drop shadows, retro neon colors.
 */
export function renderBrutalistNeo(data) {
  data = sanitizePortfolioData(data);
  const { personal, bio, projects, experience, skills, theme } = data;

  const projectCards = projects.map(p => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out border-4 border-black bg-white p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all duration-200">
      <div class="flex justify-between items-start mb-4">
        <h4 class="text-lg font-black uppercase tracking-tight text-black font-space">${p.title}</h4>
        ${p.link && p.link !== '#' ? `<a href="${p.link}" target="_blank" rel="noopener noreferrer" class="text-xs font-mono font-bold border-2 border-black px-2 py-1 bg-[#a3e635] hover:bg-[#84cc16] text-black">LINK ↗</a>` : ''}
      </div>
      <p class="text-neutral-800 text-xs mb-4 leading-relaxed font-semibold font-mono">${p.description}</p>
      <div class="flex flex-wrap gap-2">
        ${p.techStack.map(t => `<span class="px-2 py-1 text-[9px] bg-black text-white font-mono uppercase">${t}</span>`).join('')}
      </div>
    </div>
  `).join('');

  const expItems = experience.map(e => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out border-2 border-black bg-white p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-6 last:mb-0">
      <div class="flex flex-col sm:flex-row sm:justify-between items-start mb-4 border-b-2 border-black pb-2">
        <div>
          <h4 class="font-extrabold text-black text-sm uppercase font-space">${e.role}</h4>
          <p class="text-neutral-700 text-xs font-bold font-mono uppercase mt-0.5">${e.company}</p>
        </div>
        <span class="text-[10px] bg-black text-[#a3e635] font-mono px-2 py-1 uppercase mt-2 sm:mt-0">${e.duration}</span>
      </div>
      <p class="text-neutral-800 text-xs leading-relaxed font-medium font-mono">${e.description}</p>
    </div>
  `).join('');

  const skillItems = skills.map(s => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out border-2 border-black bg-white p-4 font-mono font-bold text-black flex justify-between items-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
      <span class="text-xs uppercase tracking-wide">${s.name}</span>
      <span class="text-[10px] bg-black text-white px-1.5 py-0.5">${s.level}%</span>
    </div>
  `).join('');

  const body = `
    <div class="max-w-4xl mx-auto px-8 py-16">
      <!-- Navbar -->
      <nav class="flex justify-between items-center py-6 mb-24 border-b-4 border-black bg-white p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] border-4">
        <span class="font-black text-black tracking-wider uppercase text-sm font-space">${personal.fullName}</span>
        <div class="flex space-x-6 text-[10px] text-black font-mono font-bold">
          <a href="#about" class="hover:underline">About</a>
          <a href="#skills" class="hover:underline">Skills</a>
          <a href="#projects" class="hover:underline">Projects</a>
          <a href="#experience" class="hover:underline">Timeline</a>
        </div>
      </nav>

      <!-- Hero Section -->
      <header id="about" class="mb-32 reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out border-4 border-black bg-white p-8 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
        <span class="text-[10px] bg-black text-white font-mono px-2.5 py-1 uppercase tracking-widest mb-4 inline-block">RAW INSTANCE</span>
        <h1 class="text-4xl sm:text-5xl font-black tracking-tight text-black uppercase font-space mb-4 leading-none">
          ${personal.fullName}
        </h1>
        <h2 class="text-sm font-mono uppercase tracking-widest text-[#84cc16] font-bold mb-8">// ${personal.title}</h2>
        <p class="text-neutral-800 text-xs leading-relaxed max-w-xl mb-8 font-mono font-bold bg-neutral-100 p-4 border-2 border-black">${bio.shortIntro}</p>
        <div class="flex flex-wrap gap-4">
          ${personal.github ? `<a href="${personal.github}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 border-2 border-black bg-[#a3e635] hover:bg-[#84cc16] text-black text-[10px] font-mono font-black uppercase tracking-widest transition shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">GITHUB</a>` : ''}
          ${personal.linkedin ? `<a href="${personal.linkedin}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 border-2 border-black bg-[#a3e635] hover:bg-[#84cc16] text-black text-[10px] font-mono font-black uppercase tracking-widest transition shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">LINKEDIN</a>` : ''}
          <a href="mailto:${personal.email}" class="px-4 py-2 bg-black text-white text-[10px] font-mono font-black uppercase tracking-widest transition hover:bg-neutral-800 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">CONTACT</a>
        </div>
      </header>

      <!-- Manifesto -->
      <section class="mb-24 reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out border-4 border-black bg-white p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <h3 class="text-[10px] font-mono text-black font-black uppercase tracking-widest mb-6">// MANIFESTO</h3>
        <p class="text-neutral-800 leading-loose text-xs font-mono font-semibold">${bio.aboutMe}</p>
      </section>

      <!-- Skills -->
      <section id="skills" class="mb-24 border-t-4 border-black pt-16">
        <h3 class="text-[10px] font-mono text-black font-black uppercase tracking-widest mb-8">// SKILL MATRIX</h3>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          ${skillItems}
        </div>
      </section>

      <!-- Projects -->
      <section id="projects" class="mb-24 border-t-4 border-black pt-16">
        <h3 class="text-[10px] font-mono text-black font-black uppercase tracking-widest mb-8">// PROJECTS</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          ${projectCards}
        </div>
      </section>

      <!-- Experience -->
      <section id="experience" class="mb-32 border-t-4 border-black pt-16">
        <h3 class="text-[10px] font-mono text-black font-black uppercase tracking-widest mb-10">// TIMELINE</h3>
        <div class="max-w-2xl">
          ${expItems}
        </div>
      </section>

      <!-- Footer -->
      <footer class="border-t-4 border-black pt-12 flex justify-between items-center text-[10px] text-black font-mono font-bold">
        <p>© ${new Date().getFullYear()} ${personal.fullName}.</p>
        <p class="uppercase tracking-widest">BRUTALIST NEO STANDARD v1</p>
      </footer>
    </div>
  `;

  return wrapTemplate(personal.fullName, body, theme, `
    body {
      background-color: #f3f4f6 !important;
      color: #000000 !important;
      font-family: 'Space Grotesk', sans-serif !important;
    }
  `, personal);
}

/**
 * 5. "Aurora Glow" Template
 * Rich shifting fluid gradients, blur background patterns, modern card configurations.
 */
export function renderAuroraGlow(data) {
  data = sanitizePortfolioData(data);
  const { personal, bio, projects, experience, skills, theme } = data;

  const projectCards = projects.map(p => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out p-6 rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md hover:bg-white/[0.05] hover:border-white/30 transition-all duration-300">
      <div class="flex justify-between items-start mb-4">
        <h4 class="text-md font-bold text-white tracking-tight">${p.title}</h4>
        ${p.link && p.link !== '#' ? `<a href="${p.link}" target="_blank" rel="noopener noreferrer" class="text-xs text-[#38bdf8] hover:text-white transition">LINK ↗</a>` : ''}
      </div>
      <p class="text-slate-300 text-xs mb-4 leading-relaxed font-light">${p.description}</p>
      <div class="flex flex-wrap gap-1.5">
        ${p.techStack.map(t => `<span class="px-2 py-0.5 text-[9px] bg-white/5 border border-white/10 rounded-full text-slate-300 font-mono">${t}</span>`).join('')}
      </div>
    </div>
  `).join('');

  const expItems = experience.map(e => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out relative pl-8 border-l border-white/10 pb-8 last:pb-0">
      <div class="absolute left-[-3.5px] top-2 w-[7px] h-[7px] rounded-full bg-gradient-to-r from-[#38bdf8] to-[#c084fc] shadow-[0_0_10px_#38bdf8]"></div>
      <div class="flex flex-col sm:flex-row sm:justify-between items-start mb-2">
        <div>
          <h4 class="font-bold text-white text-sm tracking-wide">${e.role}</h4>
          <p class="text-slate-400 text-xs mt-0.5">${e.company}</p>
        </div>
        <span class="text-[10px] text-slate-500 font-mono mt-1 sm:mt-0">${e.duration}</span>
      </div>
      <p class="text-slate-300 text-xs leading-relaxed font-light mt-2">${e.description}</p>
    </div>
  `).join('');

  const skillItems = skills.map(s => `
    <div class="reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out border border-white/10 bg-white/[0.02] backdrop-blur-sm p-4 rounded-xl flex justify-between items-center">
      <span class="text-xs text-slate-200 font-light tracking-wide">${s.name}</span>
      <span class="text-[10px] text-[#38bdf8] font-mono">${s.level}%</span>
    </div>
  `).join('');

  const body = `
    <!-- Shifting Aurora Glow Background circles -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <div class="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#38bdf8]/10 blur-[120px] animate-pulse" style="animation-duration: 8s;"></div>
      <div class="absolute bottom-[10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-[#c084fc]/10 blur-[130px] animate-pulse" style="animation-duration: 12s;"></div>
      <div class="absolute top-[40%] left-[50%] w-[40%] h-[40%] rounded-full bg-[#fb7185]/5 blur-[150px]"></div>
    </div>

    <div class="max-w-4xl mx-auto px-8 py-16 relative z-10">
      <!-- Navbar -->
      <nav class="flex justify-between items-center py-6 mb-24 border-b border-white/10 backdrop-blur-sm">
        <span class="font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 tracking-widest uppercase text-xs">${personal.fullName}</span>
        <div class="flex space-x-6 text-[10px] text-slate-400 uppercase tracking-widest font-mono">
          <a href="#about" class="hover:text-white transition">About</a>
          <a href="#skills" class="hover:text-white transition">Skills</a>
          <a href="#projects" class="hover:text-white transition">Projects</a>
          <a href="#experience" class="hover:text-white transition">Timeline</a>
        </div>
      </nav>

      <!-- Hero Section -->
      <header id="about" class="mb-32 reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out">
        <span class="text-[9px] tracking-widest text-[#c084fc] uppercase font-mono mb-4 block">// AURORA SYSTEM INTERACTIVE</span>
        <h1 class="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight font-syne mb-6">
          ${personal.fullName}
        </h1>
        <h2 class="text-md font-mono text-transparent bg-clip-text bg-gradient-to-r from-[#38bdf8] to-[#c084fc] uppercase tracking-widest font-semibold mb-8">${personal.title}</h2>
        <p class="text-slate-300 text-sm leading-relaxed max-w-xl mb-8 font-light">${bio.shortIntro}</p>
        <div class="flex flex-wrap gap-3">
          ${personal.github ? `<a href="${personal.github}" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 rounded-full border border-white/10 hover:border-white/30 text-white text-[10px] font-mono uppercase tracking-widest transition bg-white/[0.02] backdrop-blur-sm">GITHUB</a>` : ''}
          ${personal.linkedin ? `<a href="${personal.linkedin}" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 rounded-full border border-white/10 hover:border-white/30 text-white text-[10px] font-mono uppercase tracking-widest transition bg-white/[0.02] backdrop-blur-sm">LINKEDIN</a>` : ''}
          <a href="mailto:${personal.email}" class="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#38bdf8] to-[#c084fc] hover:from-[#0ea5e9] hover:to-[#a855f7] text-white text-[10px] font-mono uppercase tracking-widest transition font-bold shadow-[0_0_15px_rgba(56,189,248,0.3)]">CONTACT</a>
        </div>
      </header>

      <!-- Manifesto -->
      <section class="mb-24 pt-16 border-t border-white/10 reveal-on-scroll opacity-0 translate-y-8 transition-all duration-1000 ease-out">
        <h3 class="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-6">Manifesto</h3>
        <p class="text-slate-300 leading-relaxed text-sm font-light max-w-2xl">${bio.aboutMe}</p>
      </section>

      <!-- Skills -->
      <section id="skills" class="mb-24 pt-16 border-t border-white/10">
        <h3 class="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-8">Skill Matrix</h3>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          ${skillItems}
        </div>
      </section>

      <!-- Projects -->
      <section id="projects" class="mb-24 pt-16 border-t border-white/10">
        <h3 class="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-8">Selected Work</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          ${projectCards}
        </div>
      </section>

      <!-- Experience -->
      <section id="experience" class="mb-32 pt-16 border-t border-white/10">
        <h3 class="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-10">Chronology</h3>
        <div class="max-w-2xl">
          ${expItems}
        </div>
      </section>

      <!-- Footer -->
      <footer class="border-t border-white/10 pt-12 flex justify-between items-center text-[9px] font-mono text-slate-500">
        <p>© ${new Date().getFullYear()} ${personal.fullName}.</p>
        <p class="uppercase tracking-widest text-[#c084fc]">AURORA SYSTEM v1</p>
      </footer>
    </div>
  `;

  return wrapTemplate(personal.fullName, body, theme, `
    body {
      background-color: #09090b !important;
      color: #cbd5e1 !important;
      font-family: 'Outfit', sans-serif !important;
    }
  `, personal);
}

/**
 * Registry mapping template keys to rendering functions
 */
export const templateWarehouse = {
  'interactive-kinetic': {
    name: 'Interactive Kinetic (Glass)',
    renderer: renderInteractiveKinetic
  },
  'minimalist-atelier': {
    name: 'Minimalist Atelier (Structural)',
    renderer: renderMinimalistAtelier
  },
  'obsidian-executive': {
    name: 'Obsidian Executive (Dark Editorial)',
    renderer: renderObsidianExecutive
  },
  'brutalist-neo': {
    name: 'Brutalist Neo (Raw/Bold)',
    renderer: renderBrutalistNeo
  },
  'aurora-glow': {
    name: 'Aurora Glow (Fluid Gradient)',
    renderer: renderAuroraGlow
  }
};
