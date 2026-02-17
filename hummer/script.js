// Global scroll control - disable scrolling until video completes
let scrollingDisabled = true;

// Early video autoplay - try to play videos as soon as possible
(function() {
    const processedVideos = new Set();
    
    const tryPlayVideo = (video) => {
        if (!video || processedVideos.has(video)) return;
        
        // Disable all controls
        video.controls = false;
        video.removeAttribute('controls');
        video.setAttribute('controls', 'false');
        video.style.pointerEvents = 'none';
        
        // Ensure muted for autoplay
        video.muted = true;
        video.volume = 0;
        video.setAttribute('muted', 'true');
        
        // Set playsinline attributes
        video.setAttribute('playsinline', 'true');
        video.setAttribute('webkit-playsinline', 'true');
        video.setAttribute('x5-playsinline', 'true');
        video.setAttribute('x5-video-player-type', 'h5');
        video.setAttribute('x5-video-orientation', 'portraint');
        
        const playAttempt = async () => {
            try {
                video.muted = true;
                video.volume = 0;
                const promise = video.play();
                if (promise !== undefined) {
                    await promise;
                    console.log(`Video autoplay successful: ${video.id || 'unnamed'}`);
                    processedVideos.add(video);
                }
            } catch (err) {
                console.log(`Video autoplay blocked, will retry: ${video.id || 'unnamed'}`, err);
                // Retry with exponential backoff
                setTimeout(() => {
                    video.muted = true;
                    video.play().catch(() => {});
                }, 200);
                setTimeout(() => {
                    video.muted = true;
                    video.play().catch(() => {});
                }, 500);
            }
        };
        
        // Try immediately
        playAttempt();
        
        // Try on various events
        video.addEventListener('loadeddata', playAttempt, { once: true });
        video.addEventListener('canplay', playAttempt, { once: true });
        video.addEventListener('canplaythrough', playAttempt, { once: true });
        video.addEventListener('loadedmetadata', playAttempt, { once: true });
    };
    
    const tryPlayAllVideos = () => {
        const videos = document.querySelectorAll('video');
        videos.forEach(video => tryPlayVideo(video));
    };
    
    // Try immediately if DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', tryPlayAllVideos);
    } else {
        tryPlayAllVideos();
    }
    
    // Multiple retries with delays
    setTimeout(tryPlayAllVideos, 50);
    setTimeout(tryPlayAllVideos, 100);
    setTimeout(tryPlayAllVideos, 300);
    setTimeout(tryPlayAllVideos, 500);
    
    // Use MutationObserver to catch videos added dynamically
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeName === 'VIDEO') {
                    tryPlayVideo(node);
                } else if (node.querySelectorAll) {
                    node.querySelectorAll('video').forEach(video => tryPlayVideo(video));
                }
            });
        });
    });
    
    observer.observe(document.body || document.documentElement, {
        childList: true,
        subtree: true
    });
})();

// Prevent scroll function
const preventScroll = (e) => {
    if (scrollingDisabled) {
        e.preventDefault();
        e.stopPropagation();
        window.scrollTo(0, 0);
        return false;
    }
};

// Disable scrolling immediately (before DOM is ready)
(function() {
    if (document.body) {
        document.body.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.width = '100%';
    }
    if (document.documentElement) {
        document.documentElement.style.overflow = 'hidden';
    }
    
    // Prevent all scroll methods
    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('scroll', preventScroll, { passive: false });
    
    // Prevent keyboard scrolling (arrow keys, space, page up/down)
    window.addEventListener('keydown', (e) => {
        if (scrollingDisabled) {
            const keys = [32, 33, 34, 35, 36, 37, 38, 39, 40]; // space, page up/down, home/end, arrows
            if (keys.includes(e.keyCode)) {
                e.preventDefault();
                return false;
            }
        }
    });
})();

// Ensure scrolling is disabled when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    
    // Force scroll to top
    window.scrollTo(0, 0);
});

// Smooth scroll for in-page navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        // Re-enable scrolling when navigation link is clicked
        scrollingDisabled = false;
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
        
        // Remove scroll prevention listeners
        window.removeEventListener('wheel', preventScroll);
        window.removeEventListener('touchmove', preventScroll);
        window.removeEventListener('scroll', preventScroll);
        
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Navbar background on scroll
const navbar = document.querySelector('.navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.background = 'rgba(10, 10, 10, 0.98)';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.5)';
    } else {
        navbar.style.background = 'rgba(10, 10, 10, 0.95)';
        navbar.style.boxShadow = 'none';
    }
    
    lastScroll = currentScroll;
});

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.feature-card, .timeline-item, .gallery-item, .stat-item');
    
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Form submission handler
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form data
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            college: document.getElementById('college').value,
            message: document.getElementById('message').value
        };
        
        // Here you would typically send the data to a server
        // For now, we'll just show an alert
        alert('Thank you for your interest! Your message has been received. We will contact you soon.');
        
        // Reset form
        contactForm.reset();
    });
}

