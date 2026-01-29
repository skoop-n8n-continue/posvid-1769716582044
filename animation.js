// ========================================
// GLOBAL VARIABLES
// ========================================
let PRODUCTS = [];
const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;

// ========================================
// LOAD PRODUCTS FROM JSON
// ========================================
async function loadProducts() {
  try {
    const response = await fetch('./products.json');
    const data = await response.json();
    PRODUCTS = data.products || [];
    console.log(`✓ Loaded ${PRODUCTS.length} products`);
    initializeScene();
  } catch (error) {
    console.error('Failed to load products.json:', error);
    // Fallback for testing
    PRODUCTS = [];
    initializeScene();
  }
}

// ========================================
// DYNAMIC LAYOUT CALCULATION
// ========================================
function calculateLayout(productCount) {
  const margins = { x: CANVAS_WIDTH * 0.08, y: CANVAS_HEIGHT * 0.12 };
  const usableWidth = CANVAS_WIDTH - (margins.x * 2);
  const usableHeight = CANVAS_HEIGHT - (margins.y * 2);
  
  // Size multiplier based on count (fewer = larger)
  const sizeMultiplier = Math.max(0.2, Math.min(0.65, 1.2 / Math.sqrt(productCount)));
  
  // Pre-calculated elegant layouts for common counts
  const layouts = {
    1: [{x: 960, y: 540}],  // Center
    2: [{x: 640, y: 540}, {x: 1280, y: 540}],  // Side by side
    3: [{x: 480, y: 540}, {x: 960, y: 540}, {x: 1440, y: 540}],  // Three across
    4: [{x: 580, y: 380}, {x: 1340, y: 380}, {x: 580, y: 700}, {x: 1340, y: 700}],  // 2x2
    5: [{x: 440, y: 340}, {x: 960, y: 340}, {x: 1480, y: 340},
        {x: 700, y: 740}, {x: 1220, y: 740}],  // 3 top, 2 bottom
    6: [{x: 400, y: 340}, {x: 960, y: 340}, {x: 1520, y: 340},
        {x: 400, y: 740}, {x: 960, y: 740}, {x: 1520, y: 740}]  // 3x2 grid
  };
  
  if (layouts[productCount]) {
    return layouts[productCount];
  }
  
  // Generate flowing grid for larger counts
  const cols = Math.ceil(Math.sqrt(productCount * 1.5));
  const rows = Math.ceil(productCount / cols);
  const hSpacing = usableWidth / (cols + 1);
  const vSpacing = usableHeight / (rows + 1);
  
  const positions = [];
  for (let i = 0; i < productCount; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    
    // Add subtle wave offset for organic feel
    const waveOffset = Math.sin(col * 0.5) * 15;
    
    positions.push({
      x: margins.x + hSpacing * (col + 1),
      y: margins.y + vSpacing * (row + 1) + waveOffset
    });
  }
  
  return positions;
}

// ========================================
// RENDER PRODUCTS INTO DOM
// ========================================
function renderProducts() {
  const container = document.getElementById('products-container');
  const positions = calculateLayout(PRODUCTS.length);
  
  PRODUCTS.forEach((product, index) => {
    const pos = positions[index];
    
    const productEl = document.createElement('div');
    productEl.className = 'product';
    productEl.dataset.index = index;
    
    // Center on calculated position
    productEl.style.left = `${pos.x - 140}px`;
    productEl.style.top = `${pos.y - 180}px`;
    
    productEl.innerHTML = `
      <div class="product-card">
        <img class="product-image" src="${product.image_url}" alt="${product.name}">
        <h2 class="product-name">${product.name}</h2>
        <div class="product-price">${product.price}</div>
        <div class="product-meta">${product.meta || ''}</div>
      </div>
    `;
    
    container.appendChild(productEl);
  });
  
  console.log(`✓ Rendered ${PRODUCTS.length} products`);
}

