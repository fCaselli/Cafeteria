const header = document.getElementById("header");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
const navItems = navLinks ? navLinks.querySelectorAll("a") : [];
const revealItems = document.querySelectorAll("[data-reveal]");
const hero = document.querySelector(".hero");
const cards = document.querySelectorAll(".card, .feature, .testimonial");
const whatsappFloat = document.querySelector(".whatsapp-float");
const sections = document.querySelectorAll("main section[id]");

const galleryItems = document.querySelectorAll(".gallery-item");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCounter = document.getElementById("lightboxCounter");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

const filterButtons = document.querySelectorAll(".menu-filter-btn");
const menuGrid = document.getElementById("menuGrid");
const menuResults = document.getElementById("menuResults");
const menuSearch = document.getElementById("menuSearch");

let lastScrollY = window.scrollY;
let currentGalleryIndex = 0;
let currentFilter = "all";
let currentSearchTerm = "";
let touchStartX = 0;
let touchEndX = 0;

/* =========================
   DATA DEL MENÚ
========================= */
const menuData = [
  {
    category: "cafe",
    title: "Espresso",
    description: "Café intenso, corto y aromático, ideal para quienes disfrutan un sabor puro y marcado.",
    items: [
      { name: "Simple", price: "$[precio]" },
      { name: "Doble", price: "$[precio]" },
    ],
  },
  {
    category: "cafe",
    title: "Cappuccino",
    description: "Espresso, leche vaporizada y espuma cremosa en una combinación clásica y equilibrada.",
    items: [
      { name: "Tradicional", price: "$[precio]" },
      { name: "Con canela", price: "$[precio]" },
    ],
  },
  {
    category: "cafe",
    title: "Latte vainilla",
    description: "Una opción suave, cremosa y reconfortante para cualquier momento del día.",
    items: [
      { name: "Mediano", price: "$[precio]" },
      { name: "Grande", price: "$[precio]" },
    ],
  },
  {
    category: "pasteleria",
    title: "Cheesecake",
    description: "Textura cremosa y delicada, ideal para acompañar un café de especialidad.",
    items: [
      { name: "Porción", price: "$[precio]" },
    ],
  },
  {
    category: "pasteleria",
    title: "Brownie",
    description: "Húmedo, intenso y con el equilibrio justo de dulzor y chocolate.",
    items: [
      { name: "Porción", price: "$[precio]" },
    ],
  },
  {
    category: "pasteleria",
    title: "Medialunas artesanales",
    description: "Clásicas, doradas y tiernas, perfectas para desayunos y meriendas.",
    items: [
      { name: "Unidad", price: "$[precio]" },
      { name: "Docena", price: "$[precio]" },
    ],
  },
  {
    category: "brunch",
    title: "Tostadas con palta",
    description: "Pan tostado, palta y toppings frescos para una opción liviana y sabrosa.",
    items: [
      { name: "Porción", price: "$[precio]" },
    ],
  },
  {
    category: "brunch",
    title: "Sándwich tostado",
    description: "Crujiente por fuera, sabroso por dentro, ideal para brunch o almuerzo liviano.",
    items: [
      { name: "Clásico", price: "$[precio]" },
    ],
  },
  {
    category: "brunch",
    title: "Yogur con granola",
    description: "Fresco, liviano y equilibrado, con frutas y granola crocante.",
    items: [
      { name: "Porción", price: "$[precio]" },
    ],
  },
];

/* =========================
   RENDER DEL MENÚ
========================= */
function createMenuItemHTML(product) {
  const itemsHTML = product.items
    .map(
      (item) => `
        <li>
          <span>${item.name}</span>
          <span>${item.price}</span>
        </li>
      `
    )
    .join("");

  return `
    <article class="menu-box menu-item" data-category="${product.category}">
      <h3>${product.title}</h3>
      <p class="menu-item-desc">${product.description}</p>
      <ul>
        ${itemsHTML}
      </ul>
    </article>
  `;
}

