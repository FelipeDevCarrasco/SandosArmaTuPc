// Counter Animation Function
function animateCounter(element) {
    const originalText = element.textContent.trim();
    console.log('Animating counter with text:', originalText);
    if (!originalText) return;
    
    const hasPlus = originalText.includes('+');
    const hasPercent = originalText.includes('%');
    const hasSlash = originalText.includes('/');
    
    let targetNumber;
    let format = '';
    
    if (hasSlash) {
        // For 24/7 format
        const parts = originalText.split('/');
        targetNumber = parseInt(parts[0]);
        format = '/7';
    } else if (hasPercent) {
        // For percentage format like 99%
        targetNumber = parseInt(originalText.replace('%', ''));
        format = '%';
    } else if (hasPlus) {
        // For plus format like 1000+
        targetNumber = parseInt(originalText.replace('+', ''));
        format = '+';
    } else {
        // Plain number
        targetNumber = parseInt(originalText);
        format = '';
    }
    
    // Validate target number
    if (isNaN(targetNumber) || targetNumber < 0) {
        console.warn('Invalid number for counter:', originalText);
        return;
    }
    
    const duration = 2000; // 2 seconds
    const startTime = Date.now();
    
    function updateCounter() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Use easing function for smooth animation
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentNumber = Math.floor(easeProgress * targetNumber);
        
        // Format the display text
        element.textContent = currentNumber + format;
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        } else {
            // Ensure final value is exact
            element.textContent = originalText;
        }
    }
    
    updateCounter();
}

// Contact Section Animations
document.addEventListener('DOMContentLoaded', function() {
    
    // Priority loading for badges - load immediately
    const badges = document.querySelectorAll('.hero-badge');
    badges.forEach((badge, index) => {
        setTimeout(() => {
            badge.classList.add('preload');
            badge.style.opacity = '1';
            badge.style.transform = 'translateY(0)';
            badge.style.animation = `badgeSlideUp 0.5s ease forwards`;
        }, index * 25); // Ultra-fast staggered loading
    });
    
    
    // Intersection Observer for Contact animations
    const contactObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const delay = element.dataset.delay || '0s';
                
                setTimeout(() => {
                    element.style.opacity = '1';
                    element.style.transform = 'translateY(0)';
                }, parseFloat(delay) * 1000);
                
                contactObserver.unobserve(element);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe all contact animation elements
    document.querySelectorAll('[data-animation="contactSlideUp"]').forEach(element => {
        contactObserver.observe(element);
    });

    // Hero Animation Observer
    const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const delay = element.dataset.delay || '0s';
                
                setTimeout(() => {
                    element.classList.add('animate');
                    
                    // Specific animations for different hero elements
                    if (element.dataset.animation === 'heroFadeIn') {
                        element.style.opacity = '1';
                        element.style.transform = 'translateY(0)';
                    } else if (element.dataset.animation === 'logoFloat') {
                        element.style.opacity = '1';
                        element.style.transform = 'translateY(0)';
                    } else if (element.dataset.animation === 'badgeSlide') {
                        // Priority loading for badges
                        element.style.opacity = '1';
                        element.style.transform = 'translateY(0)';
                        element.style.animation = 'badgeSlideUp 0.8s ease forwards';
                    } else if (element.dataset.animation === 'textSlideUp') {
                        element.style.opacity = '1';
                        element.style.transform = 'translateY(0)';
                    }
                }, parseFloat(delay) * 1000);
                
                heroObserver.unobserve(element);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe all hero animation elements with priority for badges
    document.querySelectorAll('[data-animation^="badge"]').forEach(element => {
        heroObserver.observe(element);
    });
    
    // Then observe other elements
    document.querySelectorAll('[data-animation^="hero"], [data-animation^="logo"], [data-animation^="text"]').forEach(element => {
        heroObserver.observe(element);
    });

    // Parallax effect for hero
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero-container');
        const heroPattern = document.querySelector('.hero-pattern');
        
        if (hero && heroPattern) {
            const speed = scrolled * 0.3;
            heroPattern.style.transform = `translate(${speed}px, ${speed}px)`;
        }
    });

    // Logo hover effects
    const logo = document.querySelector('.hero-logo-enhanced');
    if (logo) {
        logo.addEventListener('mouseenter', function() {
            const particles = document.querySelectorAll('.particle');
            particles.forEach((particle, index) => {
                setTimeout(() => {
                    particle.style.opacity = '1';
                    particle.style.transform = 'translateY(-20px) scale(1)';
                }, index * 100);
            });
        });

        logo.addEventListener('mouseleave', function() {
            const particles = document.querySelectorAll('.particle');
            particles.forEach(particle => {
                particle.style.opacity = '0';
                particle.style.transform = 'translateY(0px) scale(0.5)';
            });
        });
    }

    // Additional hover effects for contact cards
    const contactCards = document.querySelectorAll('.contact-card');
    contactCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Smooth scrolling for contact buttons
    const contactButtons = document.querySelectorAll('.btn-catalog, .btn-support');
    contactButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            // Add click animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
    
    // Fix for mobile keyboard viewport issues
    const searchInput = document.querySelector('.search-input');
    const body = document.body;
    let initialViewportHeight = window.innerHeight;
    
    function handleKeyboardOpen() {
        body.classList.add('keyboard-open');
    }
    
    function handleKeyboardClose() {
        body.classList.remove('keyboard-open');
    }
    
    // Detect keyboard appearance on mobile
    if (searchInput) {
        searchInput.addEventListener('focus', function() {
            if (window.innerWidth <= 768) {
                setTimeout(handleKeyboardOpen, 300);
            }
        });
        
        searchInput.addEventListener('blur', function() {
            if (window.innerWidth <= 768) {
                setTimeout(handleKeyboardClose, 300);
            }
        });
    }
    
    // Alternative method using resize event
    window.addEventListener('resize', function() {
        if (window.innerWidth <= 768) {
            const currentHeight = window.innerHeight;
            const heightDiff = initialViewportHeight - currentHeight;
            
            if (heightDiff > 150) { // Keyboard likely opened
                handleKeyboardOpen();
            } else {
                handleKeyboardClose();
            }
        }
    });
    
    // Handle login form inputs as well
    const loginInputs = document.querySelectorAll('#formulario-login input');
    loginInputs.forEach(input => {
        input.addEventListener('focus', function() {
            if (window.innerWidth <= 768) {
                setTimeout(handleKeyboardOpen, 300);
            }
        });
        
        input.addEventListener('blur', function() {
            if (window.innerWidth <= 768) {
                setTimeout(handleKeyboardClose, 300);
            }
        });
    });
    
    // Final verification - ensure numbers are correct
    setTimeout(() => {
        const statNumbers = document.querySelectorAll('.stat-number');
        statNumbers.forEach((element, index) => {
            const expectedValues = ['1000+', '5000+', '24/7', '99%'];
            const currentText = element.textContent.trim();
            
            if (currentText === '0+' || currentText === '0%' || currentText === '0/7' || currentText === '0') {
                console.warn('Fixing broken counter:', currentText, '-> Expected:', expectedValues[index]);
                if (expectedValues[index]) {
                    element.textContent = expectedValues[index];
                }
            }
        });
    }, 3000); // Check after 3 seconds
}); 