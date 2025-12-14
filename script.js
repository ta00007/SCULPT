document.addEventListener('DOMContentLoaded', () => {
    initBackgroundCards();
    initCardShuffle();
    initSmoothScroll();
    initTextReveal();
    initCursor();
    initMagnetic();
    initMagnetic();
    initRevealAnimations();
    initAnimationOverdrive();
});

function initBackgroundCards() {
    const grid = document.getElementById('scrolling-grid');
    const rows = 5;

    // Fashion words to populate background
    const words = ['AURA', 'MODE', 'SCULPT', 'NOIR', 'CHIC', 'AVANT', 'SILK', 'VOGUE'];

    for (let i = 0; i < rows; i++) {
        const row = document.createElement('div');
        row.classList.add('card-row');
        if (i % 2 !== 0) row.classList.add('reverse');

        for (let j = 0; j < 24; j++) {
            const card = document.createElement('div');
            card.classList.add('bg-card');

            const random = Math.random();
            if (random > 0.6) {
                card.innerText = words[Math.floor(Math.random() * words.length)];
            } else {
                // Image placeholder logic could go here
            }

            row.appendChild(card);
        }

        grid.appendChild(row);
    }
}

function initCardShuffle() {
    const cards = document.querySelectorAll('.card');
    let currentIndex = 0;

    // Initialize styles
    cards.forEach((card, index) => {
        updateCardStyle(card, index);
    });

    setInterval(() => {
        const activeCard = cards[currentIndex];

        if (!activeCard) return; // Safety

        // 1. Throw Active Card
        activeCard.classList.add('shuffling');
        activeCard.classList.remove('active');

        // 2. Prepare Next Card
        const nextIndex = (currentIndex + 1) % cards.length;
        const nextCard = cards[nextIndex];
        nextCard.classList.add('active');

        // 3. Reset Thrown Card to Bottom after delay
        setTimeout(() => {
            activeCard.classList.remove('shuffling');
            activeCard.classList.add('reset');
        }, 500);

        // 4. Shift All Cards visual state
        setTimeout(() => {
            activeCard.classList.remove('reset');
            // Loop through all and update their "depth" style
            cards.forEach((card, i) => {
                // Calculate "distance" from new active index
                let offset = (i - nextIndex + cards.length) % cards.length;
                updateCardStyle(card, offset);
            });
        }, 600);

        currentIndex = nextIndex;

    }, 3000); // Shuffle every 3 seconds

    function updateCardStyle(card, offset) {
        // offset 0 = active
        // offset 1 = next...

        let zIndex = 10 - offset;
        let scale = 1 - (offset * 0.05);
        let translateY = offset * 15;
        let rotate = -(offset * 2);
        let opacity = 1 - (offset * 0.2);

        if (offset > 3) {
            opacity = 0;
            zIndex = 1;
        }

        card.style.zIndex = zIndex;
        card.style.transform = `scale(${scale}) translateY(${translateY}px) rotate(${rotate}deg)`;
        card.style.opacity = opacity;
    }
}

function initTextReveal() {
    const title = document.querySelector('.hero-title');
    const text = title.innerHTML.replace(/<br>/g, ' <br> '); // preserve line breaks

    // Split text into spans for characters, preserving HTML tags like <br>
    const chars = text.split('').map(char => {
        if (char === '<') return '<'; // naive HTML tag skipper (simplified)
        // Actually simpler: just wrapping text content. 
        // For basic purposes, let's just animate the block or words.
        return char;
    });

    // Better approach for complex HTML:
    // Manual Split for "DEFINE YOUR AURA"
    title.innerHTML = '';
    const lines = ['DEFINE', 'YOUR', 'AURA'];
    lines.forEach((line, index) => {
        const lineContainer = document.createElement('div');
        lineContainer.style.display = 'block';
        lineContainer.style.marginBottom = '-10px'; // Tighten line height visual

        line.split('').forEach((char, charIndex) => {
            const span = document.createElement('span');
            span.classList.add('char');
            span.innerText = char;
            span.style.transitionDelay = `${(index * 10 + charIndex) * 50}ms`;
            lineContainer.appendChild(span);
        });
        title.appendChild(lineContainer);
    });

    // Trigger animation
    setTimeout(() => {
        document.querySelectorAll('.char').forEach(span => span.classList.add('visible'));
    }, 100);
}

