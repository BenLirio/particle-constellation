/**
 * Particle Constellation
 * Interactive generative art with particle systems
 */

const canvas = document.getElementById('constellation');
const ctx = canvas.getContext('2d');

// Configuration
let config = {
    particleCount: 80,
    connectionDistance: 120,
    speed: 1,
    theme: 'cyber'
};

// Color themes
const themes = {
    cyber: { primary: '#00f5ff', secondary: '#7c3aed', glow: 'rgba(0, 245, 255, 0.5)' },
    sunset: { primary: '#f59e0b', secondary: '#ef4444', glow: 'rgba(245, 158, 11, 0.5)' },
    ocean: { primary: '#06b6d4', secondary: '#3b82f6', glow: 'rgba(6, 182, 212, 0.5)' },
    forest: { primary: '#22c55e', secondary: '#10b981', glow: 'rgba(34, 197, 94, 0.5)' }
};

// Mouse tracking
let mouse = { x: null, y: null, radius: 150 };

// Resize canvas
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Mouse event listeners
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

window.addEventListener('touchmove', (e) => {
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
});

window.addEventListener('touchend', () => {
    mouse.x = null;
    mouse.y = null;
});

// Particle class
class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * config.speed;
        this.vy = (Math.random() - 0.5) * config.speed;
        this.radius = Math.random() * 2 + 1;
        this.baseRadius = this.radius;
        this.hue = Math.random() * 60;
    }

    update() {
        // Mouse interaction
        if (mouse.x != null && mouse.y != null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < mouse.radius) {
                const force = (mouse.radius - distance) / mouse.radius;
                const directionX = dx / distance;
                const directionY = dy / distance;
                this.vx += directionX * force * 0.5;
                this.vy += directionY * force * 0.5;
                this.radius = this.baseRadius + force * 2;
            } else {
                this.radius = this.baseRadius;
            }
        }

        // Apply velocity with speed multiplier
        this.x += this.vx * config.speed;
        this.y += this.vy * config.speed;

        // Damping to prevent excessive speed
        this.vx *= 0.99;
        this.vy *= 0.99;

        // Minimum movement
        if (Math.abs(this.vx) < 0.1) this.vx += (Math.random() - 0.5) * 0.2;
        if (Math.abs(this.vy) < 0.1) this.vy += (Math.random() - 0.5) * 0.2;

        // Boundary wrapping
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
    }

    draw() {
        const theme = themes[config.theme];
        
        // Glow effect
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 3, 0, Math.PI * 2);
        ctx.fillStyle = theme.glow;
        ctx.fill();
        
        // Core particle
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = theme.primary;
        ctx.fill();
    }
}

// Particle system
let particles = [];

function initParticles() {
    particles = [];
    for (let i = 0; i < config.particleCount; i++) {
        particles.push(new Particle());
    }
}

// Draw connections between nearby particles
function drawConnections() {
    const theme = themes[config.theme];
    
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < config.connectionDistance) {
                const opacity = 1 - (distance / config.connectionDistance);
                
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(${hexToRgb(theme.primary)}, ${opacity * 0.6})`;
                ctx.lineWidth = opacity * 2;
                ctx.stroke();
            }
        }

        // Connect to mouse if nearby
        if (mouse.x != null && mouse.y != null) {
            const dx = particles[i].x - mouse.x;
            const dy = particles[i].y - mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < config.connectionDistance * 1.5) {
                const opacity = 1 - (distance / (config.connectionDistance * 1.5));
                
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.strokeStyle = `rgba(${hexToRgb(theme.secondary)}, ${opacity * 0.8})`;
                ctx.lineWidth = opacity * 3;
                ctx.stroke();
            }
        }
    }
}

// Helper function to convert hex to rgb
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? 
        `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : 
        '255, 255, 255';
}

// Animation loop
function animate() {
    // Clear with fade effect
    ctx.fillStyle = 'rgba(10, 10, 15, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawConnections();

    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    requestAnimationFrame(animate);
}

// UI Controls
const particleCountSlider = document.getElementById('particleCount');
const particleCountValue = document.getElementById('particleCountValue');
const connectionDistanceSlider = document.getElementById('connectionDistance');
const connectionDistanceValue = document.getElementById('connectionDistanceValue');
const speedSlider = document.getElementById('speed');
const speedValue = document.getElementById('speedValue');
const colorButtons = document.querySelectorAll('.color-btn');

particleCountSlider.addEventListener('input', (e) => {
    config.particleCount = parseInt(e.target.value);
    particleCountValue.textContent = config.particleCount;
    
    // Adjust particle array
    if (particles.length < config.particleCount) {
        while (particles.length < config.particleCount) {
            particles.push(new Particle());
        }
    } else {
        particles.splice(config.particleCount);
    }
});

connectionDistanceSlider.addEventListener('input', (e) => {
    config.connectionDistance = parseInt(e.target.value);
    connectionDistanceValue.textContent = config.connectionDistance;
});

speedSlider.addEventListener('input', (e) => {
    config.speed = parseFloat(e.target.value);
    speedValue.textContent = config.speed + 'x';
});

colorButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        colorButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        config.theme = btn.dataset.theme;
        
        // Update CSS variables for UI
        const theme = themes[config.theme];
        document.documentElement.style.setProperty('--primary-color', theme.primary);
        document.documentElement.style.setProperty('--secondary-color', theme.secondary);
    });
});

// Initialize and start
initParticles();
animate();

// Add some ambient particles periodically
setInterval(() => {
    if (particles.length < config.particleCount) {
        particles.push(new Particle());
    }
}, 1000);