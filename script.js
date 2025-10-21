// ===========================
// NAVIGATION SCROLL EFFECT
// ===========================

const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// ===========================
// MOBILE MENU TOGGLE
// ===========================

navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');

    // Animate hamburger menu
    const spans = navToggle.querySelectorAll('span');
    if (navMenu.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
    } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
    }
});

// Close mobile menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const spans = navToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
    });
});

// ===========================
// ACTIVE NAVIGATION LINK
// ===========================

const sections = document.querySelectorAll('section[id]');

function updateActiveLink() {
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => link.classList.remove('active'));
            if (navLink) {
                navLink.classList.add('active');
            }
        }
    });
}

window.addEventListener('scroll', updateActiveLink);

// ===========================
// SMOOTH SCROLL
// ===========================

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetSection = document.querySelector(targetId);

        if (targetSection) {
            const offsetTop = targetSection.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// ===========================
// SCROLL ANIMATIONS
// ===========================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe all elements that should fade in
const fadeElements = document.querySelectorAll('.player-card, .achievement-card, .news-card, .gallery-item');
fadeElements.forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
});

// ===========================
// PLAYER CARDS INTERACTION
// ===========================

const playerCards = document.querySelectorAll('.player-card');

playerCards.forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.setProperty('--rotate-x', '0deg');
        this.style.setProperty('--rotate-y', '0deg');
    });

    card.addEventListener('mousemove', function(e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;

        this.style.transform = `translateY(-10px) perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
});

// ===========================
// NEWSLETTER FORM
// ===========================

const newsletterForm = document.getElementById('newsletterForm');

newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterForm.querySelector('input[type="email"]').value;

    // Create success message
    const successMessage = document.createElement('div');
    successMessage.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #C1272D, #006233);
        color: white;
        padding: 30px 50px;
        border-radius: 15px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        text-align: center;
        animation: fadeIn 0.3s ease;
    `;
    successMessage.innerHTML = `
        <h3 style="margin-bottom: 10px; font-size: 1.5rem;">Merci de votre inscription!</h3>
        <p style="opacity: 0.9;">Vous recevrez bientôt nos actualités sur ${email}</p>
    `;

    document.body.appendChild(successMessage);

    // Reset form
    newsletterForm.reset();

    // Remove message after 3 seconds
    setTimeout(() => {
        successMessage.style.opacity = '0';
        successMessage.style.transform = 'translate(-50%, -50%) scale(0.8)';
        successMessage.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(successMessage);
        }, 300);
    }, 3000);
});

// ===========================
// STATS COUNTER ANIMATION
// ===========================

const statNumbers = document.querySelectorAll('.stat-number');
let hasAnimated = false;

function animateStats() {
    if (hasAnimated) return;

    const heroSection = document.querySelector('.hero');
    const heroRect = heroSection.getBoundingClientRect();

    if (heroRect.top < window.innerHeight && heroRect.bottom > 0) {
        hasAnimated = true;

        statNumbers.forEach((stat, index) => {
            const text = stat.textContent;
            const isNumber = !isNaN(text);

            if (isNumber) {
                const targetNumber = parseInt(text);
                let currentNumber = 0;
                const increment = targetNumber / 50;
                const duration = 2000;
                const stepTime = duration / 50;

                const counter = setInterval(() => {
                    currentNumber += increment;
                    if (currentNumber >= targetNumber) {
                        stat.textContent = targetNumber;
                        clearInterval(counter);
                    } else {
                        stat.textContent = Math.floor(currentNumber);
                    }
                }, stepTime);
            }
        });
    }
}

window.addEventListener('scroll', animateStats);
window.addEventListener('load', animateStats);

// ===========================
// GALLERY LIGHTBOX
// ===========================

const galleryItems = document.querySelectorAll('.gallery-item');

