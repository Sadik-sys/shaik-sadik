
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
const certificateGrid = document.getElementById("certificateGrid");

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

// PROFILE LINKS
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

// CATEGORIES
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

// RESOURCE CARDS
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
  category.textContent = item.category || "General";

  top.append(icon, category);

  const title = document.createElement("h3");
  title.textContent = item.title || "Untitled";

  const description = document.createElement("p");
  description.textContent = item.description || "";

  const bottom = document.createElement("div");
  bottom.className = "card-bottom";

  const type = document.createElement("span");
  type.textContent = `${item.type || "Resource"} · ${item.date || "Free resource"}`;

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

// DISPLAY RESOURCES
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

// SEARCH
if (searchInput) {
  searchInput.addEventListener("input", renderResources);
}

// CATEGORY DROPDOWN
if (categoryFilter) {
  categoryFilter.addEventListener("change", () => {
    activeCategory = categoryFilter.value;

    renderChips(["all", ...new Set(resources.map(item => item.category))]);
    renderResources();
  });
}

// CLEAR FILTERS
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

// SEARCH KEYBOARD SHORTCUT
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

// CURRENT YEAR
const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

// CERTIFICATE CARDS
function makeCertificateCard(item) {
  const article = document.createElement("article");
  article.className = "certificate-card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "certificate-image-wrap";

  const image = document.createElement("img");
  image.className = "certificate-image";
  image.alt = `Certificate: ${item.name || "Achievement"}`;
  image.loading = "lazy";

  image.src = item.imageUrl;

  image.addEventListener("error", () => {
    imageWrap.innerHTML = "";
    const fallback = document.createElement("p");
    fallback.className = "certificate-empty";
    fallback.textContent = "Certificate image unavailable.";
    imageWrap.appendChild(fallback);
  });

  imageWrap.appendChild(image);

  const info = document.createElement("div");
  info.className = "certificate-info";

  const title = document.createElement("h3");
  title.textContent = item.name || "Certificate";

  const organization = document.createElement("p");
  organization.className = "certificate-organization";
  organization.textContent = item.organization || "";

  const date = document.createElement("p");
  date.className = "certificate-date";

  if (item.issueDate) {
    const parsedDate = new Date(`${item.issueDate}T00:00:00`);
    date.textContent = Number.isNaN(parsedDate.getTime())
      ? item.issueDate
      : `Issued: ${parsedDate.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric"
        })}`;
  } else {
    date.textContent = "";
  }

  info.append(title, organization, date);

  if (item.verifyUrl && isHttpsUrl(item.verifyUrl)) {
    const verify = document.createElement("a");
    verify.className = "certificate-verify";
    verify.href = item.verifyUrl;
    verify.target = "_blank";
    verify.rel = "noopener noreferrer";
    verify.textContent = "Verify Certificate ↗";
    info.appendChild(verify);
  }

  article.append(imageWrap, info);

  return article;
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

// LOAD CERTIFICATES FROM FIRESTORE
function renderCertificateMessage(text) {
  if (!certificateGrid) return;

  certificateGrid.innerHTML = "";

  const message = document.createElement("p");
  message.className = "certificate-empty";
  message.textContent = text;

  certificateGrid.appendChild(message);
}

async function loadCertificates(db, dbSdk) {
  if (!certificateGrid) return;

  renderCertificateMessage("Loading certificates...");

  try {
    const snapshot = await dbSdk.getDocs(
      dbSdk.query(
        dbSdk.collection(db, "certificates"),
        dbSdk.orderBy("createdAt", "desc")
      )
    );

    certificateGrid.innerHTML = "";

    const certificates = snapshot.docs
      .map(record => record.data())
      .filter(item => item.name && isHttpsUrl(item.imageUrl));

    if (certificates.length === 0) {
      renderCertificateMessage("Certificates and achievements will be displayed here soon.");
      return;
    }

    certificates.forEach(item => {
      certificateGrid.appendChild(makeCertificateCard(item));
    });

  } catch (error) {
    console.error("Certificate loading error:", error);
    renderCertificateMessage("Certificates are temporarily unavailable.");
  }
}

// INITIALIZE WEBSITE
setupProfileLinks();
setupCategories();
renderResources();
setupTypingAnimation();

// FIREBASE DATA
if (firebaseReady) {
  Promise.all([
    import("https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js")
  ])
    .then(async ([appSdk, dbSdk]) => {
      const app = appSdk.initializeApp(firebaseConfig);
      const db = dbSdk.getFirestore(app);

      // Load resources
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

      // Load certificates
      await loadCertificates(db, dbSdk);
    })
    .catch(error => {
      console.error("Firebase loading error:", error);
      renderCertificateMessage("Could not connect to the certificate collection.");
    });
} else {
  renderCertificateMessage("Certificates will appear here once Firebase is configured.");
}