function renderMenu(products) {
  if (!menuGrid) return;

  if (!products.length) {
    menuGrid.innerHTML = `
      <article class="menu-box menu-item menu-empty-state">
        <h3>Sin resultados</h3>
        <p class="menu-item-desc">No encontramos productos que coincidan con tu búsqueda o filtro actual.</p>
      </article>
    `;
    return;
  }

  menuGrid.innerHTML = products.map(createMenuItemHTML).join("");
}

function updateMenuResults(count, category, searchTerm) {
  if (!menuResults) return;

  const labels = {
    all: "todos los productos",
    cafe: "cafés",
    pasteleria: "pastelería",
    brunch: "brunch",
  };

  const suffix = count === 1 ? "producto" : "productos";
  const label = labels[category] || "productos";

  if (searchTerm.trim()) {
    menuResults.textContent = `Mostrando ${count} ${suffix} para “${searchTerm.trim()}” en ${label}`;
  } else {
    menuResults.textContent = `Mostrando ${count} ${suffix} de ${label}`;
  }
}

function getFilteredProducts() {
  const term = currentSearchTerm.trim().toLowerCase();

  return menuData.filter((product) => {
    const matchesCategory =
      currentFilter === "all" || product.category === currentFilter;

    const searchableText = [
      product.title,
      product.description,
      ...product.items.map((item) => item.name),
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = !term || searchableText.includes(term);

    return matchesCategory && matchesSearch;
  });
}

function animateRenderedMenuItems() {
  const renderedMenuItems = document.querySelectorAll(".menu-item");

  renderedMenuItems.forEach((item, index) => {
    item.style.opacity = "0";
    item.style.transform = "translateY(18px)";
    item.style.transition = "opacity 0.35s ease, transform 0.35s ease";
    item.style.transitionDelay = `${Math.min(index * 0.05, 0.2)}s`;

    requestAnimationFrame(() => {
      item.style.opacity = "1";
      item.style.transform = "translateY(0)";
    });
  });
}

function applyMenuState() {
  const filteredProducts = getFilteredProducts();

  if (menuGrid) {
    menuGrid.style.opacity = "0";
    menuGrid.style.transform = "translateY(10px)";
  }

  setTimeout(() => {
    renderMenu(filteredProducts);
    updateMenuResults(filteredProducts.length, currentFilter, currentSearchTerm);
    animateRenderedMenuItems();

    if (menuGrid) {
      menuGrid.style.opacity = "1";
      menuGrid.style.transform = "translateY(0)";
      menuGrid.style.transition = "opacity 0.35s ease, transform 0.35s ease";
    }
  }, 180);
}

/* =========================
   HEADER AL SCROLL
========================= */
function handleHeaderScroll() {
  const currentScrollY = window.scrollY;

  if (header) {
    header.classList.toggle("scrolled", currentScrollY > 24);

    if (currentScrollY > lastScrollY && currentScrollY > 140) {
      header.style.transform = "translateY(-100%)";
    } else {
      header.style.transform = "translateY(0)";
    }
  }

  if (whatsappFloat) {
    whatsappFloat.style.opacity = currentScrollY > 180 ? "1" : "0.85";
    whatsappFloat.style.transform = currentScrollY > 180 ? "scale(1)" : "scale(0.92)";
  }

  lastScrollY = currentScrollY;
}

window.addEventListener("scroll", handleHeaderScroll);

/* =========================
   MENÚ MOBILE
========================= */
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    navToggle.classList.toggle("active");
  });

  navItems.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.classList.remove("active");
    });
  });

  document.addEventListener("click", (e) => {
    const clickedInsideMenu = navLinks.contains(e.target);
    const clickedToggle = navToggle.contains(e.target);

    if (!clickedInsideMenu && !clickedToggle) {
      navLinks.classList.remove("open");
      navToggle.classList.remove("active");
    }
  });
}

