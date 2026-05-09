document.addEventListener('DOMContentLoaded', () => {
    const textarea = document.getElementById('thoughtInput');
    const releaseBtn = document.getElementById('releaseBtn');
    const inputArea = document.getElementById('inputArea');
    const message = document.getElementById('message');
    const themeToggle = document.getElementById('themeToggle');

    // Core Logic

    // Auto-focus textarea
    textarea.focus();

    // Enable button only when there is text
    textarea.addEventListener('input', () => {
        if (textarea.value.trim().length > 0) {
            releaseBtn.classList.add('visible');
            releaseBtn.removeAttribute('disabled');
        } else {
            releaseBtn.classList.remove('visible');
            releaseBtn.setAttribute('disabled', '');
        }
    });

    // Release Text Logic
    releaseBtn.addEventListener('click', () => {
        if (!textarea.value.trim()) return;

        // 1. Animate textarea away
        inputArea.classList.add('releasing');
        releaseBtn.classList.add('fading-out');

        // 2. Clear text after animation and reset
        setTimeout(() => {
            textarea.value = '';
            inputArea.classList.remove('releasing');
            releaseBtn.classList.remove('visible');
            releaseBtn.classList.remove('fading-out');
            releaseBtn.setAttribute('disabled', '');

            // 3. Show "It's gone" message
            showMessage();

            // 4. Refocus for new thought (optional, maybe better to just rest)
            // textarea.focus(); 
        }, 1500); // Matches CSS animation duration
    });

    function showMessage() {
        message.classList.add('show');
        setTimeout(() => {
            message.classList.remove('show');
        }, 4000); // 1s delay + 3s fadeout
    }

    // Theme Toggle Logic
    themeToggle.addEventListener('click', () => {
        const body = document.body;
        const currentTheme = body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        body.setAttribute('data-theme', newTheme);
        updateThemeIcon(newTheme);
    });

    function updateThemeIcon(theme) {
        // Simple icon switch (Sun/Moon)
        const svg = themeToggle.querySelector('svg');
        if (theme === 'dark') {
            // Moon icon (already default, but let's make it explicit or switch to Sun if it was Sun)
            // For now, toggle pure rotation/opacity or path
            svg.innerHTML = '<path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>'; // Sun
        } else {
            svg.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>'; // Moon
        }
    }

    // Privacy safeguard: Clear textarea on unload
    window.addEventListener('beforeunload', () => {
        textarea.value = '';
    });

    // Particle System
    function createParticles() {
        const container = document.createElement('div');
        container.id = 'particles-container';
        document.body.appendChild(container);

        setInterval(() => {
            const particle = document.createElement('div');
            particle.classList.add('particle');

            // Randomize properties
            const size = Math.random() * 5 + 2; // 2px to 7px
            const left = Math.random() * 100; // 0% to 100%
            const duration = Math.random() * 20 + 10; // 10s to 30s
            const drift = (Math.random() - 0.5) * 100 + 'px'; // -50px to 50px drift

            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${left}%`;
            particle.style.setProperty('--float-duration', `${duration}s`);
            particle.style.setProperty('--drift', drift);

            container.appendChild(particle);

            // Cleanup
            setTimeout(() => {
                particle.remove();
            }, duration * 1000);
        }, 1000); // New particle every 1s
    }

    createParticles();
});
