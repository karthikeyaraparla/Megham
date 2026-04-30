/* ═══════════════════════════════════════════════════
   MEGHAM — Fine Artisan Chocolate
   script.js  —  Three.js · GSAP · ScrollTrigger
═══════════════════════════════════════════════════ */

'use strict';

/* ── Register GSAP Plugin ────────────────────────── */
gsap.registerPlugin(ScrollTrigger);

/* ── Utility: clamp ──────────────────────────────── */
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* ═══════════════════════════════════════════════════
   1. PAGE LOADER
═══════════════════════════════════════════════════ */
function initLoader() {
    const loader = document.createElement('div');
    loader.className = 'page-loader';
    loader.innerHTML = '<span class="loader-text">MEGHAM</span>';
    document.body.appendChild(loader);

    // Animate out once DOM is fully ready
    window.addEventListener('load', () => {
        gsap.to(loader, {
            opacity: 0,
            duration: 1,
            delay: 0.4,
            ease: 'power2.inOut',
            onComplete: () => {
                loader.remove();
                animateHeroEntrance();
            }
        });
    });
}

/* ═══════════════════════════════════════════════════
   2. CUSTOM CURSOR (Cocoa Bean Shape)
═══════════════════════════════════════════════════ */
function initCursor() {
    const cursor = document.getElementById('cursor');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let curX   = mouseX;
    let curY   = mouseY;

    // Capture raw mouse position
    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Smooth lag using linear interpolation in RAF
    function loop() {
        // lerp factor — higher = faster response
        const lerp = 0.5;
        curX += (mouseX - curX) * lerp;
        curY += (mouseY - curY) * lerp;
        cursor.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%)`;
        requestAnimationFrame(loop);
    }
    loop();

    // Scale up on interactive elements
    const interactables = document.querySelectorAll('button, a, .product-card');
    interactables.forEach(el => {
        el.addEventListener('mouseenter', () => gsap.to(cursor, { scale: 1.6, duration: 0.3 }));
        el.addEventListener('mouseleave', () => gsap.to(cursor, { scale: 1,   duration: 0.3 }));
    });

    // Hide when leaving window
    document.addEventListener('mouseleave', () => gsap.to(cursor, { opacity: 0, duration: 0.2 }));
    document.addEventListener('mouseenter', () => gsap.to(cursor, { opacity: 1, duration: 0.2 }));
}

/* ═══════════════════════════════════════════════════
   3. NAVIGATION — scroll state + mobile menu
═══════════════════════════════════════════════════ */
function initNav() {
    const nav    = document.getElementById('nav');
    const burger = document.getElementById('navBurger');
    const links  = document.querySelector('.nav-links');

    // Scrolled state (background blur)
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });

    // Mobile toggle
    burger.addEventListener('click', () => {
        const open = links.style.display === 'flex';
        links.style.display = open ? '' : 'flex';
        links.style.flexDirection = 'column';
        links.style.position = 'fixed';
        links.style.top = 'var(--nav-h)';
        links.style.left = '0';
        links.style.right = '0';
        links.style.background = 'var(--bg-glass)';
        links.style.backdropFilter = 'blur(20px)';
        links.style.padding = '2rem';
        links.style.gap = '1.5rem';
    });
}

/* ═══════════════════════════════════════════════════
   4. THEME TOGGLE (Dark / Light)
═══════════════════════════════════════════════════ */
function initTheme() {
    const btn  = document.getElementById('themeToggle');
    const root = document.documentElement;

    btn.addEventListener('click', () => {
        const isDark = root.dataset.theme === 'dark';
        root.dataset.theme = isDark ? 'light' : 'dark';

        // Notify Three.js scenes to update material colors
        document.dispatchEvent(new CustomEvent('themeChange', {
            detail: { theme: root.dataset.theme }
        }));
    });
}

/* ═══════════════════════════════════════════════════
   5. HERO ENTRANCE ANIMATION (GSAP)
═══════════════════════════════════════════════════ */
function animateHeroEntrance() {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.to('.hero-eyebrow',   { opacity: 1, y: 0, duration: 0.8 }, 0.1)
      .to('.hero-line',      { opacity: 1, y: 0,  duration: 1, stagger: 0.12 }, 0.3)
      .to('.hero-sub',       { opacity: 1, y: 0,  duration: 0.8 }, 0.9)
      .to('.hero-cta',       { opacity: 1, y: 0,  duration: 0.8 }, 1.1)
      .to('.hero-scroll',    { opacity: 1,         duration: 0.8 }, 1.4);
}

/* ═══════════════════════════════════════════════════
   6. THREE.JS — SHARED HELPERS
═══════════════════════════════════════════════════ */

// Returns a dark chocolate MeshStandardMaterial
function chocolateMaterial(dark = true) {
    return new THREE.MeshStandardMaterial({
        color:     dark ? 0x2E1406 : 0x7A3A10,
        roughness: 0.35,
        metalness: 0.08,
        envMapIntensity: 0.6,
    });
}

// Adds ambient + directional + point lights to a scene
function setupLights(scene, { goldStrength = 1.2, shadowOn = false } = {}) {
    const ambient = new THREE.AmbientLight(0xffeedd, 0.4);
    scene.add(ambient);

    const dir = new THREE.DirectionalLight(0xfff5e0, goldStrength);
    dir.position.set(5, 8, 5);
    if (shadowOn) {
        dir.castShadow = true;
        dir.shadow.mapSize.set(1024, 1024);
        dir.shadow.bias = -0.001;
    }
    scene.add(dir);

    const rim = new THREE.DirectionalLight(0xC9A557, 0.6);
    rim.position.set(-6, 2, -4);
    scene.add(rim);

    const fill = new THREE.PointLight(0x5c2e10, 0.5, 20);
    fill.position.set(0, -3, 3);
    scene.add(fill);
}

/* ═══════════════════════════════════════════════════
   7. HERO THREE.JS SCENE — Rotating Chocolate Bar
═══════════════════════════════════════════════════ */
function initHeroScene() {
    const canvas   = document.getElementById('hero-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;

    const scene  = new THREE.Scene();
    scene.fog    = new THREE.FogExp2(0x0A0604, 0.06);

    const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 8);

    setupLights(scene, { goldStrength: 1.4, shadowOn: true });

    /* ── Build Procedural Chocolate Bar ── */
    const barGroup = new THREE.Group();
    scene.add(barGroup);

    const COLS = 4, ROWS = 3;
    const PW = 0.52, PH = 0.22, PD = 0.45;
    const GAP = 0.04;
    const mat = chocolateMaterial(true);

    // Rounded box helper (r128 compatible — we fake rounding with box + bevel)
    function createPiece() {
        const geo = new THREE.BoxGeometry(PW, PH, PD);
        return new THREE.Mesh(geo, mat);
    }

    // Arrange pieces into a grid forming a whole bar
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const piece = createPiece();
            piece.position.set(
                (c - (COLS - 1) / 2) * (PW + GAP),
                0,
                (r - (ROWS - 1) / 2) * (PD + GAP)
            );
            piece.castShadow = true;
            barGroup.add(piece);
        }
    }

    // Wrapper "sides" for visual thickness
    const sideGeo = new THREE.BoxGeometry(
        COLS * (PW + GAP) + 0.05,
        PH * 0.4,
        ROWS * (PD + GAP) + 0.05
    );
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x1a0802, roughness: 0.5 });
    const sideTop = new THREE.Mesh(sideGeo, sideMat);
    sideTop.position.y = PH / 2 + 0.05;
    barGroup.add(sideTop);

    // Gold foil wrap at the bottom
    const foilGeo = new THREE.BoxGeometry(
        COLS * (PW + GAP) + 0.1,
        0.04,
        ROWS * (PD + GAP) + 0.1
    );
    const foilMat = new THREE.MeshStandardMaterial({
        color: 0xC9A557, roughness: 0.1, metalness: 0.9
    });
    const foil = new THREE.Mesh(foilGeo, foilMat);
    foil.position.y = -PH / 2 - 0.02;
    barGroup.add(foil);

    /* ── Floating particles (cocoa dust) ── */
    const dustCount = 120;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
        dustPositions[i * 3]     = (Math.random() - 0.5) * 14;
        dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    const dustGeo  = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat  = new THREE.PointsMaterial({ color: 0xC9A557, size: 0.04, sizeAttenuation: true, opacity: 0.5, transparent: true });
    const dust     = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    /* ── Mouse Parallax state ── */
    let targetRotX = 0, targetRotY = 0;
    let currentRotX = 0, currentRotY = 0;

    document.addEventListener('mousemove', e => {
        targetRotY = ((e.clientX / window.innerWidth)  - 0.5) * 0.8;
        targetRotX = ((e.clientY / window.innerHeight) - 0.5) * -0.5;
    });

    /* ── Theme reactivity ── */
    document.addEventListener('themeChange', e => {
        const light = e.detail.theme === 'light';
        mat.color.setHex(light ? 0x5C2E10 : 0x2E1406);
        scene.fog.color.setHex(light ? 0xFAF3E8 : 0x0A0604);
        scene.fog.density = light ? 0.03 : 0.06;
        renderer.setClearColor(light ? 0xFAF3E8 : 0x000000, 0);
    });

    /* ── Resize ── */
    function onResize() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    /* ── Render loop ── */
    let t = 0;
    function animate() {
        requestAnimationFrame(animate);
        t += 0.008;

        // Smooth parallax
        currentRotX += (targetRotX - currentRotX) * 0.05;
        currentRotY += (targetRotY - currentRotY) * 0.05;

        // Slow base rotation + floating bob
        barGroup.rotation.y = t * 0.3 + currentRotY;
        barGroup.rotation.x = Math.sin(t * 0.4) * 0.12 + currentRotX;
        barGroup.position.y = Math.sin(t * 0.6) * 0.18;

        // Drift dust
        dust.rotation.y = t * 0.04;
        dust.rotation.x = t * 0.02;

        renderer.render(scene, camera);
    }
    animate();
}

/* ═══════════════════════════════════════════════════
   8. BREAK THREE.JS SCENE — Scroll-Driven Snap
═══════════════════════════════════════════════════ */
function initBreakScene() {
    const canvas   = document.getElementById('break-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.set(0, 2, 10);
    camera.lookAt(0, 0, 0);

    setupLights(scene, { goldStrength: 1.6 });

    /* ── Build Breakable Bar ── */
    const COLS = 5, ROWS = 3;
    const PW = 0.6, PH = 0.26, PD = 0.5;
    const GAP = 0.045;
    const pieces = [];

    const baseMat = new THREE.MeshStandardMaterial({ color: 0x3D1C08, roughness: 0.3, metalness: 0.1 });
    const snapMat = new THREE.MeshStandardMaterial({ color: 0x4A2510, roughness: 0.5, metalness: 0.0 }); // snap face

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            // Create multi-material piece (top = polished, snap face = rougher)
            const geo = new THREE.BoxGeometry(PW, PH, PD);
            const mesh = new THREE.Mesh(geo, [
                snapMat, snapMat,   // right/left
                baseMat, baseMat,   // top/bottom
                snapMat, snapMat    // front/back
            ]);

            mesh.position.set(
                (c - (COLS - 1) / 2) * (PW + GAP),
                0,
                (r - (ROWS - 1) / 2) * (PD + GAP)
            );
            mesh.castShadow = true;

            // Store original + shatter target positions
            mesh.userData.origPos = mesh.position.clone();
            mesh.userData.origRot = new THREE.Euler(0, 0, 0);
            mesh.userData.shatterPos = new THREE.Vector3(
                mesh.position.x + (Math.random() - 0.5) * 7,
                mesh.position.y + (Math.random() * 4 + 1),
                mesh.position.z + (Math.random() - 0.5) * 5
            );
            mesh.userData.shatterRot = new THREE.Euler(
                (Math.random() - 0.5) * Math.PI * 3,
                (Math.random() - 0.5) * Math.PI * 3,
                (Math.random() - 0.5) * Math.PI * 3
            );

            scene.add(mesh);
            pieces.push(mesh);
        }
    }

    /* ── Shadow plane ── */
    const planeGeo = new THREE.PlaneGeometry(20, 20);
    const planeMat = new THREE.ShadowMaterial({ opacity: 0.3 });
    const plane    = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y  = -PH / 2 - 0.01;
    plane.receiveShadow = true;
    scene.add(plane);

    /* ── GSAP ScrollTrigger: Break on scroll ── */
    let breakProgress = 0;  // 0 = whole bar, 1 = fully broken

    ScrollTrigger.create({
        trigger: '#craft',
        start: 'top 60%',
        end: 'bottom 20%',
        scrub: 1.5,
        onUpdate: self => {
            breakProgress = self.progress;
        }
    });

    /* ── Theme reactivity ── */
    document.addEventListener('themeChange', e => {
        const light = e.detail.theme === 'light';
        baseMat.color.setHex(light ? 0x7A3A10 : 0x3D1C08);
        snapMat.color.setHex(light ? 0x9A5020 : 0x4A2510);
    });

    /* ── Resize ── */
    function onResize() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    /* ── Render loop ── */
    let t = 0;
    function animate() {
        requestAnimationFrame(animate);
        t += 0.01;

        const bp = breakProgress;

        pieces.forEach((mesh, i) => {
            const orig  = mesh.userData.origPos;
            const sPo   = mesh.userData.shatterPos;
            const sRo   = mesh.userData.shatterRot;
            const delay = (i / pieces.length) * 0.3;   // staggered break
            const pct   = clamp((bp - delay) / (1 - delay), 0, 1);
            const eased = pct < 0.5 ? 4 * pct * pct * pct : 1 - Math.pow(-2 * pct + 2, 3) / 2;

            // Lerp position
            mesh.position.x = orig.x + (sPo.x - orig.x) * eased;
            mesh.position.y = orig.y + (sPo.y - orig.y) * eased;
            mesh.position.z = orig.z + (sPo.z - orig.z) * eased;

            // Lerp rotation
            mesh.rotation.x = sRo.x * eased;
            mesh.rotation.y = sRo.y * eased + t * 0.2 * (1 - eased);
            mesh.rotation.z = sRo.z * eased;

            // Fade out on full break
            if (mesh.material.length) {
                mesh.material.forEach(m => { m.opacity = 1 - eased * 0.7; m.transparent = true; });
            }
        });

        // Slow idle rotation when intact
        if (bp < 0.1) {
            pieces.forEach(mesh => { mesh.rotation.y = t * 0.2; });
        }

        renderer.render(scene, camera);
    }
    animate();
}

/* ═══════════════════════════════════════════════════
   9. BEANS THREE.JS SCENE — Floating Cocoa Beans
═══════════════════════════════════════════════════ */
function initBeansScene() {
    const canvas   = document.getElementById('beans-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 12);

    setupLights(scene, { goldStrength: 1.0 });

    /* ── Create a single cocoa bean mesh (elongated sphere) ── */
    function makeBeanMesh() {
        // Use SphereGeometry, then scale on Y to get a bean/almond silhouette
        const geo = new THREE.SphereGeometry(0.5, 16, 12);
        // Deform vertices for a more organic bean shape
        const positions = geo.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
            const x = positions[i];
            const y = positions[i + 1];
            const z = positions[i + 2];
            // Flatten top and bottom slightly, elongate middle
            positions[i + 1] = y * 1.55;
            positions[i]     = x * (0.85 + 0.15 * Math.abs(Math.sin(y * Math.PI)));
            positions[i + 2] = z * (0.85 + 0.15 * Math.abs(Math.sin(y * Math.PI)));
        }
        geo.attributes.position.needsUpdate = true;
        geo.computeVertexNormals();

        const mat = new THREE.MeshStandardMaterial({
            color:    0x3D1C08,
            roughness: 0.4,
            metalness: 0.05,
        });
        return new THREE.Mesh(geo, mat);
    }

    /* ── Spawn 22 beans spread in 3D space ── */
    const BEAN_COUNT = 22;
    const beans = [];

    for (let i = 0; i < BEAN_COUNT; i++) {
        const bean = makeBeanMesh();

        // Spread in a wide 3D volume
        bean.position.set(
            (Math.random() - 0.5) * 22,
            (Math.random() - 0.5) * 16,
            (Math.random() - 0.5) * 8 - 2
        );

        // Random rotation
        bean.rotation.set(
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2
        );

        // Random scale
        const s = 0.3 + Math.random() * 0.7;
        bean.scale.set(s, s, s);

        // Store individual animation parameters
        bean.userData = {
            rotSpeed:  (Math.random() - 0.5) * 0.015,
            floatAmp:  0.08 + Math.random() * 0.18,
            floatFreq: 0.4 + Math.random() * 0.6,
            floatOff:  Math.random() * Math.PI * 2,
            origY:     bean.position.y,
        };

        scene.add(bean);
        beans.push(bean);
    }

    /* ── Scroll parallax state ── */
    let scrollY = 0;

    ScrollTrigger.create({
        trigger: '#origins',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0,
        onUpdate: self => { scrollY = self.progress; }
    });

    /* ── Theme reactivity ── */
    document.addEventListener('themeChange', e => {
        const light = e.detail.theme === 'light';
        beans.forEach(b => b.material.color.setHex(light ? 0x7A4020 : 0x3D1C08));
    });

    /* ── Resize ── */
    function onResize() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    /* ── Render loop ── */
    let t = 0;
    function animate() {
        requestAnimationFrame(animate);
        t += 0.01;

        beans.forEach(bean => {
            const d = bean.userData;
            // Float up and down
            bean.position.y = d.origY + Math.sin(t * d.floatFreq + d.floatOff) * d.floatAmp;
            // Scroll parallax — different depths shift by different amounts
            bean.position.y += scrollY * 5 * (bean.position.z / -10 + 0.5);
            // Gentle self-rotation
            bean.rotation.x += d.rotSpeed * 0.5;
            bean.rotation.y += d.rotSpeed;
        });

        // Drift entire bean cloud slowly
        scene.rotation.y = Math.sin(t * 0.05) * 0.12;

        renderer.render(scene, camera);
    }
    animate();
}

/* ═══════════════════════════════════════════════════
   10. GSAP SCROLL ANIMATIONS
═══════════════════════════════════════════════════ */
function initScrollAnimations() {
    /* Generic reveal-up elements */
    gsap.utils.toArray('.reveal-up').forEach(el => {
        gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
            }
        });
    });

    /* Reveal right */
    gsap.utils.toArray('.reveal-right').forEach(el => {
        gsap.to(el, {
            opacity: 1,
            x: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: el,
                start: 'top 85%',
                toggleActions: 'play none none reverse',
            }
        });
    });

    /* Chocolate grid pieces pop in when story section enters view */
    ScrollTrigger.create({
        trigger: '.choc-grid',
        start: 'top 80%',
        onEnter: () => {
            document.querySelectorAll('.choc-piece').forEach(piece => {
                piece.classList.add('revealed');
            });
        },
        onLeaveBack: () => {
            document.querySelectorAll('.choc-piece').forEach(piece => {
                piece.classList.remove('revealed');
            });
        }
    });

    /* Product cards staggered entrance */
    gsap.utils.toArray('.product-card').forEach((card, i) => {
        gsap.to(card, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            delay: i * 0.12,
            scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
            }
        });
    });

    /* Region items staggered */
    gsap.utils.toArray('.region').forEach((el, i) => {
        gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power2.out',
            delay: i * 0.1,
            scrollTrigger: {
                trigger: el,
                start: 'top 90%',
                toggleActions: 'play none none reverse',
            }
        });
    });

    /* Section labels subtle scale */
    gsap.utils.toArray('.section-label').forEach(el => {
        gsap.fromTo(el,
            { letterSpacing: '0.1em', opacity: 0 },
            {
                letterSpacing: '0.3em',
                opacity: 0.9,
                duration: 1,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 90%',
                    toggleActions: 'play none none reverse',
                }
            }
        );
    });

    /* Quote section — text reveal word by word */
    ScrollTrigger.create({
        trigger: '.quote-section',
        start: 'top 70%',
        onEnter: () => {
            gsap.to('.main-quote', {
                opacity: 1,
                y: 0,
                duration: 1.2,
                ease: 'power3.out'
            });
            gsap.to('.quote-deco', {
                opacity: 0.2,
                y: 0,
                duration: 1,
                ease: 'power3.out',
                delay: 0.2
            });
            gsap.to('.quote-attr', {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
                delay: 0.5
            });
        }
    });

    // Initially hide quote elements
    gsap.set('.main-quote', { opacity: 0, y: 30 });
    gsap.set('.quote-deco', { opacity: 0, y: -20 });
    gsap.set('.quote-attr', { opacity: 0, y: 15 });

    /* Parallax on story section watermark text */
    gsap.to('.story::before', {
        backgroundPosition: '50% 30%',
        ease: 'none',
        scrollTrigger: {
            trigger: '.story',
            scrub: 1,
        }
    });
}

/* ═══════════════════════════════════════════════════
   11. ANIMATED COUNTERS (Stats section)
═══════════════════════════════════════════════════ */
function initCounters() {
    document.querySelectorAll('[data-target]').forEach(el => {
        const target = parseInt(el.dataset.target, 10);
        ScrollTrigger.create({
            trigger: el,
            start: 'top 85%',
            once: true,
            onEnter: () => {
                gsap.to({ val: 0 }, {
                    val: target,
                    duration: 1.8,
                    ease: 'power2.out',
                    onUpdate: function() {
                        el.textContent = Math.round(this.targets()[0].val);
                    }
                });
            }
        });
    });
}

/* ═══════════════════════════════════════════════════
   12. MOUSE PARALLAX ON HERO (CSS layer)
═══════════════════════════════════════════════════ */
function initHeroParallax() {
    const heroContent = document.getElementById('heroContent');
    if (!heroContent) return;

    document.addEventListener('mousemove', e => {
        const xPct = (e.clientX / window.innerWidth  - 0.5) * 18;
        const yPct = (e.clientY / window.innerHeight - 0.5) * 10;
        gsap.to(heroContent, {
            x: xPct,
            y: yPct,
            duration: 1.2,
            ease: 'power2.out'
        });
    });
}

/* ═══════════════════════════════════════════════════
   13. PRODUCT CARD HOVER 3D TILT
═══════════════════════════════════════════════════ */
function initCardTilt() {
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 16;
            const y = ((e.clientY - rect.top)  / rect.height - 0.5) * -16;
            gsap.to(card, {
                rotateY: x,
                rotateX: y,
                transformPerspective: 800,
                duration: 0.4,
                ease: 'power2.out'
            });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotateY: 0,
                rotateX: 0,
                duration: 0.6,
                ease: 'elastic.out(1, 0.5)'
            });
        });
    });
}

/* ═══════════════════════════════════════════════════
   14. SMOOTH ANCHOR SCROLL
═══════════════════════════════════════════════════ */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const target = document.querySelector(a.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            window.scrollTo({ top: target.offsetTop - 60, behavior: 'smooth' });
        });
    });
}

/* ═══════════════════════════════════════════════════
   15. CANVAS RESIZE OBSERVER
═══════════════════════════════════════════════════ */
function initCanvasResize() {
    // Ensure canvases match their CSS size on load and resize
    function syncCanvas(canvas) {
        const w = canvas.offsetWidth;
        const h = canvas.offsetHeight;
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width  = w;
            canvas.height = h;
        }
    }
    ['hero-canvas', 'break-canvas', 'beans-canvas'].forEach(id => {
        const c = document.getElementById(id);
        if (c) {
            syncCanvas(c);
            new ResizeObserver(() => syncCanvas(c)).observe(c);
        }
    });
}

/* ═══════════════════════════════════════════════════
   16. NAV ACTIVE STATE ON SCROLL
═══════════════════════════════════════════════════ */
function initNavActive() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(a => {
                    a.style.color = a.getAttribute('href') === `#${entry.target.id}`
                        ? 'var(--gold)'
                        : '';
                });
            }
        });
    }, { threshold: 0.5 });

    sections.forEach(s => observer.observe(s));
}

