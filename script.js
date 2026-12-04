import { firebaseConfig, firebaseReady } from "./firebase-config.js";

// Website profile links
const siteSettings = {
  instagram: "https://www.instagram.com/0max_23/",
  youtube: "https://youtube.com/",
  linkedin: "https://www.linkedin.com/in/sadik-shaik23/",
  email: "24jr1a4261@gmail.com"
};

// Sample resources
const sampleResources = [
  { title: "Getting Started Guide", category: "Guides", description: "A simple starter guide to help you begin learning something new.", type: "PDF", file: "", date: "Sample" },
  { title: "Useful Websites Collection", category: "Tools", description: "A curated list of helpful websites and online tools.", type: "LINK", file: "https://example.com", date: "Sample" },
  { title: "Study Notes – Unit 1", category: "Education", description: "Organised notes and important points for quick revision.", type: "PDF", file: "", date: "Sample" },
  { title: "Productivity Checklist", category: "Templates", description: "A practical checklist to organise tasks and stay focused.", type: "PDF", file: "", date: "Sample" },
  { title: "Digital Skills Roadmap", category: "Guides", description: "A beginner-friendly roadmap for building useful digital skills.", type: "PDF", file: "", date: "Sample" },
  { title: "Project Planning Sheet", category: "Templates", description: "A clean planning sheet for organising your next project.", type: "PDF", file: "", date: "Sample" }
];

// Website elements
const grid = document.getElementById("resourceGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const categoryChips = document.getElementById("categoryChips");
const emptyState = document.getElementById("emptyState");
const resourceCount = document.getElementById("resourceCount");

let activeCategory = "all";
let resources = sampleResources;

// ANIMATED INTRODUCTION
function setupTypingAnimation() {
  const typingText = document.getElementById("typingText");

  if (!typingText) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    typingText.textContent = "Student";
    return;
  }

  const words = [
    "Student",
    "Web Developer",
    "Freelancer",
    "Technology Enthusiast"
  ];

  let wordIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeEffect() {
    const currentWord = words[wordIndex];

    typingText.textContent = currentWord.substring(0, charIndex);

    if (!deleting) {
      charIndex++;

      if (charIndex > currentWord.length) {
        deleting = true;
        setTimeout(typeEffect, 1200);
        return;
      }
    } else {
      charIndex--;

      if (charIndex < 0) {
        deleting = false;
        charIndex = 0;
        wordIndex = (wordIndex + 1) % words.length;
      }
    }

    setTimeout(typeEffect, deleting ? 50 : 100);
  }

  typeEffect();
}

// FIXED: Safely set profile links only when they exist
function setupProfileLinks() {
  const instagram = document.getElementById("instagramLink");
  const youtube = document.getElementById("youtubeLink");
  const linkedin = document.getElementById("linkedinLink");
  const email = document.getElementById("emailLink");

  if (instagram) instagram.href = siteSettings.instagram;
  if (youtube) youtube.href = siteSettings.youtube;
  if (linkedin) linkedin.href = siteSettings.linkedin;
  if (email) email.href = `mailto:${siteSettings.email}`;
}

// Categories
function setupCategories() {
  if (!categoryFilter) return;

  categoryFilter.innerHTML = '<option value="all">All categories</option>';

  const categories = [...new Set(resources.map(item => item.category))];

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });

  renderChips(["all", ...categories]);
}

function renderChips(categories) {
  if (!categoryChips) return;

  categoryChips.innerHTML = "";

  categories.forEach(category => {
    const button = document.createElement("button");

    button.className = `chip ${activeCategory === category ? "active" : ""}`;
    button.type = "button";
    button.textContent = category === "all" ? "All resources" : category;

    button.addEventListener("click", () => {
      activeCategory = category;

      if (categoryFilter) categoryFilter.value = category;

      renderChips(["all", ...new Set(resources.map(item => item.category))]);
      renderResources();
    });

    categoryChips.appendChild(button);
  });
}

