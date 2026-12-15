// ===========================
// Menu mobile
// ===========================
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-menu a');

function setMenu(open) {
    navMenu.classList.toggle('active', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
}

menuToggle.addEventListener('click', () => setMenu(!navMenu.classList.contains('active')));
navLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        setMenu(false);
        menuToggle.focus();
    }
});

// ===========================
// Lien actif dans la navigation au scroll
// ===========================
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
            link.classList.toggle('active-link', link.getAttribute('href') === `#${entry.target.id}`);
        });
    });
}, { rootMargin: '-30% 0px -65% 0px' });
document.querySelectorAll('section[id]').forEach((section) => sectionObserver.observe(section));

// ===========================
// Barre d'action mobile : masquée quand un bouton équivalent est déjà à l'écran
// ===========================
const actionBar = document.getElementById('action-bar');
const visibleForms = new Set();
const barObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) visibleForms.add(entry.target);
        else visibleForms.delete(entry.target);
    });
    actionBar.classList.toggle('cachee', visibleForms.size > 0);
});
document.querySelectorAll('#resaRapide, #contact, .bande').forEach((el) => barObserver.observe(el));

// ===========================
// Réservation : la formule et la date choisies sont reportées dans le formulaire
// ===========================
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    const formule = document.getElementById('formule');
    const date = document.getElementById('date');
    const message = document.getElementById('message');
    const resaRapide = document.getElementById('resaRapide');
    const resaFormule = document.getElementById('resa-formule');
    const resaDate = document.getElementById('resa-date');
    let autoMessage = '';

    const now = new Date();
    const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    date.min = today;
    resaDate.min = today;

    // Propose un début de message, sans jamais écraser ce que la personne a écrit
    const updateMessage = () => {
        if (message.value !== autoMessage) return;
        autoMessage = '';
        if (formule.value) {
            const jour = date.value ? ` pour le ${date.value.split('-').reverse().join('/')}` : '';
            autoMessage = `Bonjour, je souhaite réserver : ${formule.value}${jour}.`;
        }
        message.value = autoMessage;
    };
    formule.addEventListener('change', updateMessage);
    date.addEventListener('change', updateMessage);

    const goToForm = () => {
        updateMessage();
        document.getElementById('contact').scrollIntoView();
        document.getElementById('name').focus({ preventScroll: true });
    };

    resaRapide.addEventListener('submit', (e) => {
        e.preventDefault();
        if (resaFormule.value) formule.value = resaFormule.value;
        if (resaDate.value) date.value = resaDate.value;
        goToForm();
    });

    document.querySelectorAll('[data-formule]').forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            formule.value = link.dataset.formule;
            goToForm();
        });
    });

    // ===========================
    // Vérifications avant l'envoi
    // ===========================
    let formSubmitCount = 0;
    let lastSubmitTime = 0;

    const showError = (text) => {
        document.querySelector('.notification')?.remove();
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.setAttribute('role', 'alert');
        notification.textContent = text;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 5000);
    };

    contactForm.addEventListener('submit', (e) => {
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();

        if (!name || !email || !message.value.trim()) {
            e.preventDefault();
            showError('Veuillez remplir tous les champs obligatoires.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            e.preventDefault();
            showError('Veuillez entrer une adresse email valide.');
            return;
        }

        // Protection anti-spam : limite de 3 soumissions par minute
        const currentTime = Date.now();
        if (currentTime - lastSubmitTime < 60000) {
            formSubmitCount++;
            if (formSubmitCount > 3) {
                e.preventDefault();
                showError('Trop de tentatives. Veuillez patienter une minute.');
                return;
            }
        } else {
            formSubmitCount = 1;
        }
        lastSubmitTime = currentTime;
    });
}
