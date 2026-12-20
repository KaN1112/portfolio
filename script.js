const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
const motionKey = "kan-portfolio-motion";

const maps = [
  {
    title: "KaN's Battlefield",
    code: "3536-3917-0646",
    genre: "1v1 / Freebuild / Practice",
    players: "16人",
    description:
      "フリービルドや1v1の建築バトルを楽しめる練習マップ。最新シーズンの武器にも対応しています。",
    url: "https://www.fortnite.com/@kan_1112/3536-3917-0646",
    image: "assets/kans-battlefield.webp",
    alt: "KaN's Battlefieldのマップ画像",
  },
  {
    title: "無限ゾーンウォーズ",
    code: "7848-3163-6738",
    genre: "Zone Wars / Practice",
    players: "30人",
    description:
      "資材・弾薬・消耗品が無限のゾーンウォーズ。ストーム酔いもあり、実戦を意識した終盤戦の練習ができます。",
    url: "https://www.fortnite.com/@kan_1112/7848-3163-6738",
    image: "assets/mugen-zonewars.webp",
    alt: "無限ゾーンウォーズのマップ画像",
  },
];

function getStoredMotion() {
  try {
    return localStorage.getItem(motionKey) !== "off";
  } catch {
    return true;
  }
}

let motionEnabled = getStoredMotion() && !motionQuery.matches;
const motionButton = $(".motion-toggle");

function updateMotion(enabled) {
  motionEnabled = enabled && !motionQuery.matches;
  document.documentElement.dataset.motion = motionEnabled ? "on" : "off";
  motionButton.setAttribute("aria-pressed", String(motionEnabled));
  motionButton.setAttribute(
    "aria-label",
    motionEnabled ? "アニメーションをオフにする" : "アニメーションをオンにする",
  );
  $(".motion-toggle__status", motionButton).textContent = motionEnabled
    ? "ON"
    : "OFF";
  requestGallerySlides();
}

motionButton.addEventListener("click", () => {
  const next = !motionEnabled;
  const activeCard = next
    ? null
    : galleries
        .filter(({ section }) => {
          const rect = section.getBoundingClientRect();
          return rect.top < innerHeight / 2 && rect.bottom > innerHeight / 2;
        })
        .flatMap(({ items }) => items)
        .find((item) => item.classList.contains("is-active"));
  try {
    localStorage.setItem(motionKey, next ? "on" : "off");
  } catch {}
  updateMotion(next);
  if (activeCard) {
    requestAnimationFrame(() =>
      activeCard.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  }
});
motionQuery.addEventListener("change", () => updateMotion(getStoredMotion()));

const menuButton = $(".menu");
const nav = $("#nav");

function closeMenu() {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "メニューを開く");
}

menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute(
    "aria-label",
    open ? "メニューを閉じる" : "メニューを開く",
  );
});
$$("a", nav).forEach((link) => link.addEventListener("click", closeMenu));
addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});
addEventListener("resize", () => {
  if (innerWidth > 900) closeMenu();
});

const mapGrid = $("#fortnite-map-grid");
mapGrid.innerHTML = maps
  .map(
    (map) => `
  <article class="fortnite-map">
    <a class="fortnite-map__image" href="${map.url}" target="_blank" rel="noopener noreferrer">
      <img src="${map.image}" alt="${map.alt}" loading="lazy" width="1920" height="1080" />
    </a>
    <div class="fortnite-map__body">
      <div class="fortnite-map__heading">
        <h3>${map.title}</h3>
        <p class="fortnite-map__players">最大人数 ${map.players}</p>
      </div>
      <p class="fortnite-map__genre">${map.genre}</p>
      <p class="fortnite-map__description">${map.description}</p>
      <div class="fortnite-map__actions">
        <div class="fortnite-map__code">
          <span>島コード</span>
          <code>${map.code}</code>
          <button type="button" data-code="${map.code}" aria-label="${map.title}の島コードをコピー">コピー</button>
          <small role="status"></small>
        </div>
        <a class="fortnite-map__link" href="${map.url}" target="_blank" rel="noopener noreferrer">マップを見る</a>
      </div>
    </div>
  </article>
`,
  )
  .join("");

async function copyCode(code) {
  if (navigator.clipboard && isSecureContext) {
    await navigator.clipboard.writeText(code);
    return;
  }
  const field = document.createElement("textarea");
  field.value = code;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw new Error("Copy failed");
}

$$("[data-code]", mapGrid).forEach((button) => {
  button.addEventListener("click", async () => {
    const status = button.nextElementSibling;
    try {
      await copyCode(button.dataset.code);
      status.textContent = "コピーしました";
    } catch {
      status.textContent = "コピーできませんでした";
    }
    setTimeout(() => {
      status.textContent = "";
    }, 2200);
  });
});

const lightbox = $("#lightbox");
const preview = $(".preview", lightbox);
const lightboxTitle = $("h2", lightbox);

function openLightbox(source, title) {
  preview.replaceChildren();
  const image = document.createElement("img");
  image.src = source;
  image.alt = title;
  preview.append(image);
  lightboxTitle.textContent = title;
  lightbox.showModal();
}

$$("[data-lightbox]").forEach((button) => {
  button.addEventListener("click", () =>
    openLightbox(button.dataset.image, button.dataset.lightbox),
  );
});
$$(".gallery-item img").forEach((image) => {
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  image.setAttribute("aria-label", `${image.alt}を拡大`);
  image.addEventListener("click", () =>
    openLightbox(image.currentSrc || image.src, image.alt),
  );
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(image.currentSrc || image.src, image.alt);
    }
  });
});
$("button", lightbox).addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});