// ========================================
// GSAP ANIMATIONS
// ========================================
function animateScene() {
  // Register GSAP plugins
  gsap.registerPlugin(MotionPathPlugin);
  
  // Main timeline
  const tl = gsap.timeline({
    defaults: {
      ease: 'power2.out'
    }
  });
  
  const productCount = PRODUCTS.length;
  
  // ========================================
  // PHASE 1: ENTRANCE (0-3 seconds)
  // ========================================
  
  // Background gentle fade and zoom
  tl.fromTo('#background', 
    {
      opacity: 0,
      scale: 1.08
    },
    {
      opacity: 1,
      scale: 1,
      duration: 2,
      ease: 'sine.out'
    }, 0
  );
  
  // Water ripples appear
  tl.fromTo('.water-ripple',
    {
      opacity: 0,
      scale: 0.8
    },
    {
      opacity: 0.4,
      scale: 1,
      duration: 1.5,
      stagger: 0.3,
      ease: 'sine.inOut'
    }, 0.5
  );
  
  // Foliage layers slide in gently
  tl.to('.foliage-top',
    {
      opacity: 0.85,
      y: 0,
      duration: 1.8,
      ease: 'power2.out'
    }, 0.8
  );
  
  tl.to('.foliage-bottom',
    {
      opacity: 0.85,
      y: 0,
      duration: 1.8,
      ease: 'power2.out'
    }, 0.9
  );
  
  // Decorative leaves fade in
  tl.to('.leaf-accent',
    {
      opacity: 0.6,
      duration: 1.2,
      stagger: 0.2,
      ease: 'sine.inOut'
    }, 1.2
  );
  
  // Bamboo divider
  tl.to('.bamboo-divider',
    {
      opacity: 0.3,
      duration: 1,
      ease: 'sine.inOut'
    }, 1.5
  );
  
  // ========================================
  // PHASE 2: PRODUCTS ENTRANCE (2-4 seconds)
  // Products float in like water flow
  // ========================================
  
  const staggerDelay = Math.max(0.08, Math.min(0.18, 1.8 / Math.max(productCount, 1)));
  
  tl.to('.product',
    {
      opacity: 1,
      x: 0,
      duration: 1.2,
      stagger: {
        each: staggerDelay,
        from: 'start',
        ease: 'sine.inOut'
      },
      ease: 'power2.out'
    }, 2
  );
  
  // Water particles float in
  tl.to('.particle',
    {
      opacity: 0.5,
      duration: 1,
      stagger: {
        each: 0.15,
        from: 'random'
      },
      ease: 'sine.inOut'
    }, 2.3
  );
  
  // ========================================
  // PHASE 3: IDLE ANIMATIONS (4+ seconds)
  // Continuous gentle motion
  // ========================================
  
  // Products gentle floating (water-like bob)
  tl.to('.product',
    {
      y: '+=12',
      duration: 3.5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
      stagger: {
        each: 0.15,
        from: 'random',
        repeat: -1
      }
    }, 4
  );
  
  // Water ripples pulsing
  tl.to('.water-ripple',
    {
      scale: 1.15,
      opacity: 0.5,
      duration: 4,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
      stagger: {
        each: 1.2,
        repeat: -1
      }
    }, 4
  );
  
  // Water particles gentle drift
  tl.to('.p1',
    {
      x: '+=30',
      y: '+=20',
      duration: 6,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    }, 4
  );
  
  tl.to('.p2',
    {
      x: '-=25',
      y: '+=15',
      duration: 7,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    }, 4.2
  );
  
  tl.to('.p3',
    {
      x: '+=20',
      y: '-=25',
      duration: 6.5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    }, 4.4
  );
  
  tl.to('.p4',
    {
      x: '-=30',
      y: '+=18',
      duration: 7.5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    }, 4.6
  );
  
  tl.to('.p5',
    {
      x: '+=22',
      y: '+=28',
      duration: 6.8,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    }, 4.8
  );
  
  // Foliage subtle sway
  tl.to('.foliage-top',
    {
      x: '+=8',
      duration: 5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    }, 4.5
  );
  
  tl.to('.foliage-bottom',
    {
      x: '-=8',
      duration: 5.5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    }, 4.7
  );
  
  // Leaf accents gentle rotation
  tl.to('.leaf-left',
    {
      rotation: '+=5',
      duration: 4.5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    }, 5
  );
  
  tl.to('.leaf-right',
    {
      rotation: '-=5',
      duration: 5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    }, 5.2
  );
  
  // Background subtle breathing
  tl.to('#background',
    {
      scale: 1.03,
      duration: 8,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    }, 5
  );
  
  console.log(`✓ Animation initialized for ${productCount} products`);
  console.log('✓ Duration: 10+ seconds (looping idle animations)');
}

// ========================================
// INITIALIZE SCENE
// ========================================
function initializeScene() {
  if (PRODUCTS.length === 0) {
    console.warn('⚠ No products loaded - rendering empty scene for testing');
  }
  
  renderProducts();
  animateScene();
  
  console.log('✓ Zen Garden Scene Initialized');
}

// ========================================
// START ON DOM READY
// ========================================
window.addEventListener('DOMContentLoaded', loadProducts);
