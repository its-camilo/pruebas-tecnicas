/**
 * Pago Virtual - Universidad Nacional de Colombia
 * Funcionalidades JavaScript para la página de Pago Virtual
 */

document.addEventListener('DOMContentLoaded', function() {
    
    // Interacciones removidas: los iconos de "más" son estáticos (servicios y FAQ)

    // Funcionalidad para la navegación de píldoras
    const navPills = document.querySelectorAll('.nav-pill');
    navPills.forEach(pill => {
        pill.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remover clase active de todas las píldoras
            navPills.forEach(p => p.classList.remove('active'));
            
            // Agregar clase active a la píldora clickeada
            this.classList.add('active');
        });
    });

    // Animación suave al hacer scroll a secciones
    const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
    smoothScrollLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Efecto parallax suave para la sección hero
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const heroSection = document.querySelector('.hero-section');
        
        if (heroSection) {
            const rate = scrolled * -0.5;
            heroSection.style.transform = `translateY(${rate}px)`;
        }
    });

    // Animación de entrada para las tarjetas de función
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);

    // Observar las tarjetas de función
    const functionCards = document.querySelectorAll('.function-card');
    functionCards.forEach(card => {
        observer.observe(card);
    });

    // Observar las tarjetas de contacto
    const contactCards = document.querySelectorAll('.contact-card');
    contactCards.forEach(card => {
        observer.observe(card);
    });

    /* -------- AUTO ESCALADO NAV PILLS (sin scroll, siempre caben) --------
       Estrategia:
       1. Medimos el ancho total requerido (suma de widths + gap estimado).
       2. Si excede el ancho disponible del contenedor padre, calculamos un factor
          scale = available / required (limitado a un mínimo para legibilidad, p.ej. 0.55).
       3. Ajustamos la variable CSS --nav-scale en .navigation-pills y marcamos data-scaled.
       4. Repetimos en resize y también tras fonts cargadas (por si hay FOIT).
    */
    function autoScaleNavPills() {
        const wrapper = document.querySelector('.navigation-pills');
        if (!wrapper) return;

        // Reset para medir en estado base
        wrapper.style.setProperty('--nav-scale', '1');
        wrapper.removeAttribute('data-scaled');

        const pills = Array.from(wrapper.querySelectorAll('.nav-pill'));
        if (!pills.length) return;

        // Obtener estilos computados para gap
        const cs = getComputedStyle(wrapper);
        const gap = parseFloat(cs.columnGap || cs.gap || '0');

        // Sumar anchos (incluye padding interno ya que usamos offsetWidth)
        let required = 0;
        pills.forEach((p, idx) => {
            required += p.offsetWidth;
            if (idx < pills.length - 1) required += gap; // sumar gaps intermedios
        });

        // Disponible dentro del wrapper padre (ancho interior menos padding horizontal)
        const parentInnerWidth = wrapper.clientWidth; // ya excluye scrollbars

        if (required > parentInnerWidth) {
            // Iterative reduction: reducimos gradualmente hasta que quepa
            let scale = parentInnerWidth / required;
            // Si scale >= 1 no hay problema, pero aquí scale <1
            // Aplicamos iterativamente para evitar saltos bruscos
            let applied = scale;
            // Aplicar en variable CSS
            wrapper.style.setProperty('--nav-scale', applied.toString());
            wrapper.setAttribute('data-scaled', 'true');

            // Si aun no cabe (por redondeos) aplicamos reducción directa de font-size
            // Nota: esto hará el texto más pequeño (el usuario pidió que quepa aunque sea diminuto)
            // Recompute after applying the scale
            setTimeout(() => {
                let recomputedRequired = 0;
                const newGap = parseFloat(getComputedStyle(wrapper).gap || '0');
                const newPills = Array.from(wrapper.querySelectorAll('.nav-pill'));
                newPills.forEach((p, idx) => { recomputedRequired += p.offsetWidth; if (idx < newPills.length -1) recomputedRequired += newGap; });
                if (recomputedRequired > wrapper.clientWidth) {
                    // aplicar reducción adicional directa en font-size global
                    // calculamos factorFont tal que required * factorFont <= available
                    const factorFont = (wrapper.clientWidth / recomputedRequired) * 0.98; // pequeño buffer
                    // Forzar como CSS custom property para permitir revert
                    wrapper.style.setProperty('--nav-font-scale', factorFont.toString());
                    // Aplicar a los pills
                    newPills.forEach(p => {
                        const base = parseFloat(getComputedStyle(p).fontSize) || 16;
                        p.style.fontSize = (base * factorFont) + 'px';
                    });
                }
            }, 40);
        }
    }

    // Ejecutar cuando todo esté listo
    autoScaleNavPills();
    // Reajustar al cargar fuentes (si el navegador soporta)
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(autoScaleNavPills).catch(()=>{});
    }
    // Reajustar tras un pequeño delay por si hay reflows tardíos
    setTimeout(autoScaleNavPills, 250);
    setTimeout(autoScaleNavPills, 750);

    // Guardamos referencia global limitada (opcional)
    window.__autoScaleNavPills = autoScaleNavPills;

});