/* ═══════════════════════════════════════════════════
   17. OPTIONAL SUBTLE AUDIO (Chocolate Snap)
═══════════════════════════════════════════════════ */
function initSnapSound() {
    // Web Audio API — synthesize a short percussive click
    let audioCtx = null;

    function playSnap() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.15, audioCtx.sampleRate);
        const data   = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 8);
        }
        const src  = audioCtx.createBufferSource();
        src.buffer = buffer;
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 800;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        src.start();
    }

    // Play on add-to-collection button clicks
    document.querySelectorAll('.btn-add').forEach(btn => {
        btn.addEventListener('click', () => {
            playSnap();
            // Micro-feedback animation
            gsap.to(btn, { scale: 0.92, duration: 0.1, yoyo: true, repeat: 1 });
            btn.textContent = 'Added ✓';
            setTimeout(() => { btn.textContent = 'Add +'; }, 1800);
        });
    });
}

/* ═══════════════════════════════════════════════════
   18. FOOTER ENTRANCE
═══════════════════════════════════════════════════ */
function initFooterAnimation() {
    gsap.from('.footer-logo', {
        opacity: 0,
        y: 30,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.footer', start: 'top 85%' }
    });
    gsap.from('.footer-tagline', {
        opacity: 0,
        y: 20,
        duration: 0.8,
        delay: 0.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.footer', start: 'top 85%' }
    });
    gsap.from('.fcol', {
        opacity: 0,
        y: 25,
        stagger: 0.1,
        duration: 0.7,
        ease: 'power3.out',
        delay: 0.3,
        scrollTrigger: { trigger: '.footer', start: 'top 85%' }
    });
}

/* ═══════════════════════════════════════════════════
   INIT — Boot everything
═══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
    // ① Sync canvas dimensions first
    initCanvasResize();

    // ② Loader (hides page, then reveals with animation)
    initLoader();

    // ③ UI systems
    initCursor();
    initNav();
    initTheme();
    initSmoothScroll();
    initNavActive();

    // ④ Three.js scenes
    initHeroScene();
    initBreakScene();
    initBeansScene();

    // ⑤ Scroll & motion
    initScrollAnimations();
    initCounters();
    initHeroParallax();
    initCardTilt();
    initFooterAnimation();

    // ⑥ Optional audio
    initSnapSound();

    // ⑦ Refresh ScrollTrigger after everything is measured
    ScrollTrigger.refresh();
});
