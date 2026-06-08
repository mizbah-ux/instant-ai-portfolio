import { store } from '../state.js';
import { supabase } from '../supabase.js';
import * as THREE from 'three';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(label = 'Portfolio') {
  const base = label.includes('@') ? label.split('@')[0] : label;
  const initials = base
    .replace(/[^a-zA-Z0-9\s._-]/g, ' ')
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');

  return initials || 'AI';
}

function createAvatarDataUri(label) {
  const initials = getInitials(label);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f7e7c2"/>
          <stop offset="0.52" stop-color="#8bd3c7"/>
          <stop offset="1" stop-color="#b99457"/>
        </linearGradient>
      </defs>
      <rect width="160" height="160" rx="80" fill="#11100d"/>
      <circle cx="80" cy="80" r="70" fill="url(#g)" opacity="0.2"/>
      <text x="80" y="92" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="48" font-weight="700" fill="#f7f0df">${initials}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export class DashboardView {
  constructor() {
    this.container = null;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.animationFrameId = null;
    
    // WebGL structures
    this.professionMeshes = [];
    this.hoveredIndex = -1;
    this.activeFocusIndex = -1; // Index currently focused via sidebar hover
    
    // Spatial values
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.baseCameraPos = new THREE.Vector3(0, 0, 7.5);
    this.targetCameraPos = new THREE.Vector3(0, 0, 7.5);
    this.isZooming = false;
    
    // Handlers
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onClick = this.onClick.bind(this);
    this.onWindowResize = this.onWindowResize.bind(this);
  }

  async render() {
    const sessionEmail = store.state.user?.email || 'guest@portfolio.local';
    const safeSessionEmail = escapeHtml(sessionEmail);
    const avatarDataUri = createAvatarDataUri(sessionEmail);

    return `
      <div class="min-h-screen w-full bg-[#050504] flex flex-col md:flex-row overflow-hidden relative select-none text-[#f7f0df]">
        <div id="dashboard-intro" class="luxury-intro-curtain fixed inset-0 z-50 bg-[#050504] flex flex-col items-center justify-center px-6 text-center">
          <div class="intro-avatar-ring mb-8">
            <img src="${avatarDataUri}" alt="Profile" class="w-full h-full rounded-full object-cover bg-[#11100d]">
          </div>
          <p class="text-[10px] tracking-[0.35em] uppercase text-[#b99457] mb-3">Portflio Studio</p>
          <h2 class="text-2xl sm:text-4xl font-semibold tracking-tight text-[#f7f0df]">Preparing your dashboard</h2>
          <p class="text-sm text-[#a79d8d] mt-4 max-w-md leading-relaxed">Choose a direction, generate a refined portfolio, and export a clean site.</p>
        </div>
        
        <!-- Left Control Deck -->
        <aside id="dashboard-control-deck" class="w-full md:w-[30%] xl:w-[27%] border-r border-[#d7c29a]/10 bg-[#0d0c09]/95 flex flex-col justify-between p-6 lg:p-8 z-10 shrink-0 dashboard-enter">
          
          <!-- Top Branding and Metadata -->
          <div class="space-y-10">
            <div class="flex flex-col space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold tracking-[0.25em] text-[#f7f0df] font-sans uppercase">
                  Portfolio Studio
                </span>
                <span class="text-[9px] font-mono text-[#b99457] tracking-widest uppercase border border-[#d7c29a]/15 px-2 py-1 rounded">
                  v1.1
                </span>
              </div>
              <div class="h-px bg-[#d7c29a]/10 w-full"></div>
              <span class="text-[10px] text-[#8f8678] font-mono uppercase tracking-wider block">
                Session: <span class="text-[#e7d6b4]">${safeSessionEmail}</span>
              </span>
              <div>
                <h1 class="text-2xl font-semibold text-[#f7f0df] tracking-tight mt-4">Choose a portfolio direction</h1>
                <p class="text-sm text-[#a79d8d] leading-relaxed mt-3">Each archetype starts a tailored builder flow with relevant labels, sample content, and export-ready templates.</p>
              </div>
            </div>

            <!-- Archetype Selector List -->
            <div class="space-y-6">
              <span class="text-[10px] font-mono text-[#8f8678] tracking-widest uppercase block">Archetype Grid</span>
              
              <div id="archetype-list" class="space-y-3.5">
                <div data-index="0" class="archetype-row border border-[#d7c29a]/10 bg-white/[0.015] hover:bg-[#d7c29a]/[0.05] p-4 rounded-lg cursor-pointer transition-all duration-300">
                  <span class="text-[10px] font-mono tracking-[0.2em] text-[#8f8678] block mb-1">01 / ARCHITECT</span>
                  <h3 class="text-xs font-bold text-[#f7f0df] tracking-[0.12em] uppercase font-sans">Software Engineer</h3>
                  <p class="text-[11px] text-[#a79d8d] font-light mt-1.5 leading-relaxed">System architecture, dynamic data pipelines, and core APIs.</p>
                </div>
                <div data-index="1" class="archetype-row border border-[#d7c29a]/10 bg-white/[0.015] hover:bg-[#d7c29a]/[0.05] p-4 rounded-lg cursor-pointer transition-all duration-300">
                  <span class="text-[10px] font-mono tracking-[0.2em] text-[#8f8678] block mb-1">02 / DESIGNER</span>
                  <h3 class="text-xs font-bold text-[#f7f0df] tracking-[0.12em] uppercase font-sans">UI/UX Designer</h3>
                  <p class="text-[11px] text-[#a79d8d] font-light mt-1.5 leading-relaxed">Visual grids, elegant components, and user journeys.</p>
                </div>
                <div data-index="2" class="archetype-row border border-[#d7c29a]/10 bg-white/[0.015] hover:bg-[#d7c29a]/[0.05] p-4 rounded-lg cursor-pointer transition-all duration-300">
                  <span class="text-[10px] font-mono tracking-[0.2em] text-[#8f8678] block mb-1">03 / MANAGER</span>
                  <h3 class="text-xs font-bold text-[#f7f0df] tracking-[0.12em] uppercase font-sans">Product Manager</h3>
                  <p class="text-[11px] text-[#a79d8d] font-light mt-1.5 leading-relaxed">Operational blueprints, roadmaps, and feature optimization.</p>
                </div>
                <div data-index="3" class="archetype-row border border-[#d7c29a]/10 bg-white/[0.015] hover:bg-[#d7c29a]/[0.05] p-4 rounded-lg cursor-pointer transition-all duration-300">
                  <span class="text-[10px] font-mono tracking-[0.2em] text-[#8f8678] block mb-1">04 / SCIENTIST</span>
                  <h3 class="text-xs font-bold text-[#f7f0df] tracking-[0.12em] uppercase font-sans">Data Scientist</h3>
                  <p class="text-[11px] text-[#a79d8d] font-light mt-1.5 leading-relaxed">Machine learning models, analytical pipelines, and statistical insights.</p>
                </div>
                <div data-index="4" class="archetype-row border border-[#d7c29a]/10 bg-white/[0.015] hover:bg-[#d7c29a]/[0.05] p-4 rounded-lg cursor-pointer transition-all duration-300">
                  <span class="text-[10px] font-mono tracking-[0.2em] text-[#8f8678] block mb-1">05 / STRATEGIST</span>
                  <h3 class="text-xs font-bold text-[#f7f0df] tracking-[0.12em] uppercase font-sans">Growth Marketer</h3>
                  <p class="text-[11px] text-[#a79d8d] font-light mt-1.5 leading-relaxed">User acquisition, conversion tracking, and campaign optimization.</p>
                </div>
                <div data-index="5" class="archetype-row border border-[#d7c29a]/10 bg-white/[0.015] hover:bg-[#d7c29a]/[0.05] p-4 rounded-lg cursor-pointer transition-all duration-300">
                  <span class="text-[10px] font-mono tracking-[0.2em] text-[#8f8678] block mb-1">06 / CREATIVE</span>
                  <h3 class="text-xs font-bold text-[#f7f0df] tracking-[0.12em] uppercase font-sans">Content Writer</h3>
                  <p class="text-[11px] text-[#a79d8d] font-light mt-1.5 leading-relaxed">Technical copywriting, SEO articles, and brand storytelling.</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer Metadata -->
          <div class="space-y-4 pt-6 border-t border-[#d7c29a]/10">
            <p class="text-[10px] text-[#8f8678] font-mono uppercase tracking-widest">
              Refinement stage ready. Select archetype to deploy.
            </p>
            <button id="dashboard-logout-btn" class="w-full text-center text-[10px] font-mono text-[#a79d8d] hover:text-[#f7f0df] py-2.5 border border-[#d7c29a]/15 rounded-md uppercase tracking-widest hover:bg-[#d7c29a]/[0.06] transition">
              Sign Out Session
            </button>
          </div>
        </aside>

        <!-- Right 3D Viewport (75% Screen Width) -->
        <div class="flex-grow min-h-[440px] md:min-h-screen relative z-0 dashboard-enter">
          <div id="canvas-container" class="absolute inset-0 bg-[#050504]"></div>
          
          <!-- Subtle Blueprint Vector Grid Overlay -->
          <div class="absolute inset-0 pointer-events-none z-10 opacity-[0.2] transition-opacity duration-500" style="background-image: linear-gradient(to right, rgba(215,194,154,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(215,194,154,0.055) 1px, transparent 1px); background-size: 44px 44px;"></div>
        </div>

      </div>
    `;
  }

  init() {
    this.container = document.getElementById('canvas-container');
    const logoutBtn = document.getElementById('dashboard-logout-btn');
    
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        const { error } = await supabase.auth.signOut();
        if (!error) {
          store.set('user', null);
          store.set('session', null);
          window.location.hash = '#/auth';
        }
      });
    }

    // Set up WebGL stages
    this.setupThree();
    this.createLights();
    this.createProfessionObjects();
    this.animate();

    // Bind DOM Selector Deck
    this.bindSidebarControls();

    // Attach listeners
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('click', this.onClick);
    window.addEventListener('resize', this.onWindowResize);
  }

  setupThree() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || Math.max(window.innerHeight, 440);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050504, 0.08);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.copy(this.baseCameraPos);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x050504, 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    
    this.container.appendChild(this.renderer.domElement);
  }

  createLights() {
    // Stage Lighting: Decolored Spotlight & Ambient reflections
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(ambientLight);

    const spotlight1 = new THREE.SpotLight(0xffffff, 15.0);
    spotlight1.position.set(2, 6, 4);
    spotlight1.angle = Math.PI / 6;
    spotlight1.penumbra = 0.8;
    spotlight1.decay = 1.0;
    spotlight1.distance = 20;
    this.scene.add(spotlight1);

    const spotlight2 = new THREE.SpotLight(0xffffff, 8.0);
    spotlight2.position.set(-2, -6, 4);
    spotlight2.angle = Math.PI / 4;
    spotlight2.penumbra = 0.5;
    spotlight2.decay = 1.0;
    spotlight2.distance = 20;
    this.scene.add(spotlight2);

    // Subtle back highlighting light
    const pointLight = new THREE.PointLight(0xffffff, 1.2, 10);
    pointLight.position.set(0, 0, -2);
    this.scene.add(pointLight);
  }

  createProfessionObjects() {
    // Sized & spaced to prevent overlap in 75% width canvas viewport
    const professions = [
      {
        id: 'software-engineer',
        geometry: new THREE.BoxGeometry(0.8, 0.8, 0.8),
        position: new THREE.Vector3(-3.5, 0, 0),
        pulseSpeed: 1.1,
        rotSpeed: new THREE.Vector3(0.08, 0.12, 0.04)
      },
      {
        id: 'uiux-designer',
        geometry: new THREE.IcosahedronGeometry(0.64, 1),
        position: new THREE.Vector3(-2.1, 0, 0),
        pulseSpeed: 1.5,
        rotSpeed: new THREE.Vector3(0.05, 0.1, 0.12)
      },
      {
        id: 'product-manager',
        geometry: new THREE.OctahedronGeometry(0.68, 0),
        position: new THREE.Vector3(-0.7, 0, 0),
        pulseSpeed: 0.9,
        rotSpeed: new THREE.Vector3(0.12, 0.06, 0.08)
      },
      {
        id: 'data-scientist',
        geometry: new THREE.ConeGeometry(0.5, 0.82, 5),
        position: new THREE.Vector3(0.7, 0, 0),
        pulseSpeed: 1.3,
        rotSpeed: new THREE.Vector3(0.06, 0.08, 0.14)
      },
      {
        id: 'growth-marketer',
        geometry: new THREE.CylinderGeometry(0.35, 0.35, 0.8, 6),
        position: new THREE.Vector3(2.1, 0, 0),
        pulseSpeed: 1.0,
        rotSpeed: new THREE.Vector3(0.1, 0.05, 0.1)
      },
      {
        id: 'content-writer',
        geometry: new THREE.TorusGeometry(0.32, 0.14, 8, 24),
        position: new THREE.Vector3(3.5, 0, 0),
        pulseSpeed: 1.2,
        rotSpeed: new THREE.Vector3(0.07, 0.11, 0.06)
      }
    ];

    professions.forEach((prof, idx) => {
      // Advanced Flawless Crystal Physical Material
      const material = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, // Flawless transparent crystal
        roughness: 0.05,
        metalness: 0.05,
        transmission: 0.95, // High translucency transparency
        thickness: 1.5, // Heavy mineral glass thickness refractiveness
        transparent: true,
        opacity: 0.95,
        ior: 1.52, // Standard glass IOR
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        side: THREE.DoubleSide
      });

      const mesh = new THREE.Mesh(prof.geometry, material);
      mesh.position.copy(prof.position);
      
      mesh.userData = {
        id: prof.id,
        index: idx,
        baseScale: new THREE.Vector3(1, 1, 1),
        targetScale: new THREE.Vector3(1, 1, 1),
        rotSpeed: prof.rotSpeed,
        pulseSpeed: prof.pulseSpeed,
        initialY: prof.position.y
      };

      this.scene.add(mesh);
      this.professionMeshes.push(mesh);
    });
  }

  bindSidebarControls() {
    const rows = document.querySelectorAll('.archetype-row');
    rows.forEach(row => {
      const idx = parseInt(row.dataset.index);

      // Hover triggers camera alignment adjustments
      row.addEventListener('mouseenter', () => {
        this.activeFocusIndex = idx;
        row.classList.add('border-white/20', 'bg-white/[0.04]', 'scale-[1.01]');
        
        // Target Camera to zoom towards hovered shape
        const xPositions = [-3.5, -2.1, -0.7, 0.7, 2.1, 3.5];
        if (idx >= 0 && idx < xPositions.length) {
          this.targetCameraPos.set(xPositions[idx], 0, 3.8);
        }
      });

      row.addEventListener('mouseleave', () => {
        this.activeFocusIndex = -1;
        row.classList.remove('border-white/20', 'bg-white/[0.04]', 'scale-[1.01]');
        
        // Reset target position
        this.targetCameraPos.copy(this.baseCameraPos);
      });

      // Click launches zoom transition
      row.addEventListener('click', () => {
        this.triggerZoomTransition(idx);
      });
    });
  }

  onMouseMove(e) {
    if (this.isZooming) return;

    // Highly restricted deliberate luxury parallax calculations
    // Only shifts if we aren't focused on a specific sidebar row
    if (this.activeFocusIndex === -1) {
      const widthHalf = window.innerWidth / 2;
      const heightHalf = window.innerHeight / 2;
      const ndcX = (e.clientX - widthHalf) / widthHalf;
      const ndcY = -(e.clientY - heightHalf) / heightHalf;

      // Small range bounds
      this.targetCameraPos.x = ndcX * 0.4;
      this.targetCameraPos.y = ndcY * 0.3;
    }
  }

  onClick(e) {
    if (this.isZooming || !this.renderer) return;

    // Check if clicked inside right canvas panel
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      return;
    }

    // Normalise coordinates within right 75% canvas space
    const canvasX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const canvasY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(new THREE.Vector2(canvasX, canvasY), this.camera);
    const intersects = this.raycaster.intersectObjects(this.professionMeshes);

    if (intersects.length > 0) {
      const clickedMesh = intersects[0].object;
      this.triggerZoomTransition(clickedMesh.userData.index);
    }
  }

  triggerZoomTransition(index) {
    const mesh = this.professionMeshes[index];
    if (!mesh) return;

    this.isZooming = true;
    
    // Save selection
    store.set('selectedProfession', mesh.userData.id);

    // Zoom camera directly into the crystal shape
    const zoomTarget = new THREE.Vector3().copy(mesh.position);
    zoomTarget.z += 1.0; // Extremely close focus

    const animateZoom = () => {
      if (!this.camera) return;
      
      this.camera.position.lerp(zoomTarget, 0.08);
      mesh.scale.lerp(new THREE.Vector3(1.8, 1.8, 1.8), 0.08);
      
      // Fade Control Deck Sidebar
      const sidebar = document.getElementById('dashboard-control-deck');
      if (sidebar) {
        sidebar.style.opacity = parseFloat(sidebar.style.opacity || '1') * 0.8;
      }

      const dist = this.camera.position.distanceTo(zoomTarget);
      if (dist < 0.04) {
        cancelAnimationFrame(this.animationFrameId);
        window.location.hash = '#/builder';
      } else {
        this.animationFrameId = requestAnimationFrame(animateZoom);
      }
    };

    cancelAnimationFrame(this.animationFrameId);
    animateZoom();
  }

  onWindowResize() {
    if (!this.camera || !this.renderer || !this.container) return;

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || Math.max(window.innerHeight, 440);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  animate(time = 0) {
    if (this.isZooming) return;

    this.animationFrameId = requestAnimationFrame((t) => this.animate(t));

    // Update meshes position floating, rotation, and scales
    this.professionMeshes.forEach((mesh, idx) => {
      // Very slow luxury float animation
      const bounce = Math.sin(time * 0.0006 * mesh.userData.pulseSpeed) * 0.08;
      mesh.position.y = mesh.userData.initialY + bounce;

      // Slow rotation
      mesh.rotation.x += mesh.userData.rotSpeed.x * 0.008;
      mesh.rotation.y += mesh.userData.rotSpeed.y * 0.008;

      // Scale calculations
      if (idx === this.activeFocusIndex) {
        mesh.userData.targetScale.set(1.15, 1.15, 1.15);
        mesh.material.opacity = 1.0;
        mesh.material.emissive = new THREE.Color(0xffffff).multiplyScalar(0.04);
      } else {
        mesh.userData.targetScale.set(1.0, 1.0, 1.0);
        mesh.material.opacity = 0.95;
        mesh.material.emissive.set(0x000000);
      }

      mesh.scale.lerp(mesh.userData.targetScale, 0.08);
    });

    // Camera transitions smoothly towards target position
    this.camera.position.lerp(this.targetCameraPos, 0.06);

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    console.log('Destroying 3D dashboard canvas and disposing WebGL memory resources.');
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('click', this.onClick);
    window.removeEventListener('resize', this.onWindowResize);

    if (this.scene) {
      this.professionMeshes.forEach(mesh => {
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach(m => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
        this.scene.remove(mesh);
      });
      
      this.scene.traverse((obj) => {
        if (obj instanceof THREE.Light) {
          if (obj.shadow && obj.shadow.map) {
            obj.shadow.map.dispose();
          }
        }
      });
    }

    if (this.renderer) {
      this.renderer.dispose();
      const dom = this.renderer.domElement;
      if (dom && dom.parentNode) {
        dom.parentNode.removeChild(dom);
      }
    }

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.professionMeshes = [];
    this.container = null;
  }
}
