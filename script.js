// Premium Website Script with Smooth Animations

// Prevent scroll restoration on page reload
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

// Scroll to top on page load
window.addEventListener('load', function() {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
});

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Ensure we start at the top
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    
    initializeLoadingScreen();
});

// Loading Screen Initialization
function initializeLoadingScreen() {
const loadingScreen = document.getElementById('loadingScreen');
    const mainWebsite = document.getElementById('mainWebsite');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
    const statusTextLoading = document.getElementById('statusTextLoading');

    if (!loadingScreen || !progressFill || !progressPercent) {
        console.error('Loading screen elements not found');
        if (mainWebsite) {
            mainWebsite.style.display = 'block';
        }
        return;
    }

    // Status messages for loading
const statusMessages = [
        "Initializing Workshop",
        "Calibrating Systems",
    "Preparing Flight Path",
        "Loading FPV Experience",
    "Ready for Takeoff"
];

    let progress = 0;
    const loadingDuration = 3000; // 3 seconds for smooth animation
    const startTime = Date.now();
let currentStatusIndex = 0;

    function updateStatusText() {
        if (statusTextLoading && currentStatusIndex < statusMessages.length) {
            statusTextLoading.textContent = statusMessages[currentStatusIndex];
            statusTextLoading.style.opacity = '1';
        }
    }

    function updateLoadingProgress() {
        const elapsed = Date.now() - startTime;
        progress = Math.min((elapsed / loadingDuration) * 100, 100);
        
        if (progressFill) {
    progressFill.style.width = progress + '%';
        }
        if (progressPercent) {
    progressPercent.textContent = Math.floor(progress) + '%';
        }

        // Update status text
    const newStatusIndex = Math.floor((progress / 100) * (statusMessages.length - 1));
    if (newStatusIndex !== currentStatusIndex && newStatusIndex < statusMessages.length) {
        currentStatusIndex = newStatusIndex;
            updateStatusText();
    }

    if (progress < 100) {
            requestAnimationFrame(updateLoadingProgress);
    } else {
            if (statusTextLoading) {
                statusTextLoading.textContent = statusMessages[statusMessages.length - 1];
                statusTextLoading.style.opacity = '1';
            }
            // Loading complete
            setTimeout(() => {
                if (loadingScreen) {
                    loadingScreen.classList.add('fade-out');
                }
                
                setTimeout(() => {
                    if (loadingScreen) {
                        loadingScreen.style.display = 'none';
                    }
                    if (mainWebsite) {
                        // Remove inline style that might be blocking display
                        mainWebsite.removeAttribute('style');
                        mainWebsite.style.display = 'block';
                        mainWebsite.style.opacity = '1';
                        mainWebsite.classList.add('show');
                        
                        // Verify all sections are present
                        const sections = document.querySelectorAll('section');
                        
                        // Force hero to always take full viewport height (prevents collision with second page)
                        const heroSection = document.getElementById('heroSection');
                        if (heroSection) {
                            heroSection.style.opacity = '1';
                            heroSection.style.transform = 'translateY(0)';
                            heroSection.style.visibility = 'visible';
                            heroSection.style.display = 'flex'; // Ensure flex since we changed CSS to flex
                            heroSection.style.position = 'relative';
                            // Allow content to grow naturally - removed fixed height/max-height constraints
                            heroSection.style.setProperty('min-height', '100vh', 'important');
                            heroSection.style.removeProperty('height');
                            heroSection.style.removeProperty('max-height');
                            heroSection.classList.add('visible');
                        }
                        
                        // Other sections: stack below hero, only add .visible when scrolled into view (no overlap)
                        sections.forEach(section => {
                            if (section.id === 'heroSection') return; // already handled above
                            section.style.display = 'block';
                            section.style.visibility = 'visible';
                            section.style.position = 'relative';
                            section.style.height = 'auto';
                            section.style.minHeight = '100vh';
                            section.style.removeProperty('max-height');
                            // Do NOT add .visible here – let scroll observer add it when in viewport
                        });
                        
                        // Ensure body and html allow scrolling
                        document.body.style.overflowY = 'auto';
                        document.body.style.height = 'auto';
                        document.documentElement.style.overflowY = 'auto';
                        document.documentElement.style.height = 'auto';
                        
                        // Ensure main website has proper height
                        if (mainWebsite) {
                            mainWebsite.style.height = 'auto';
                            mainWebsite.style.minHeight = '100vh';
                        }
                        
                        // Initialize main website immediately
                        initMainWebsite();
                    } else {
                        console.error('Main website element not found!');
                    }
                }, 300); // Minimal fade out duration
            }, 50); // Minimal delay
        }
    }

    // Start drone animation
    startDroneAnimation();
    
    // Start loading progress
    updateLoadingProgress();
}

