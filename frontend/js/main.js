/**
 * Ocean Insight - Main Shared JavaScript
 * Smart India Hackathon Prototype
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Navigation Toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
            navLinks.classList.toggle('show');
        });
    }

    // 2. Active Navigation Highlight based on current path
    const currentPath = window.location.pathname;
    const links = document.querySelectorAll('.nav-links a');

    links.forEach(link => {
        const href = link.getAttribute('href');
        if (href) {
            const pageName = href.split('/').pop();
            const currentPage = currentPath.split('/').pop() || 'index.html';
            
            if (pageName === currentPage || (currentPage === '' && pageName === 'index.html')) {
                link.classList.add('active');
            }
        }
    });

    // 3. Hero Video Autoplay Fallback Handling
    const heroVideo = document.getElementById('heroVideo');
    if (heroVideo) {
        const playPromise = heroVideo.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.warn('Hero video autoplay prevented or failed, using ocean poster fallback:', error);
                const heroSection = document.querySelector('.hero-section');
                if (heroSection) {
                    heroSection.style.backgroundImage = 'url("https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1920&q=80")';
                    heroSection.style.backgroundSize = 'cover';
                    heroSection.style.backgroundPosition = 'center';
                }
            });
        }
    }

    // 4. Underwater Bubble Particle Canvas
    initUnderwaterParticles();
});

/**
 * Ambient Underwater Canvas Particle System
 */
function initUnderwaterParticles() {
    const canvas = document.getElementById('oceanParticlesCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.parentElement ? canvas.parentElement.offsetWidth : window.innerWidth;
    let height = canvas.height = canvas.parentElement ? canvas.parentElement.offsetHeight : window.innerHeight;

    function resizeCanvas() {
        if (!canvas || !canvas.parentElement) return;
        width = canvas.width = canvas.parentElement.offsetWidth;
        height = canvas.height = canvas.parentElement.offsetHeight;
    }

    window.addEventListener('resize', resizeCanvas);

    const particleCount = 35;
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 2.5 + 1,
            alpha: Math.random() * 0.45 + 0.15,
            speedY: Math.random() * 0.5 + 0.2,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: Math.random() * 0.02 + 0.005
        });
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        particles.forEach(p => {
            p.y -= p.speedY;
            p.wobble += p.wobbleSpeed;
            p.x += Math.sin(p.wobble) * 0.4;

            if (p.y < -10) {
                p.y = height + 10;
                p.x = Math.random() * width;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 229, 255, ${p.alpha})`;
            ctx.shadowBlur = 6;
            ctx.shadowColor = 'rgba(0, 229, 255, 0.7)';
            ctx.fill();
        });

        requestAnimationFrame(animate);
    }

    animate();
}