galleryItems.forEach(item => {
    item.addEventListener('click', function() {
        const overlay = this.querySelector('.gallery-overlay');
        const title = overlay.querySelector('h3').textContent;
        const description = overlay.querySelector('p').textContent;

        // Create lightbox
        const lightbox = document.createElement('div');
        lightbox.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.95);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            padding: 20px;
            cursor: pointer;
            animation: fadeIn 0.3s ease;
        `;

        lightbox.innerHTML = `
            <div style="max-width: 900px; text-align: center;">
                <h2 style="color: white; font-size: 2.5rem; margin-bottom: 15px;">${title}</h2>
                <p style="color: rgba(255, 255, 255, 0.8); font-size: 1.2rem; margin-bottom: 30px;">${description}</p>
                <div style="width: 100%; height: 500px; background: ${this.querySelector('.gallery-image').style.background}; border-radius: 15px; margin-bottom: 20px;"></div>
                <p style="color: rgba(255, 255, 255, 0.6);">Cliquez n'importe où pour fermer</p>
            </div>
        `;

        document.body.appendChild(lightbox);
        document.body.style.overflow = 'hidden';

        lightbox.addEventListener('click', () => {
            lightbox.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(lightbox);
                document.body.style.overflow = 'auto';
            }, 300);
        });
    });
});

// ===========================
// PARALLAX EFFECT ON HERO
// ===========================

const hero = document.querySelector('.hero');

window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const heroContent = document.querySelector('.hero-content');

    if (heroContent && scrolled < window.innerHeight) {
        heroContent.style.transform = `translateY(${scrolled * 0.5}px)`;
        heroContent.style.opacity = 1 - (scrolled / window.innerHeight);
    }
});

// ===========================
// TIMELINE SCROLL ANIMATION
// ===========================

const timelineItems = document.querySelectorAll('.timeline-item');

const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, {
    threshold: 0.2
});

timelineItems.forEach(item => {
    timelineObserver.observe(item);
});

// ===========================
// RANDOM ACHIEVEMENT SPARKLE
// ===========================

const achievementCards = document.querySelectorAll('.achievement-card');

function createSparkle(card) {
    const sparkle = document.createElement('div');
    sparkle.style.cssText = `
        position: absolute;
        width: 4px;
        height: 4px;
        background: #FFD700;
        border-radius: 50%;
        pointer-events: none;
        animation: sparkleAnimation 1s ease-out forwards;
    `;

    const x = Math.random() * card.offsetWidth;
    const y = Math.random() * card.offsetHeight;
    sparkle.style.left = x + 'px';
    sparkle.style.top = y + 'px';

    card.appendChild(sparkle);

    setTimeout(() => {
        card.removeChild(sparkle);
    }, 1000);
}

// Add sparkle animation CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes sparkleAnimation {
        0% {
            transform: scale(0) translateY(0);
            opacity: 1;
        }
        100% {
            transform: scale(1) translateY(-30px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

achievementCards.forEach(card => {
    card.addEventListener('mouseenter', function() {
        const interval = setInterval(() => {
            createSparkle(this);
        }, 200);

        this.addEventListener('mouseleave', () => {
            clearInterval(interval);
        }, { once: true });
    });
});

// ===========================
// NEWS CARDS HOVER EFFECT
// ===========================

const newsCards = document.querySelectorAll('.news-card');

newsCards.forEach(card => {
    card.addEventListener('mouseenter', function() {
        const otherCards = Array.from(newsCards).filter(c => c !== this);
        otherCards.forEach(c => {
            c.style.opacity = '0.6';
            c.style.transform = 'scale(0.98)';
        });
    });

    card.addEventListener('mouseleave', function() {
        newsCards.forEach(c => {
            c.style.opacity = '1';
            c.style.transform = 'scale(1)';
        });
    });
});

// ===========================
// PAGE LOAD ANIMATION
// ===========================

window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';

    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// ===========================
// CONSOLE MESSAGE
// ===========================

console.log('%c⚽ LIONS DE L\'ATLAS ⚽', 'color: #C1272D; font-size: 24px; font-weight: bold; text-shadow: 2px 2px 4px #006233;');
console.log('%cDév Dima Maghrib! 🇲🇦', 'color: #006233; font-size: 16px; font-weight: bold;');
console.log('%cSite créé avec passion pour les supporters marocains', 'color: #666; font-size: 12px;');