// Parallax effect for hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (hero) {
        const heroContent = hero.querySelector('.hero-content');
        const heroVisual = hero.querySelector('.hero-visual');
        
        if (scrolled < window.innerHeight) {
            if (heroContent) {
                heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
                heroContent.style.opacity = 1 - (scrolled / window.innerHeight) * 0.5;
            }
            if (heroVisual) {
                heroVisual.style.transform = `translateY(${scrolled * 0.2}px)`;
            }
        }
    }
});

// Add active class to current section in navigation
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Add typing effect to hero title (optional enhancement)
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.textContent = '';
    
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    
    type();
}

// Video background control
document.addEventListener('DOMContentLoaded', () => {
    const heroVideo = document.getElementById('hero-video');
    const pageBgVideo = document.getElementById('page-bg-video');
    const hummerTitle = document.getElementById('hummer-title');
    const heroButtons = document.getElementById('hero-buttons');
    
    // Control page background video visibility
    if (pageBgVideo) {
        console.log('Page background video element found');
        
        // Hide controls completely
        pageBgVideo.controls = false;
        pageBgVideo.removeAttribute('controls');
        pageBgVideo.setAttribute('controls', 'false');
        
        // Ensure video is muted for autoplay
        pageBgVideo.muted = true;
        pageBgVideo.volume = 0;
        pageBgVideo.setAttribute('muted', 'true');
        
        // Start video playing aggressively
        const playPageVideo = async () => {
            try {
                pageBgVideo.muted = true;
                pageBgVideo.volume = 0;
                const playPromise = pageBgVideo.play();
                
                if (playPromise !== undefined) {
                    await playPromise;
                    console.log('Page background video (hammer4.mp4) playing');
                }
            } catch (err) {
                console.log('Page bg video autoplay prevented:', err);
                // Retry after a short delay
                setTimeout(() => {
                    pageBgVideo.muted = true;
                    pageBgVideo.play().catch(e => console.log('Retry failed:', e));
                }, 100);
            }
        };
        
        // Try to play on multiple events
        pageBgVideo.addEventListener('loadeddata', playPageVideo);
        pageBgVideo.addEventListener('canplay', playPageVideo);
        pageBgVideo.addEventListener('canplaythrough', playPageVideo);
        
        // Try to play when video is ready
        pageBgVideo.addEventListener('loadedmetadata', () => {
            console.log('Page background video metadata loaded');
            playPageVideo();
        });
        
        // Also try to play immediately
        playPageVideo();
        
        // Hide page background video when on home section
        const handleScroll = () => {
            const heroSection = document.getElementById('home');
            if (heroSection) {
                const scrollPosition = window.pageYOffset || window.scrollY || document.documentElement.scrollTop;
                const heroHeight = heroSection.offsetHeight;
                
                if (scrollPosition < heroHeight - 100) {
                    // On home page - hide page bg video
                    pageBgVideo.style.opacity = '0';
                } else {
                    // Scrolled past home - show page bg video
                    pageBgVideo.style.opacity = '0.3';
                    console.log('Page background video visible at scroll position:', scrollPosition);
                }
            }
        };
        
        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Initial check
        
        // Handle video errors
        pageBgVideo.addEventListener('error', (e) => {
            console.error('Page background video error:', e);
            console.error('Video source:', pageBgVideo.src);
        });
    } else {
        console.error('Page background video element not found!');
    }
    
    // Function to show title and enable scrolling
    const showTitleAndEnableScroll = () => {
        console.log('Showing title and enabling scroll');
        if (hummerTitle) {
            hummerTitle.classList.add('visible');
        }
        if (heroButtons) {
            heroButtons.classList.add('visible');
        }
        
        // Enable scrolling
        scrollingDisabled = false;
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
        
        // Remove scroll prevention listeners
        window.removeEventListener('wheel', preventScroll);
        window.removeEventListener('touchmove', preventScroll);
        window.removeEventListener('scroll', preventScroll);
        
        // Hide scroll indicator
        const scrollIndicator = document.querySelector('.scroll-indicator');
        if (scrollIndicator) {
            scrollIndicator.style.display = 'none';
        }
    };
    
    if (heroVideo) {
        // Hide controls completely
        heroVideo.controls = false;
        heroVideo.removeAttribute('controls');
        heroVideo.setAttribute('controls', 'false');
        
        // Ensure video is muted for autoplay
        heroVideo.muted = true;
        heroVideo.setAttribute('muted', 'true');
        
        // Make video visible immediately
        heroVideo.classList.add('playing');
        
        // Aggressive autoplay function
        const forcePlayVideo = async () => {
            try {
                heroVideo.muted = true;
                heroVideo.volume = 0;
                const playPromise = heroVideo.play();
                
                if (playPromise !== undefined) {
                    await playPromise;
                    console.log('Video playing successfully');
                    heroVideo.classList.add('playing');
                }
            } catch (error) {
                console.log('Autoplay attempt failed:', error);
                // Retry after a short delay
                setTimeout(() => {
                    heroVideo.muted = true;
                    heroVideo.play().catch(e => console.log('Retry failed:', e));
                }, 100);
            }
        };
        
        // Try to play on multiple events to catch it as early as possible
        heroVideo.addEventListener('loadeddata', forcePlayVideo);
        heroVideo.addEventListener('canplay', forcePlayVideo);
        heroVideo.addEventListener('canplaythrough', forcePlayVideo);
        
        // Try to play immediately
        forcePlayVideo();
        
        // Show Hummer RC title 9 seconds after video starts
        const showTitleAtSeconds = 9;
        const onTimeUpdate = () => {
            if (heroVideo.currentTime >= showTitleAtSeconds && !hummerTitle.classList.contains('visible')) {
                heroVideo.removeEventListener('timeupdate', onTimeUpdate);
                console.log('Showing Hummer RC title at 9 seconds');
                heroVideo.classList.add('dimmed');
                if (hummerTitle) {
                    hummerTitle.classList.add('visible');
                }
                setTimeout(() => {
                    if (heroButtons) {
                        heroButtons.classList.add('visible');
                    }
                }, 300);
                showTitleAndEnableScroll();
            }
        };
        heroVideo.addEventListener('timeupdate', onTimeUpdate);
        
        heroVideo.addEventListener('ended', () => {
            heroVideo.pause();
            if (!hummerTitle.classList.contains('visible')) {
                heroVideo.classList.add('dimmed');
                if (hummerTitle) hummerTitle.classList.add('visible');
                if (heroButtons) heroButtons.classList.add('visible');
                showTitleAndEnableScroll();
            }
        });
        
        // Handle video load error
        heroVideo.addEventListener('error', (e) => {
            console.error('Video error:', e);
            // Show content if video fails to load and enable scrolling
            showTitleAndEnableScroll();
        });
        
        // Fallback: if video metadata doesn't load, show content after a delay
        setTimeout(() => {
            if (heroVideo.readyState === 0 || !hummerTitle.classList.contains('visible')) {
                console.log('Video not loading or title not shown, showing content as fallback');
                showTitleAndEnableScroll();
            }
        }, 3000); // Reduced timeout to 3 seconds
        
        // Additional fallback: Show title and enable scroll after 5 seconds regardless
        setTimeout(() => {
            if (!hummerTitle.classList.contains('visible') || scrollingDisabled) {
                console.log('Force showing title and enabling scroll after timeout');
                showTitleAndEnableScroll();
            }
        }, 5000);
    } else {
        console.error('Video element not found');
        // If video element doesn't exist, show content immediately
        showTitleAndEnableScroll();
    }
});

