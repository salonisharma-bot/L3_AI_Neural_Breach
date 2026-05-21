class DigitalCore {
    constructor() {
        this.canvas = document.getElementById('three-canvas');
        this.container = document.querySelector('.room-viewport');

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(
            70,
            this.container.clientWidth / this.container.clientHeight,
            0.1, 1000
        );

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });

        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        this.speedMultiplier = 1;
        this.initObjects();
        this.animate();

        window.addEventListener('resize', () => this.onWindowResize());
    }

    initObjects() {
        // ─── Torus Knot Core ───
        const coreGeo = new THREE.TorusKnotGeometry(10, 3, 120, 16);
        this.material = new THREE.MeshBasicMaterial({
            color: 0xff6b35,
            wireframe: true,
            transparent: true,
            opacity: 0.45
        });
        this.core = new THREE.Mesh(coreGeo, this.material);
        this.scene.add(this.core);

        // ─── Inner Icosahedron ───
        const innerGeo = new THREE.IcosahedronGeometry(5, 1);
        this.innerMat = new THREE.MeshBasicMaterial({
            color: 0xb537f2,
            wireframe: true,
            transparent: true,
            opacity: 0.28
        });
        this.innerCore = new THREE.Mesh(innerGeo, this.innerMat);
        this.scene.add(this.innerCore);

        // ─── Outer Orbit Ring ───
        const ringGeo = new THREE.TorusGeometry(18, 0.3, 6, 80);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0x7b2fff,
            wireframe: false,
            transparent: true,
            opacity: 0.4
        });
        this.ring = new THREE.Mesh(ringGeo, ringMat);
        this.ring.rotation.x = Math.PI / 3;
        this.scene.add(this.ring);

        // ─── Second orbit ring ───
        const ring2Geo = new THREE.TorusGeometry(22, 0.15, 6, 80);
        const ring2Mat = new THREE.MeshBasicMaterial({
            color: 0xff6b35,
            transparent: true,
            opacity: 0.18
        });
        this.ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
        this.ring2.rotation.x = Math.PI / 5;
        this.ring2.rotation.y = Math.PI / 4;
        this.scene.add(this.ring2);

        // ─── Particle Cloud ───
        const particleCount = 500;
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi   = Math.acos(2 * Math.random() - 1);
            const r     = 14 + Math.random() * 14; // radius 14–28

            positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = r * Math.cos(phi);
        }

        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const particleMat = new THREE.PointsMaterial({
            color: 0x00f2ff,
            size: 0.25,
            transparent: true,
            opacity: 0.6,
            sizeAttenuation: true
        });

        this.particles = new THREE.Points(particleGeo, particleMat);
        this.scene.add(this.particles);

        this.camera.position.z = 38;
    }

    onWindowResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    updateCore(speedMultiplier = 1, color = null) {
        this.speedMultiplier = speedMultiplier;
        if (color) {
            this.material.color.setHex(color);
            this.innerMat.color.setHex(color === 0xb537f2 ? 0xff6b35 : 0xb537f2);
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const t     = Date.now() * 0.001;
        const speed = 0.004 * (this.speedMultiplier || 1);

        // Core rotation
        this.core.rotation.x += speed;
        this.core.rotation.y += speed * 1.4;

        // Inner core counter-rotation
        this.innerCore.rotation.x -= speed * 2;
        this.innerCore.rotation.z += speed * 0.7;

        // Outer rings
        this.ring.rotation.z  += speed * 0.5;
        this.ring2.rotation.y += speed * 0.8;
        this.ring2.rotation.x -= speed * 0.3;

        // Particle cloud slow drift
        this.particles.rotation.y += speed * 0.2;
        this.particles.rotation.x += speed * 0.1;

        // Subtle pulse on inner core
        const scale = 1 + Math.sin(t * 2) * 0.06;
        this.innerCore.scale.set(scale, scale, scale);

        // Camera gentle bob
        this.camera.position.y = Math.sin(t * 0.4) * 1.5;
        this.camera.position.x = Math.sin(t * 0.25) * 1;
        this.camera.lookAt(0, 0, 0);

        this.renderer.render(this.scene, this.camera);
    }
}

// ─── CSS Particle Field ───
function spawnCSSParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;

    const count = 24;
    for (let i = 0; i < count; i++) {
        const dot = document.createElement('div');
        dot.className = 'particle';
        dot.style.left   = `${Math.random() * 100}%`;
        dot.style.bottom = `${Math.random() * 30}%`;
        dot.style.setProperty('--dur',   `${4 + Math.random() * 6}s`);
        dot.style.setProperty('--delay', `${Math.random() * 6}s`);
        dot.style.setProperty('--drift', `${(Math.random() - 0.5) * 60}px`);
        container.appendChild(dot);
    }
}

// ─── Init ───
window.addEventListener('load', () => {
    spawnCSSParticles();

    try {
        if (typeof THREE !== 'undefined') {
            window.digitalCore = new DigitalCore();
        } else {
            console.warn('Three.js not loaded. Skipping 3D core.');
        }
    } catch (e) {
        console.error('3D Initialization Failed:', e);
    }
});
