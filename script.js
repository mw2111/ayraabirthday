document.addEventListener("DOMContentLoaded", () => {
    
    /* ==========================================================================
       1. SCROLL PROGRESS BAR
       ========================================================================== */
    const progressBar = document.getElementById('scroll-progress');
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        progressBar.style.width = `${scrollPercent}%`;
    }, { passive: true });


    /* ==========================================================================
       2. BACKGROUND PARTICLE SYSTEM
       ========================================================================== */
    const particleContainer = document.getElementById('particle-container');
    const symbols = ['✧', '♡', '☁', '❀', '❄', '⋆'];
    const MAX_PARTICLES = 40;
    
    function createParticle() {
        if (particleContainer.childElementCount > MAX_PARTICLES) return;

        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        
        const startPosX = Math.random() * 100; // vw
        const duration = Math.random() * 8 + 7; // 7s to 15s fall time
        const fontSize = Math.random() * 1 + 0.8; // 0.8rem to 1.8rem
        
        particle.style.left = `${startPosX}vw`;
        particle.style.animationDuration = `${duration}s`;
        particle.style.fontSize = `${fontSize}rem`;

        particleContainer.appendChild(particle);

        setTimeout(() => {
            if (particleContainer.contains(particle)) {
                particle.remove();
            }
        }, duration * 1000);
    }
    setInterval(createParticle, 400);


    /* ==========================================================================
       3. AUDIO MANAGEMENT (AUTOPLAY ON FIRST INTERACTION)
       ========================================================================== */
    const bgMusic = document.getElementById('bg-music');
    const musicBtn = document.getElementById('music-btn');
    const musicIcon = document.getElementById('music-icon');
    let isPlaying = false;

    // Fungsi utama pemutar musik
    function playMusic() {
        if (!isPlaying) {
            bgMusic.play().then(() => {
                isPlaying = true;
                musicIcon.textContent = '⏸️'; 
                musicBtn.classList.add('playing'); // Menjalankan animasi denyut
            }).catch(err => console.log("Autoplay prevented by browser:", err));
        }
    }

    // Memicu musik pada interaksi (sentuh/klik) pertama di seluruh dokumen
    ['click', 'touchstart', 'pointerdown'].forEach(evt => {
        document.body.addEventListener(evt, () => {
            playMusic();
        }, { once: true }); // event hanya berjalan 1 kali (sangat ringan)
    });

    // Kontrol Tombol Musik (Play / Pause / Resume)
    musicBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Mencegah konflik dengan listener global
        if (isPlaying) {
            bgMusic.pause();
            musicIcon.textContent = '▶️';
            musicBtn.classList.remove('playing');
        } else {
            bgMusic.play();
            musicIcon.textContent = '⏸️';
            musicBtn.classList.add('playing');
        }
        isPlaying = !isPlaying;
    });


    /* ==========================================================================
       4. SPLASH SCREEN TO MAIN CONTENT
       ========================================================================== */
    const splashScreen = document.getElementById('splash-screen');
    const mainContent = document.getElementById('main-content');
    const enterBtn = document.getElementById('enter-btn');

    enterBtn.addEventListener('click', () => {
        // Fade out splash
        splashScreen.style.opacity = '0';
        splashScreen.style.visibility = 'hidden';

        // Pastikan musik menyala saat menekan tombol masuk (berjaga-jaga jika listener global gagal)
        playMusic();

        // Reveal Main Content
        setTimeout(() => {
            splashScreen.style.display = 'none';
            mainContent.classList.remove('hidden-content');
            mainContent.style.opacity = '1';
            mainContent.style.visibility = 'visible';
            mainContent.style.height = 'auto';
            
            musicBtn.classList.remove('hidden');

            // Force reflow agar animasi observer berjalan
            window.dispatchEvent(new Event('scroll'));
        }, 1200);
    });


    /* ==========================================================================
       5. REALISTIC FLIPBOOK LOGIC (MOBILE FRIENDLY)
       ========================================================================== */
    const pages = document.querySelectorAll('.page');
    let currentPage = 0;
    const totalPages = pages.length;

    pages.forEach((page, index) => {
        page.style.zIndex = totalPages - index;
        
        // Logika klik (Kiri / Kanan) untuk membalik halaman di mobile & desktop
        page.addEventListener('click', (e) => {
            const rect = page.getBoundingClientRect();
            // Menghitung titik sentuh/klik relatif terhadap buku
            const clickX = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
            const halfWidth = rect.width / 2;

            if (clickX > halfWidth && currentPage < totalPages) {
                goNextPage();
            } else if (clickX <= halfWidth && currentPage > 0) {
                goPrevPage();
            }
        });
    });

    function goNextPage() {
        if (currentPage < totalPages) {
            const page = pages[currentPage];
            page.classList.add('flipped');
            setTimeout(() => {
                page.style.zIndex = currentPage;
            }, 600);
            currentPage++;
        }
    }

    function goPrevPage() {
        if (currentPage > 0) {
            currentPage--;
            const page = pages[currentPage];
            page.classList.remove('flipped');
            setTimeout(() => {
                page.style.zIndex = totalPages - currentPage;
            }, 600);
        }
    }

    document.getElementById('next-btn').addEventListener('click', goNextPage);
    document.getElementById('prev-btn').addEventListener('click', goPrevPage);


 /* 6. MASONRY GALLERY & LIGHTBOX (MANUAL MODE) */
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeLightbox = document.getElementById('close-lightbox');

    // Mengambil semua gambar di galeri
    const galleryImages = document.querySelectorAll('.masonry-grid img');
    
    galleryImages.forEach(img => {
        img.addEventListener('click', () => {
            lightboxImg.src = img.src; // Mengambil sumber gambar yang diklik
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    closeLightbox.addEventListener('click', () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
    
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });


    /* ==========================================================================
       7. INTERSECTION OBSERVER (Scroll Animations)
       ========================================================================== */
    const observerOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                if(entry.target.closest('#letter-section') && !isTypingStarted) {
                    isTypingStarted = true;
                    setTimeout(typeWriter, 500); 
                }
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => scrollObserver.observe(el));


    /* ==========================================================================
       8. EMOTIONAL TYPEWRITER EFFECT
       ========================================================================== */
    const letterContent = `To the one who holds my heart,\n\nI built this space just to remind you of how beautiful our journey has been. Every line of code, every pixel, and every animation was crafted while thinking of your smile.\n\nThank you for being my comfort, my peace, and my favorite season. No matter how the world changes, my love for you remains a constant.\n\nHappy Birthday.\nLet's create more beautiful memories together.`;
    
    const typeWriterElement = document.getElementById('typewriter-text');
    let charIndex = 0;
    let isTypingStarted = false;

    function typeWriter() {
        if (charIndex < letterContent.length) {
            if (letterContent.charAt(charIndex) === '\n') {
                typeWriterElement.innerHTML += '<br>';
            } else {
                typeWriterElement.innerHTML += letterContent.charAt(charIndex);
            }
            charIndex++;
            
            const typeSpeed = Math.random() * 50 + 30;
            setTimeout(typeWriter, typeSpeed);
        } else {
            document.getElementById('typewriter-cursor').style.display = 'none';
        }
    }

});