// User interaction handler - play videos on any user interaction
let videoPlayedOnce = false;
const playVideoOnInteraction = () => {
    const heroVideo = document.getElementById('hero-video');
    const pageBgVideo = document.getElementById('page-bg-video');
    
    if (heroVideo && !videoPlayedOnce && heroVideo.paused) {
        heroVideo.muted = true;
        heroVideo.play().then(() => {
            console.log('Hero video played after user interaction');
            videoPlayedOnce = true;
        }).catch(err => {
            console.log('Failed to play hero video after interaction:', err);
        });
    }
    
    if (pageBgVideo && pageBgVideo.paused) {
        pageBgVideo.muted = true;
        pageBgVideo.play().then(() => {
            console.log('Background video played after user interaction');
        }).catch(err => {
            console.log('Failed to play background video after interaction:', err);
        });
    }
};

// Add event listeners for user interaction
['click', 'touchstart', 'keydown', 'mousedown'].forEach(event => {
    document.addEventListener(event, playVideoOnInteraction, { once: true, passive: true });
});

// Initialize on page load
window.addEventListener('load', () => {
    console.log('Hummer RC website loaded successfully!');
    
    // Final attempt to play videos on page load
    const heroVideo = document.getElementById('hero-video');
    const pageBgVideo = document.getElementById('page-bg-video');
    
    if (heroVideo && heroVideo.paused) {
        heroVideo.muted = true;
        heroVideo.play().catch(err => {
            console.log('Final hero video autoplay attempt failed:', err);
        });
    }
    
    if (pageBgVideo && pageBgVideo.paused) {
        pageBgVideo.muted = true;
        pageBgVideo.play().catch(err => {
            console.log('Final background video autoplay attempt failed:', err);
        });
    }
    
    // Final fallback: Ensure title is shown and scrolling is enabled after page loads
    setTimeout(() => {
        const hummerTitle = document.getElementById('hummer-title');
        const heroButtons = document.getElementById('hero-buttons');
        
        if (hummerTitle && !hummerTitle.classList.contains('visible')) {
            console.log('Final fallback: Showing title and enabling scroll');
            hummerTitle.classList.add('visible');
            if (heroButtons) {
                heroButtons.classList.add('visible');
            }
        }
        
        if (scrollingDisabled) {
            console.log('Final fallback: Enabling scroll');
            scrollingDisabled = false;
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
            window.removeEventListener('wheel', preventScroll);
            window.removeEventListener('touchmove', preventScroll);
            window.removeEventListener('scroll', preventScroll);
        }
    }, 6000); // 6 seconds after page load
});