// Función para manejar el resize de ventana
window.addEventListener('resize', function() {
    if (window.__autoScaleNavPills) window.__autoScaleNavPills();
});

/* --- Toggle de dropdowns principales ---
   Requisitos:
   - Los dropdowns en `#main_menu_container` están ocultos por defecto (CSS).
   - Al hacer click en el botón (elemento con clase .dropdown-toggle dentro de .btn-group)
     se debe alternar (mostrar/ocultar) su menú asociado.
   - Si se abre uno, se cierran los demás.
   - Click fuera cierra cualquier menú abierto. Escape también cierra.
*/
;(function() {
    document.addEventListener('DOMContentLoaded', function() {
        const container = document.getElementById('main_menu_container');
        if (!container) return;

        // Buscar todos los botones toggle dentro del container
        const groups = container.querySelectorAll('.btn-group');

        groups.forEach(group => {
            const toggle = group.querySelector('.dropdown-toggle');
            const menu = group.querySelector('.dropdown-menu');
            if (!toggle || !menu) return;

            // Atributo aria control para accesibilidad
            toggle.setAttribute('aria-haspopup', 'true');
            toggle.setAttribute('aria-expanded', 'false');

            toggle.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation(); // evitar que el click burbujee y cause handlers externos

                const isOpen = menu.classList.contains('show');

                if (isOpen) {
                    // Si ya está abierto, lo cerramos y salimos
                    menu.classList.remove('show');
                    toggle.setAttribute('aria-expanded', 'false');
                    return;
                }

                // Si no estaba abierto, cerrar otros y abrir este
                container.querySelectorAll('.dropdown-menu.show').forEach(m => {
                    m.classList.remove('show');
                    const parentToggle = m.closest('.btn-group')?.querySelector('.dropdown-toggle');
                    if (parentToggle) parentToggle.setAttribute('aria-expanded', 'false');
                });

                menu.classList.add('show');
                toggle.setAttribute('aria-expanded', 'true');
            });
        });

        // Click fuera: cerrar menús
        document.addEventListener('click', function(e) {
            // si el click está dentro del container, no cerrar (se maneja arriba)
            if (container.contains(e.target)) return;
            container.querySelectorAll('.dropdown-menu.show').forEach(m => {
                m.classList.remove('show');
                const parentToggle = m.closest('.btn-group')?.querySelector('.dropdown-toggle');
                if (parentToggle) parentToggle.setAttribute('aria-expanded', 'false');
            });
        });

        // Escape para cerrar
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' || e.key === 'Esc') {
                container.querySelectorAll('.dropdown-menu.show').forEach(m => {
                    m.classList.remove('show');
                    const parentToggle = m.closest('.btn-group')?.querySelector('.dropdown-toggle');
                    if (parentToggle) parentToggle.setAttribute('aria-expanded', 'false');
                });
            }
        });
    });
})();