function initSmoothScroll() {
    const wrapper = document.getElementById('smooth-wrapper');
    const content = document.getElementById('smooth-content');

    // State
    const scroll = {
        current: 0,
        target: 0,
        limit: 0
    };

    // Updates height
    const updateBodyHeight = () => {
        scroll.limit = content.clientHeight - window.innerHeight;
        // We don't set body height because we are using fixed wrapper + transform
        // But we need a "scrollable space" to drive the target
        document.body.style.height = `${content.clientHeight}px`;
        // Actually, we need internal scroll to work. 
        // Standard trick: set body height to content height, fix content, translate content by -scrollY
    };

    // On Load
    updateBodyHeight();
    window.addEventListener('resize', updateBodyHeight);

    // Parallax Elements
    const parallaxEls = document.querySelectorAll('[data-speed]');

    function raf() {
        // Linear Interpolation: current = current + (target - current) * factor
        scroll.target = window.scrollY; // Browser handles the "virtual" scroll position due to body height
        scroll.current += (scroll.target - scroll.current) * 0.1;

        // Clamp (floating point errors)
        if (Math.abs(scroll.target - scroll.current) < 0.1) {
            scroll.current = scroll.target;
        }



        // Move Content
        content.style.transform = `translateY(${-scroll.current}px)`;

        // Scroll Expansion Logic for Cards
        // We want them to expand as we scroll down from 0 to ~500px
        const expandThreshold = 500;
        const scrollProgress = Math.min(Math.max(scroll.current / expandThreshold, 0), 1);

        const cards = document.querySelectorAll('.card');

        if (scrollProgress > 0) {
            // Override auto-shuffle styles when scrolling
            cards.forEach((card, index) => {
                // Spread: index 0 goes Left, index 4 goes Right, or radial?
                // Request: "expand using scrolling animation"
                // Let's do a spread fan out.

                // Calculate spread values
                // 5 cards. Center is index 2.
                // i=0: -2, i=1: -1, i=2: 0, i=3: 1, i=4: 2
                const offsetFromCenter = index - 2;

                // Spread X: up to 300px * progress
                const x = offsetFromCenter * 150 * scrollProgress;

                // Rotation: fan out
                const r = offsetFromCenter * 15 * scrollProgress;

                // Y: slight arc?
                const y = Math.abs(offsetFromCenter) * 20 * scrollProgress;

                // Scale: keep distinct
                const s = 1 - (Math.abs(offsetFromCenter) * 0.1 * (1 - scrollProgress)); // flattened when expanded? or just 1

                card.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg) scale(0.8)`;
                card.style.opacity = 1;
                card.style.zIndex = index; // Ensure consistent layering
                card.style.transition = 'transform 0.1s linear'; // Snappy for scroll
            });
        } else {
            // Let auto-shuffle handle it when at top (progress 0)
            // We need to ensure we don't conflict. 
            // We can let CSS transition take over by removing inline styles? 
            // Or simply strict check:
            // The initCardShuffle loop sets styles on interval. 
            // If we are scrolling, we overwrite them every frame. 
            // This works fine as RAF > Interval for visual updates.
            // But when we return to 0, we want seamless reentry.
            // We might need to clear manual styles if progress === 0.
        }

        // Parallax Logic
        parallaxEls.forEach(el => {
            const speed = parseFloat(el.getAttribute('data-speed'));
            const y = scroll.current * (1 - speed);
            el.style.transform = `translateY(${y}px)`;
        });

        requestAnimationFrame(raf);
    }

    raf();
}

function initCursor() {
    const dot = document.querySelector('.cursor-dot');
    const outline = document.querySelector('.cursor-outline');

    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Instant Dot
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;

        // Show cursor (in case we want to hide default)
        // document.body.style.cursor = 'none'; // Optional: hide default
    });

    function animateCursor() {
        // Lerp Outline
        outlineX += (mouseX - outlineX) * 0.15;
        outlineY += (mouseY - outlineY) * 0.15;

        outline.style.left = `${outlineX}px`;
        outline.style.top = `${outlineY}px`;

        requestAnimationFrame(animateCursor);
    }
    animateCursor();
}

function initMagnetic() {
    const magnetics = document.querySelectorAll('.magnetic');

    magnetics.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            // Pull strength
            btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = `translate(0px, 0px)`;
        });
    });
}

function initRevealAnimations() {
    // 1. Image Reveals (Clip Path)
    const images = document.querySelectorAll('.img-box');

    // 2. Text Reveals (Line by Line)
    const texts = document.querySelectorAll('.reveal-text');

    // Helper to wrap lines (Simplified: wrap words or just trigger whole block)
    // For this effect, we want lines. Let's wrap innerHTML in a span if not present?
    // Actually, CSS expects .reveal-text span. 
    // Let's assume content is just text.
    texts.forEach(text => {
        const content = text.innerHTML; // Allow nested html?
        // Simple wrap:
        text.innerHTML = `<span>${content}</span>`;
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    images.forEach(img => observer.observe(img));
    texts.forEach(nav => observer.observe(nav));
}

function initAnimationOverdrive() {
    // Group 2: Products - 3D Tilt
    const products = document.querySelectorAll('.product-card');
    products.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            // Tilt max 10deg
            const xDeg = (y / rect.height) * -10;
            const yDeg = (x / rect.width) * 10;
            card.style.transform = `perspective(1000px) rotateX(${xDeg}deg) rotateY(${yDeg}deg)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0)`;
        });
    });

    // Group 3: Global - Click Ripple
    document.addEventListener('click', (e) => {
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        // Position relative to click
        ripple.style.left = `${e.pageX}px`;
        ripple.style.top = `${e.pageY}px`;
        document.body.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });

    // Group 3: Global - Scroll Progress
    const progressBar = document.querySelector('.scroll-progress');
    window.addEventListener('scroll', () => {
        const docHeight = document.body.scrollHeight - window.innerHeight;
        const scrolled = window.scrollY;
        const progress = scrolled / docHeight;
        progressBar.style.transform = `scaleX(${progress})`;

        // Group 1: Nav Blur
        const nav = document.querySelector('.top-nav');
        if (scrolled > 50) {
            nav.style.backdropFilter = 'blur(20px)';
            nav.style.background = 'rgba(0,0,0,0.5)';
        } else {
            nav.style.backdropFilter = 'blur(10px)';
            nav.style.background = 'transparent';
        }

        // Group 2: Velocity Skew
        // Calculate speed
        const currentScroll = window.scrollY;
        // speed = difference
        const velocity = currentScroll - (window.lastScroll || 0);
        window.lastScroll = currentScroll;

        // Apply skew to content based on velocity (capped)
        const content = document.querySelector('.main-wrapper');
        const skew = Math.max(Math.min(velocity * 0.1, 5), -5); // Limit skew
        content.style.transform = `skewY(${skew}deg)`;
        content.style.transition = 'transform 0.1s ease-out';

        // Reset skew when stopped (debounced)
        clearTimeout(window.skewTimer);
        window.skewTimer = setTimeout(() => {
            content.style.transform = `skewY(0deg)`;
        }, 100);
    });

    // Group 4: Social Blobs Magnetic
    // Reuse existing magnetic logic by adding class
    document.querySelectorAll('.social-link').forEach(link => {
        link.classList.add('magnetic');
    });
    // Re-init magnetic for new elements
    initMagnetic();

    // Group 4: Text Scramble (Footer)
    const footerLinks = document.querySelectorAll('.footer-links span, .social-link');
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    footerLinks.forEach(link => {
        const originalText = link.innerText;
        link.addEventListener('mouseenter', event => {
            let iteration = 0;
            let interval = setInterval(() => {
                event.target.innerText = event.target.innerText
                    .split("")
                    .map((letter, index) => {
                        if (index < iteration) {
                            return originalText[index];
                        }
                        return letters[Math.floor(Math.random() * 26)];
                    })
                    .join("");

                if (iteration >= originalText.length) {
                    clearInterval(interval);
                }

                iteration += 1 / 3;
            }, 30);
        });
    });

    // Group 3: Page Wipe (Entrance)
    setTimeout(() => {
        const wipe = document.querySelector('.page-wipe');
        if (wipe) wipe.classList.add('active');
    }, 100);
}
