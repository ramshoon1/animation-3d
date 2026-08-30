/* ==========================================================================
   3D 4-Card Stage Animation JavaScript (VOXO Theme)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const carousel = document.getElementById('carousel');
    const sceneContainer = document.querySelector('.scene-container');
    const cards = document.querySelectorAll('.card-3d');

    // State Variables
    let currentIndex = 0;
    let currentRotationY = 0;
    let isAutoRotating = true;
    let autoRotateTimer = null;
    const AUTO_ROTATE_DELAY = 3500; // 3.5s per transition

    // Drag Interaction State
    let isDragging = false;
    let startX = 0;
    let startRotationY = 0;
    let dragDistance = 0;

    // Initialize 3D Carousel
    function init() {
        updateCarousel();
        startAutoRotate();
        setupEventListeners();
        initParticles();
    }

    // Update 3D Stage Transform & UI States
    function updateCarousel(animate = true) {
        if (!animate) {
            carousel.classList.add('dragging');
        } else {
            carousel.classList.remove('dragging');
        }

        // Apply 3D rotation to the carousel container
        carousel.style.transform = `rotateY(${currentRotationY}deg)`;

        // Calculate active index (0 to 3) from total angle
        const normalizedAngle = ((currentRotationY % 360) + 360) % 360;
        currentIndex = (Math.round(-normalizedAngle / 90) % 4 + 4) % 4;

        // Update active class on cards
        cards.forEach((card, idx) => {
            if (idx === currentIndex) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });
    }

    // Smoothly rotate to specific card index (0, 1, 2, 3)
    function rotateToIndex(targetIndex) {
        let indexDiff = targetIndex - currentIndex;
        
        if (indexDiff === 3) indexDiff = -1;
        if (indexDiff === -3) indexDiff = 1;

        currentRotationY -= indexDiff * 90;
        updateCarousel();
    }

    function nextCard() {
        currentRotationY -= 90;
        updateCarousel();
    }

    function prevCard() {
        currentRotationY += 90;
        updateCarousel();
    }

    // Auto-orbit Timer
    function startAutoRotate() {
        if (autoRotateTimer) clearInterval(autoRotateTimer);
        autoRotateTimer = setInterval(() => {
            if (isAutoRotating && !isDragging) {
                nextCard();
            }
        }, AUTO_ROTATE_DELAY);
        
        isAutoRotating = true;
    }

    function pauseAutoRotate() {
        if (autoRotateTimer) clearInterval(autoRotateTimer);
        isAutoRotating = false;
    }

    // Drag & Swipe Event Handlers
    function handleDragStart(e) {
        isDragging = true;
        startX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        startRotationY = currentRotationY;
        dragDistance = 0;
        carousel.classList.add('dragging');
    }

    function handleDragMove(e) {
        if (!isDragging) return;

        const currentX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        dragDistance = currentX - startX;
        
        // Convert horizontal pixel drag distance to 3D rotation degrees
        currentRotationY = startRotationY + dragDistance * 0.4;
        updateCarousel(false);
    }

    function handleDragEnd() {
        if (!isDragging) return;
        isDragging = false;
        carousel.classList.remove('dragging');

        // Snap to nearest 90-degree angle
        currentRotationY = Math.round(currentRotationY / 90) * 90;
        updateCarousel(true);
    }

    // Setup All Interactive Event Listeners
    function setupEventListeners() {
        // Click directly on cards to focus
        cards.forEach((card) => {
            card.addEventListener('click', (e) => {
                if (Math.abs(dragDistance) > 10) return;

                const index = parseInt(card.getAttribute('data-index'));
                if (index !== currentIndex) {
                    rotateToIndex(index);
                    pauseAutoRotate();
                }
            });
        });

        // Keyboard Arrow Keys
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                nextCard();
                pauseAutoRotate();
            } else if (e.key === 'ArrowLeft') {
                prevCard();
                pauseAutoRotate();
            }
        });

        // Mouse Drag / Touch Swipe on 3D Scene
        sceneContainer.addEventListener('mousedown', handleDragStart);
        window.addEventListener('mousemove', handleDragMove);
        window.addEventListener('mouseup', handleDragEnd);

        sceneContainer.addEventListener('touchstart', handleDragStart, { passive: true });
        window.addEventListener('touchmove', handleDragMove, { passive: true });
        window.addEventListener('touchend', handleDragEnd);
    }

    // Floating Dark Particles on Lime Background
    function initParticles() {
        const canvas = document.getElementById('particle-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const particleCount = 40;
        const particles = [];

        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2.5 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.35;
                this.speedY = (Math.random() - 0.5) * 0.35;
                this.opacity = Math.random() * 0.4 + 0.1;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                    this.reset();
                }
            }

            draw() {
                ctx.fillStyle = `rgba(0, 0, 0, ${this.opacity})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach((p) => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animateParticles);
        }

        animateParticles();
    }

    // Start App
    init();
});
