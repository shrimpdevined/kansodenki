/* ===================================================
   KANSO DENKI — Site behaviour

   All content lives in index.html, so nothing here is
   required to fetch fragments over the network. The page
   is routed with the URL hash (#home, #products, ...).
   =================================================== */
(function () {
    'use strict';

    const PAGES = ['home', 'products', 'about', 'contact'];
    const prefersReducedMotion = typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : { matches: false };

    /* --- URL Hash Routing --- */
    function currentPage() {
        const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
        return PAGES.includes(hash) ? hash : 'home';
    }

    function navigateToHash() {
        const page = currentPage();

        document.querySelectorAll('.page-content').forEach(section => {
            const isActive = section.id === page + '-content';
            section.classList.toggle('active', isActive);
            if (isActive) {
                section.setAttribute('aria-current', 'page');
            } else {
                section.removeAttribute('aria-current');
            }
        });

        document.querySelectorAll('.page-title').forEach(title => {
            title.classList.toggle('active', title.id === page + '-title');
        });

        document.querySelectorAll('.header-bar').forEach(bar => {
            bar.classList.toggle('active', bar.id === page + '-bar');
        });

        if (!prefersReducedMotion.matches) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    /* --- Telemetry Data & Board Switcher --- */
    const telemetryData = {
        pico1: {
            cpuW: '13%', cpuV: '133 MHz',
            ramW: '2%', ramV: '264 KB',
            effW: '100%', effV: 'EXTREME',
            arch: 'Cortex-M0+ (Microcontroller)'
        },
        pico2: {
            cpuW: '15%', cpuV: '150 MHz',
            ramW: '5%', ramV: '520 KB',
            effW: '95%', effV: 'HIGH',
            arch: 'Cortex-M33 / RISC-V (Microcontroller)'
        },
        zero1: {
            cpuW: '50%', cpuV: '1.0 GHz',
            ramW: '50%', ramV: '512 MB',
            effW: '60%', effV: 'MODERATE',
            arch: 'ARM1176JZF-S (32-bit Linux)'
        },
        zero2: {
            cpuW: '100%', cpuV: '1.0 GHz (Quad)',
            ramW: '50%', ramV: '512 MB',
            effW: '30%', effV: 'HEAVY',
            arch: 'ARM Cortex-A53 (64-bit Linux)'
        }
    };

    function initTelemetryWidget() {
        const tabs = Array.from(document.querySelectorAll('.comp-tab'));
        if (!tabs.length) return;

        const fields = {
            cpuBar: document.getElementById('bar-cpu'),
            cpuVal: document.getElementById('val-cpu'),
            ramBar: document.getElementById('bar-ram'),
            ramVal: document.getElementById('val-ram'),
            effBar: document.getElementById('bar-eff'),
            effVal: document.getElementById('val-eff'),
            arch: document.getElementById('val-arch')
        };

        tabs.forEach(tab => {
            tab.setAttribute('aria-pressed', String(tab.classList.contains('active')));
            tab.addEventListener('click', () => {
                tabs.forEach(t => {
                    t.classList.remove('active');
                    t.setAttribute('aria-pressed', 'false');
                });
                tab.classList.add('active');
                tab.setAttribute('aria-pressed', 'true');

                const data = telemetryData[tab.getAttribute('data-board')];
                if (!data) return;

                if (fields.cpuBar) fields.cpuBar.style.width = data.cpuW;
                if (fields.cpuVal) fields.cpuVal.textContent = data.cpuV;
                if (fields.ramBar) fields.ramBar.style.width = data.ramW;
                if (fields.ramVal) fields.ramVal.textContent = data.ramV;
                if (fields.effBar) fields.effBar.style.width = data.effW;
                if (fields.effVal) fields.effVal.textContent = data.effV;
                if (fields.arch) fields.arch.textContent = data.arch;
            });
        });
    }

    /* --- Mobile Navigation (tap the main hex to toggle the sub-menu) --- */
    function initMobileMenu() {
        const nav = document.querySelector('.nav-wrapper');
        const mainMenuBtn = document.querySelector('.main-wrapper');
        if (!nav || !mainMenuBtn) return;

        mainMenuBtn.setAttribute('aria-expanded', 'false');

        mainMenuBtn.addEventListener('click', (event) => {
            if (window.innerWidth > 900) return;

            // A second tap closes the menu and follows the link back to Home.
            if (nav.classList.contains('menu-open')) {
                nav.classList.remove('menu-open');
                mainMenuBtn.setAttribute('aria-expanded', 'false');
                return;
            }

            event.preventDefault();
            nav.classList.add('menu-open');
            mainMenuBtn.setAttribute('aria-expanded', 'true');
        });

        document.querySelectorAll('.sub-wrapper').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('menu-open');
                mainMenuBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* --- Mouse & Touch Glow Engine --- */
    let glowQueued = false;

    function updateGlowPosition(clientX, clientY) {
        if (glowQueued || prefersReducedMotion.matches) return;
        glowQueued = true;

        window.requestAnimationFrame(() => {
            document.querySelectorAll('.hex-wrapper, .proj-hex-wrapper').forEach(wrapper => {
                const rect = wrapper.getBoundingClientRect();
                const distance = Math.hypot(
                    clientX - (rect.left + rect.width / 2),
                    clientY - (rect.top + rect.height / 2)
                );
                const intensity = distance < 300 ? 1 - distance / 300 : 0;
                wrapper.style.setProperty('--glow', intensity.toFixed(3));
            });
            glowQueued = false;
        });
    }

    document.addEventListener('mousemove', (event) => {
        updateGlowPosition(event.clientX, event.clientY);
    }, { passive: true });

    document.addEventListener('touchmove', (event) => {
        if (event.touches && event.touches.length > 0) {
            updateGlowPosition(event.touches[0].clientX, event.touches[0].clientY);
        }
    }, { passive: true });

    /* --- Bootstrap --- */
    function bootstrap() {
        initMobileMenu();
        initTelemetryWidget();
        navigateToHash();
        window.addEventListener('hashchange', navigateToHash);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})();