// Resource cards
function makeCard(item) {
  const article = document.createElement("article");
  article.className = "resource-card";

  const top = document.createElement("div");
  top.className = "card-top";

  const icon = document.createElement("span");
  icon.className = "file-icon";
  icon.textContent = item.type === "LINK" ? "↗" : "▤";

  const category = document.createElement("span");
  category.className = "card-category";
  category.textContent = item.category;

  top.append(icon, category);

  const title = document.createElement("h3");
  title.textContent = item.title;

  const description = document.createElement("p");
  description.textContent = item.description;

  const bottom = document.createElement("div");
  bottom.className = "card-bottom";

  const type = document.createElement("span");
  type.textContent = `${item.type} · ${item.date || "Free resource"}`;

  const link = document.createElement("a");

  link.textContent = item.file
    ? (item.type === "LINK" ? "Open resource ↗" : "View / Download ↗")
    : "Coming soon";

  if (item.file) {
    link.href = item.file;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.href = "#";
    link.addEventListener("click", event => event.preventDefault());
  }

  bottom.append(type, link);
  article.append(top, title, description, bottom);

  return article;
}

// Display resources
function renderResources() {
  if (!grid || !searchInput || !emptyState || !resourceCount) return;

  const query = searchInput.value.trim().toLowerCase();

  const filtered = resources.filter(item => {
    const matchesCategory =
      activeCategory === "all" || item.category === activeCategory;

    return matchesCategory &&
      `${item.title} ${item.category} ${item.description}`
        .toLowerCase()
        .includes(query);
  });

  grid.innerHTML = "";

  filtered.forEach(item => {
    grid.appendChild(makeCard(item));
  });

  emptyState.hidden = filtered.length !== 0;
  grid.hidden = filtered.length === 0;

  resourceCount.textContent = String(filtered.length).padStart(2, "0");
}

// Search
if (searchInput) {
  searchInput.addEventListener("input", renderResources);
}

// Category dropdown
if (categoryFilter) {
  categoryFilter.addEventListener("change", () => {
    activeCategory = categoryFilter.value;

    renderChips(["all", ...new Set(resources.map(item => item.category))]);
    renderResources();
  });
}

// Clear filters
const clearFilters = document.getElementById("clearFilters");

if (clearFilters) {
  clearFilters.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    if (categoryFilter) categoryFilter.value = "all";

    activeCategory = "all";

    renderChips(["all", ...new Set(resources.map(item => item.category))]);
    renderResources();
  });
}

// Search keyboard shortcut
document.addEventListener("keydown", event => {
  if (
    event.key === "/" &&
    !["INPUT", "TEXTAREA", "SELECT"].includes(
      document.activeElement.tagName
    )
  ) {
    event.preventDefault();
    if (searchInput) searchInput.focus();
  }
});

// Current year
const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

// Initialize website
setupProfileLinks();
setupCategories();
renderResources();
setupTypingAnimation();

// Firebase resources
if (firebaseReady) {
  import("https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js")
    .then(async appSdk => {
      const dbSdk = await import(
        "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js"
      );

      const app = appSdk.initializeApp(firebaseConfig);
      const db = dbSdk.getFirestore(app);

      try {
        const snapshot = await dbSdk.getDocs(
          dbSdk.collection(db, "resources")
        );

        const liveResources = snapshot.docs.map(record => {
          const item = record.data();

          const date = item.updatedAt?.toDate
            ? item.updatedAt.toDate().getFullYear().toString()
            : "Free resource";

          return { ...item, date };
        });

        resources = liveResources;

        setupCategories();
        renderResources();

      } catch (error) {
        console.warn(
          "Could not load published resources from Firebase; showing preview items.",
          error
        );
      }
    })
    .catch(error => {
      console.error("Firebase loading error:", error);
    });
}

// FLOATING HEART ANIMATION
const heartSymbols = ["♥", "♡", "💜", "💗"];

function createFloatingHeart() {
  const heart = document.createElement("span");

  heart.className = "floating-heart";

  heart.textContent =
    heartSymbols[Math.floor(Math.random() * heartSymbols.length)];

  heart.style.left = Math.random() * 100 + "vw";
  heart.style.fontSize = (14 + Math.random() * 16) + "px";
  heart.style.animationDuration = (6 + Math.random() * 4) + "s";

  document.body.appendChild(heart);

  setTimeout(() => {
    heart.remove();
  }, 10000);
}

// Start floating hearts
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  setInterval(createFloatingHeart, 900);
}