/* =========================
   REVEAL AL HACER SCROLL
========================= */
revealItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index * 0.06, 0.35)}s`;
});

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.16,
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

/* =========================
   PARALLAX SUAVE EN HERO
========================= */
function handleHeroParallax() {
  if (!hero) return;

  const scrollY = window.scrollY;
  const offset = scrollY * 0.25;

  hero.style.backgroundPosition = `center calc(50% + ${offset}px)`;
}

window.addEventListener("scroll", handleHeroParallax);

/* =========================
   LINK ACTIVO SEGÚN SECCIÓN
========================= */
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");

        navItems.forEach((link) => {
          link.classList.remove("active");
          if (link.getAttribute("href") === `#${id}`) {
            link.classList.add("active");
          }
        });
      }
    });
  },
  {
    threshold: 0.45,
  }
);

sections.forEach((section) => sectionObserver.observe(section));

/* =========================
   EFECTO TILT EN CARDS
========================= */
cards.forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    if (window.innerWidth <= 768) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * 4;
    const rotateY = ((x - centerX) / centerX) * -4;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

/* =========================
   FILTROS DEL MENÚ
========================= */
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    applyMenuState();
  });
});

if (menuSearch) {
  menuSearch.addEventListener("input", (e) => {
    currentSearchTerm = e.target.value;
    applyMenuState();
  });
}

/* =========================
   LIGHTBOX PREMIUM
========================= */
function updateLightboxContent(index, animate = true) {
  if (!galleryItems.length || !lightboxImage || !lightboxCaption || !lightboxCounter) return;

  const item = galleryItems[index];
  const imageSrc = item.dataset.image || item.querySelector("img")?.src;
  const caption = item.dataset.caption || item.querySelector("img")?.alt || "";

  if (animate) {
    lightboxImage.classList.add("is-changing");
  }

  setTimeout(() => {
    lightboxImage.src = imageSrc;
    lightboxImage.alt = caption;
    lightboxCaption.textContent = caption;
    lightboxCounter.textContent = `${index + 1} / ${galleryItems.length}`;

    requestAnimationFrame(() => {
      lightboxImage.classList.remove("is-changing");
    });
  }, animate ? 120 : 0);
}

function openLightbox(index) {
  if (!galleryItems.length || !lightbox) return;

  currentGalleryIndex = index;
  updateLightboxContent(currentGalleryIndex, false);

  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

function showPrevImage() {
  if (!galleryItems.length) return;
  currentGalleryIndex =
    (currentGalleryIndex - 1 + galleryItems.length) % galleryItems.length;
  updateLightboxContent(currentGalleryIndex, true);
}

function showNextImage() {
  if (!galleryItems.length) return;
  currentGalleryIndex = (currentGalleryIndex + 1) % galleryItems.length;
  updateLightboxContent(currentGalleryIndex, true);
}

galleryItems.forEach((item, index) => {
  item.addEventListener("click", () => openLightbox(index));
});

if (lightboxClose) {
  lightboxClose.addEventListener("click", closeLightbox);
}

if (lightboxPrev) {
  lightboxPrev.addEventListener("click", showPrevImage);
}

if (lightboxNext) {
  lightboxNext.addEventListener("click", showNextImage);
}

if (lightbox) {
  lightbox.addEventListener("click", (e) => {
    if (
      e.target.classList.contains("lightbox") ||
      e.target.classList.contains("lightbox-backdrop")
    ) {
      closeLightbox();
    }
  });

  lightbox.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  });

  lightbox.addEventListener("touchend", (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipeGesture();
  });
}

function handleSwipeGesture() {
  const swipeDistance = touchEndX - touchStartX;

  if (Math.abs(swipeDistance) < 50) return;

  if (swipeDistance > 0) {
    showPrevImage();
  } else {
    showNextImage();
  }
}

document.addEventListener("keydown", (e) => {
  if (!lightbox || !lightbox.classList.contains("open")) return;

  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showPrevImage();
  if (e.key === "ArrowRight") showNextImage();
});

/* =========================
   ENTRADA SUAVE WHATSAPP
========================= */
if (whatsappFloat) {
  whatsappFloat.style.opacity = "0.85";
  whatsappFloat.style.transform = "scale(0.92)";
}

/* =========================
   CARGA INICIAL
========================= */
window.addEventListener("load", () => {
  document.body.classList.add("loaded");
  handleHeaderScroll();
  handleHeroParallax();
  applyMenuState();
});