const galleries = [
  ...$$(".thumbnail-category").map((section) => ({
    section,
    stage: $(".thumbnail-wheel-stage", section),
    items: $$(".gallery-item", section),
    position: null,
  })),
  {
    section: $("#works"),
    stage: $(".wheel-stage", $("#works")),
    items: $$(".work", $("#works")),
    position: null,
  },
];

galleries.forEach((gallery) => {
  const progress = document.createElement("p");
  progress.className = "gallery-progress";
  progress.setAttribute("aria-hidden", "true");
  gallery.stage.append(progress);
  gallery.progress = progress;
});

let galleryFrame = 0;

function resetGallerySlides() {
  galleries.forEach((gallery) => {
    gallery.section.style.removeProperty("height");
    gallery.position = null;
    gallery.items.forEach((item) => {
      item.style.removeProperty("--slide-x");
      item.style.removeProperty("--slide-scale");
      item.style.removeProperty("--slide-opacity");
      item.style.removeProperty("z-index");
      item.inert = false;
      item.classList.remove("is-active");
    });
  });
}

function renderGallerySlides() {
  galleryFrame = 0;
  if (!motionEnabled) {
    resetGallerySlides();
    return;
  }

  let settling = false;

  galleries.forEach((gallery) => {
    const { section, stage, items } = gallery;
    if (!section || !stage || items.length === 0) return;

    section.style.height = `${100 + (items.length - 1) * 42}vh`;
    const rect = section.getBoundingClientRect();
    const travel = Math.max(1, section.offsetHeight - innerHeight);
    const progress = Math.max(0, Math.min(1, -rect.top / travel));
    const rawPosition = progress * (items.length - 1);
    const baseIndex = Math.floor(rawPosition);
    const phase = Math.max(
      0,
      Math.min(1, (rawPosition - baseIndex - 0.22) / 0.56),
    );
    const easedPhase = phase * phase * (3 - 2 * phase);
    const target = Math.min(items.length - 1, baseIndex + easedPhase);

    if (gallery.position === null) gallery.position = target;
    gallery.position += (target - gallery.position) * 0.18;
    if (Math.abs(target - gallery.position) > 0.002) {
      settling = true;
    } else {
      gallery.position = target;
    }

    const active = Math.round(gallery.position);
    const spacing = stage.clientWidth * (innerWidth <= 620 ? 0.82 : 0.64);
    gallery.progress.textContent = `${active + 1} / ${items.length}`;

    items.forEach((item, index) => {
      const offset = index - gallery.position;
      const distance = Math.abs(offset);
      item.style.setProperty("--slide-x", `${(offset * spacing).toFixed(2)}px`);
      item.style.setProperty(
        "--slide-scale",
        Math.max(0.72, 1 - distance * 0.12).toFixed(3),
      );
      item.style.setProperty(
        "--slide-opacity",
        Math.max(0, 1 - distance * 0.48).toFixed(3),
      );
      item.style.zIndex = String(Math.max(1, 100 - Math.round(distance * 10)));
      item.classList.toggle("is-active", index === active);
      item.inert = index !== active;
    });
  });

  if (settling) requestGallerySlides();
}

function requestGallerySlides() {
  if (galleryFrame) return;
  galleryFrame = requestAnimationFrame(renderGallerySlides);
}

addEventListener("scroll", requestGallerySlides, { passive: true });
addEventListener("resize", requestGallerySlides);
addEventListener("pageshow", requestGallerySlides);
updateMotion(motionEnabled);

const risingText = $$(
  ".hero-copy h1, .hero-copy p, .hero-actions, .single-heading h2, .single-heading > p:not(.label), .about-detail h3, .about-detail p, .process h3, .process li, .home-profile__copy p, .home-skills h2, .skill-group dt, .thumbnail-category-heading h3, .section-head h2, .fortnite-map__body, .motion-heading h3, .motion-heading p, .motion-grid h4, .server-heading h3, .server-heading p, .server-grid h4, .request-guide-intro h3, .request-guide-intro p, .request-steps li, .request-services .label, .request-services ul, .request-pricing .label, .request-pricing dl, .request-external h3, .request-external p, footer h2, footer nav, footer p",
);

risingText.forEach((item) => item.classList.add("text-rise"));

if ("IntersectionObserver" in window) {
  const textObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  risingText.forEach((item) => textObserver.observe(item));
} else {
  risingText.forEach((item) => item.classList.add("is-visible"));
}

const sectionLinks = $$("#nav a[href^='#']");
const sections = sectionLinks
  .map((link) => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  }))
  .filter((entry) => entry.section);

function updateActiveNav() {
  const marker = scrollY + 160;
  let current = sections[0];
  sections.forEach((entry) => {
    if (entry.section.offsetTop <= marker) current = entry;
  });
  sections.forEach(({ link }) => {
    if (link === current.link) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

let navFrame = 0;
addEventListener(
  "scroll",
  () => {
    if (navFrame) return;
    navFrame = requestAnimationFrame(() => {
      navFrame = 0;
      updateActiveNav();
    });
  },
  { passive: true },
);
addEventListener("resize", updateActiveNav);
updateActiveNav();