// Drone animation for loading screen
function startDroneAnimation() {
    const droneLoading = document.getElementById('droneLoading');
    if (!droneLoading) {
        console.log('Drone element not found, retrying...');
        setTimeout(startDroneAnimation, 100);
        return;
    }
    
    // Phase 1: Drone enters
    droneLoading.style.animation = 'droneEnterLoading 2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards';

    setTimeout(() => {
        // Phase 2: Drone figure-8
        droneLoading.style.animation = 'droneFigure8Loading 3s ease-in-out forwards';

        setTimeout(() => {
            // Phase 3: Drone hovers
            droneLoading.style.animation = 'droneHoverLoading 1.5s ease-out forwards';

            setTimeout(() => {
                // Phase 4: Final spin
                droneLoading.style.animation = 'droneFinalSpinLoading 2s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards';
    }, 1500);
        }, 3000);
    }, 2000);
}

// Add CSS animations for loading drone (add once)
if (!document.getElementById('loading-drone-animations')) {
    const loadingStyle = document.createElement('style');
    loadingStyle.id = 'loading-drone-animations';
    loadingStyle.textContent = `
        @keyframes droneEnterLoading {
            0% {
                transform: translate(400px, -400px) scale(0.2) rotate(-180deg);
            opacity: 0;
        }
            50% {
                transform: translate(100px, -100px) scale(0.6) rotate(-90deg);
                opacity: 0.7;
            }
        100% {
            transform: translate(0, 0) scale(1) rotate(0deg);
            opacity: 1;
        }
    }
    
        @keyframes droneFigure8Loading {
            0% { transform: translate(0, 0) rotate(0deg) scale(1); }
            12.5% { transform: translate(60px, -40px) rotate(15deg) scale(1.05); }
            25% { transform: translate(80px, 0px) rotate(0deg) scale(1.1); }
            37.5% { transform: translate(60px, 40px) rotate(-15deg) scale(1.05); }
            50% { transform: translate(0, 0) rotate(0deg) scale(1); }
            62.5% { transform: translate(-60px, -40px) rotate(-15deg) scale(1.05); }
            75% { transform: translate(-80px, 0px) rotate(0deg) scale(1.1); }
            87.5% { transform: translate(-60px, 40px) rotate(15deg) scale(1.05); }
            100% { transform: translate(0, 0) rotate(0deg) scale(1); }
        }
        
        @keyframes droneHoverLoading {
            0% { transform: translate(0, 0) rotate(0deg) scale(1); }
            25% { transform: translate(0, -15px) rotate(5deg) scale(1.05); }
            50% { transform: translate(0, 0) rotate(0deg) scale(1); }
            75% { transform: translate(0, -10px) rotate(-5deg) scale(1.03); }
            100% { transform: translate(0, 0) rotate(0deg) scale(1); }
        }
        
        @keyframes droneFinalSpinLoading {
            0% { transform: translate(0, 0) rotate(0deg) scale(1); }
            25% { transform: translate(0, -20px) rotate(90deg) scale(1.15); }
            50% { transform: translate(0, -30px) rotate(180deg) scale(1.2); }
            75% { transform: translate(0, -20px) rotate(270deg) scale(1.15); }
            100% { transform: translate(0, 0) rotate(360deg) scale(1); }
        }
    `;
    document.head.appendChild(loadingStyle);
}

// This code is now inside initializeLoadingScreen function

// Main Website Initialization
function initMainWebsite() {
    // Optimized Smooth Parallax Effect for Images
    const parallaxImages = document.querySelectorAll('.parallax-image');
    let ticking = false;
    let lastScrollY = window.scrollY;
    
    // Pre-calculate section positions to avoid layout thrashing
    const parallaxData = Array.from(parallaxImages).map(img => {
        const section = img.closest('.showcase-section');
        if (!section) return null;
        return {
            img: img,
            section: section,
            sectionTop: section.offsetTop,
            sectionHeight: section.offsetHeight
        };
    }).filter(item => item !== null);
    
    function updateParallax() {
        const scrolled = window.scrollY;
        const viewportHeight = window.innerHeight;
        
        parallaxData.forEach(({ img, sectionTop, sectionHeight }) => {
            // Calculate if section is in viewport without getBoundingClientRect
            const sectionBottom = sectionTop + sectionHeight;
            const isInViewport = scrolled + viewportHeight > sectionTop && scrolled < sectionBottom;
            
            if (isInViewport) {
                const speed = 0.1; // Reduced speed for smoother effect
                const sectionScroll = scrolled - sectionTop;
                const yPos = Math.max(-30, Math.min(30, -(sectionScroll * speed)));
                // Use translate3d for GPU acceleration
                img.style.transform = `translate3d(0, ${yPos}px, 0) scale(1.05)`;
            } else {
                // Reset transform when out of viewport
                img.style.transform = 'translate3d(0, 0, 0) scale(1.05)';
            }
        });
        
        ticking = false;
    }
    
    // Optimized scroll handler with better throttling
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateParallax();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
    
    // Scroll Reveal Animations - Smoother
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px 0px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Stop observing once visible for performance
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe all sections including hero
    const allSections = document.querySelectorAll('.showcase-section, .gallery-section, .video-showcase, .features-section, .offer-section-full, .technical-features-section, .workshop-structure-section, .about-section-full, .hero-fullscreen, .stats-strip');
    allSections.forEach(section => {
        // Check if section is already in viewport when page loads
        const rect = section.getBoundingClientRect();
        const isInViewport = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (isInViewport) {
            // Immediately add visible class if already in viewport
            section.classList.add('visible');
            if (section.classList.contains('stats-strip')) animateStatsCounter();
        }
        
        observer.observe(section);
    });

    // Stats strip: animate counter when it becomes visible
    const statsStrip = document.querySelector('.stats-strip');
    if (statsStrip) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    animateStatsCounter();
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        statsObserver.observe(statsStrip);
    }

    function animateStatsCounter() {
        const statNumbers = document.querySelectorAll('.stat-number[data-count]');
        statNumbers.forEach(el => {
            const target = parseInt(el.getAttribute('data-count'), 10);
            if (isNaN(target) || el._animated) return;
            el._animated = true;
            const duration = 1800;
            const start = performance.now();
            function step(now) {
                const t = Math.min((now - start) / duration, 1);
                const easeOut = 1 - Math.pow(1 - t, 3);
                const current = Math.floor(easeOut * target);
                el.textContent = current;
                if (t < 1) requestAnimationFrame(step);
                else el.textContent = target;
            }
            requestAnimationFrame(step);
        });
    }

    // Nav bar: add .scrolled when user scrolls
    const skyNav = document.getElementById('skyNav');
    if (skyNav) {
        function updateNavScroll() {
            if (window.scrollY > 80) skyNav.classList.add('scrolled');
            else skyNav.classList.remove('scrolled');
        }
        window.addEventListener('scroll', updateNavScroll, { passive: true });
        updateNavScroll();
    }
    
    // Gallery Hover Effects
    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach((item, index) => {
        item.addEventListener('mouseenter', () => {
            galleryItems.forEach((otherItem, otherIndex) => {
                if (otherIndex !== index) {
                    otherItem.style.opacity = '0.5';
                    otherItem.style.transform = 'scale(0.95)';
                }
            });
        });
        
        item.addEventListener('mouseleave', () => {
            galleryItems.forEach(otherItem => {
                otherItem.style.opacity = '1';
                otherItem.style.transform = 'scale(1)';
            });
        });
    });
    
    // Video Controls - Only play on button click
    const showcaseVideo = document.getElementById('showcaseVideo');
    const playPauseBtn = document.getElementById('playPauseBtn');
    
    if (showcaseVideo && playPauseBtn) {
        // Ensure video doesn't autoplay - force pause on load
        showcaseVideo.autoplay = false;
        showcaseVideo.muted = false;
        showcaseVideo.loop = false;
        showcaseVideo.pause();
        showcaseVideo.currentTime = 0;
        
        // Initial state - show play button
        playPauseBtn.textContent = '▶';
        playPauseBtn.style.opacity = '1';
        playPauseBtn.style.display = 'flex';
        
        // Play button click handler
        playPauseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (showcaseVideo.paused) {
                showcaseVideo.play().then(() => {
                    playPauseBtn.textContent = '⏸';
                }).catch(err => {
                    console.log('Video play error:', err);
                });
            } else {
                showcaseVideo.pause();
                playPauseBtn.textContent = '▶';
            }
        });
        
        // Update button when video plays/pauses
        showcaseVideo.addEventListener('play', () => {
            playPauseBtn.textContent = '⏸';
        });
        
        showcaseVideo.addEventListener('pause', () => {
            playPauseBtn.textContent = '▶';
        });
        
        // Auto-hide controls when playing
        let hideTimeout;
        const videoContainer = document.querySelector('.video-container-large');
        
        if (videoContainer) {
            videoContainer.addEventListener('mousemove', () => {
                playPauseBtn.style.opacity = '1';
                clearTimeout(hideTimeout);
                hideTimeout = setTimeout(() => {
                    if (!showcaseVideo.paused) {
                        playPauseBtn.style.opacity = '0.7';
                    }
                }, 3000);
            });
            
            videoContainer.addEventListener('mouseleave', () => {
                if (!showcaseVideo.paused) {
                    playPauseBtn.style.opacity = '0.7';
                }
            });
        }
    }
    
    // Smooth Scroll for Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Free scroll – no one-scroll-per-slide; user can scroll normally through the whole page
    
    // Hero Video Auto-play (keep original behavior for hero section)
    const heroVideo = document.getElementById('heroVideo');
    if (heroVideo) {
        heroVideo.play().catch(() => {
            // Autoplay failed, user interaction required
        });
    }
    
    // Ensure showcase video doesn't autoplay
    const showcaseVideoCheck = document.getElementById('showcaseVideo');
    if (showcaseVideoCheck) {
        showcaseVideoCheck.pause();
        showcaseVideoCheck.currentTime = 0;
    }
    
    // Show scroll indicator in hero section and hide when scrolling past
    const scrollIndicator = document.querySelector('.scroll-indicator');
    const heroSectionElement = document.getElementById('heroSection');
    
    if (scrollIndicator && heroSectionElement) {
        // Ensure scroll indicator is visible initially and animated
        scrollIndicator.style.display = 'flex';
        scrollIndicator.style.opacity = '1';
        scrollIndicator.style.visibility = 'visible';
        scrollIndicator.style.animation = 'none'; // Remove any conflicting animation
        
        // Force arrow animation to work
        const arrow = scrollIndicator.querySelector('.arrow');
        if (arrow) {
            arrow.style.animation = 'arrowBounce 2s ease-in-out infinite';
        }
        
        // Pre-calculate hero bottom to avoid layout recalculation
        const heroBottom = heroSectionElement.offsetTop + heroSectionElement.offsetHeight;
        let indicatorTicking = false;
        
        // Use Intersection Observer for better performance
        const indicatorObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    scrollIndicator.style.opacity = '1';
                    scrollIndicator.style.visibility = 'visible';
                } else {
                    scrollIndicator.style.opacity = '0';
                    scrollIndicator.style.visibility = 'hidden';
                    scrollIndicator.style.pointerEvents = 'none';
                }
            });
        }, { threshold: 0.5 });
        
        indicatorObserver.observe(heroSectionElement);
    }
    
    // Ensure showcase images and videos are visible and loaded
    const showcaseImages = document.querySelectorAll('.showcase-image:not(.showcase-video)');
    const showcaseVideos = document.querySelectorAll('.showcase-video');
    
    // Handle images
    showcaseImages.forEach(img => {
        // Force image to load
        if (img.complete && img.naturalHeight !== 0) {
            img.style.opacity = '1';
            img.classList.add('loaded');
        } else {
            img.addEventListener('load', function() {
                this.style.opacity = '1';
                this.classList.add('loaded');
            });
            img.addEventListener('error', function() {
                // If image fails, ensure fallback is visible
                this.style.opacity = '1';
                this.style.background = '#000000';
            });
        }
    });
    
    // Lazy load videos - only load when they come into viewport
    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const video = entry.target;
                // Only load videos that have preload="none"
                if (video.getAttribute('preload') === 'none') {
                    video.setAttribute('preload', 'auto');
                    video.load(); // Force load
                }
                video.style.opacity = '1';
                video.classList.add('loaded');
                
                // Play video if it has autoplay
                if (video.hasAttribute('autoplay')) {
                    video.play().catch(err => {
                        console.log('Video autoplay prevented:', err);
                    });
                }
                videoObserver.unobserve(video);
            }
        });
    }, { rootMargin: '100px' }); // Start loading 100px before entering viewport
    
    // Handle videos with lazy loading
    showcaseVideos.forEach(video => {
        // Only observe videos that aren't immediately visible
        const rect = video.getBoundingClientRect();
        const isInViewport = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (isInViewport) {
            // Video is already visible, load it
            video.style.opacity = '1';
            video.classList.add('loaded');
            if (video.hasAttribute('autoplay')) {
                video.play().catch(err => {
                    console.log('Video autoplay prevented:', err);
                });
            }
        } else {
            // Video is not visible, observe it
            videoObserver.observe(video);
        }
    });
    
    // Image Lazy Loading with Fade-in (for other images)
    const otherImages = document.querySelectorAll('img:not(.showcase-image)');
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '0';
                entry.target.style.transition = 'opacity 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                }, 100);
                imageObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    otherImages.forEach(img => {
        if (!img.complete) {
            img.style.opacity = '0';
            imageObserver.observe(img);
        }
    });
    
    // Auto-detect and add additional gallery images
    // Disabled to prevent 404 errors - gallery images are already in HTML
    // autoAddGalleryImages();
    
    
    // Gallery Image Zoom on Click
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const img = item.querySelector('.gallery-image');
            if (img) {
                // Create fullscreen overlay
                const overlay = document.createElement('div');
                overlay.style.cssText = `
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
                    cursor: pointer;
                    opacity: 0;
                    transition: opacity 0.3s ease;
                `;
                
                const fullscreenImg = document.createElement('img');
                fullscreenImg.src = img.src;
                fullscreenImg.style.cssText = `
                    max-width: 90%;
                    max-height: 90%;
                    object-fit: contain;
                    transform: scale(0.8);
                    transition: transform 0.3s ease;
                `;
                
                overlay.appendChild(fullscreenImg);
                document.body.appendChild(overlay);
                
                setTimeout(() => {
                    overlay.style.opacity = '1';
                    fullscreenImg.style.transform = 'scale(1)';
                }, 10);
                
                overlay.addEventListener('click', () => {
                    overlay.style.opacity = '0';
                    fullscreenImg.style.transform = 'scale(0.8)';
    setTimeout(() => {
                        document.body.removeChild(overlay);
                    }, 300);
                });
            }
        });
    });
    
    // Contact form submit - prevent default, show feedback
    const contactForm = document.getElementById('contactForm');
    const contactFormMessage = document.getElementById('contactFormMessage');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            var btn = this.querySelector('.btn-primary, .contact-form-submit');
            if (btn) {
                var origText = btn.textContent;
                btn.textContent = 'SENT!';
                btn.disabled = true;
                if (contactFormMessage) {
                    contactFormMessage.textContent = "Thanks! We'll be in touch soon.";
                }
                setTimeout(function() {
                    btn.textContent = origText;
                    btn.disabled = false;
                    if (contactFormMessage) contactFormMessage.textContent = '';
                }, 3500);
            }
        });
    }
    
    // Parallax is already handled above with updateParallax function
}

// Handle video errors gracefully
document.querySelectorAll('video').forEach(video => {
    video.addEventListener('error', () => {
        console.log('Video failed to load, continuing without it');
    });
});

// Auto-add additional gallery images - DISABLED to prevent 404 errors
// Gallery images are already defined in HTML, no need to auto-add
// function autoAddGalleryImages() {
//     // Disabled - causes 404 errors
// }

// Preload images for smooth transitions (only existing images)
function preloadImages() {
    const imageSources = [
        'Drone Remote Controller with Live Feed1.jpeg',
        'Drone Remote Controller with Live Feed2.jpeg',
        'Engineer_Instructor with Drone Controller1.jpeg',
        'REMOTE.png',
        'components parts.png',
        'workshop gallery(132).jpg',
        'workshop gallery(133).JPG',
        'wmremove-transformed.jpeg',
        'wmremove-transformed (1).jpeg',
        'wmremove-transformed (1).jpeg',
        'logo.png'
    ];
    
    imageSources.forEach(src => {
        const img = new Image();
        // Silent error handling - don't show 404s in console
        img.onerror = () => {}; // Silent fail
        img.src = src;
    });
}

// Start preloading
preloadImages();
