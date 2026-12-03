import { firebaseConfig, firebaseReady } from "./firebase-config.js";

const siteSettings = {
  instagram: "https://instagram.com/",
  youtube: "https://youtube.com/",
  linkedin: "https://linkedin.com/",
  email: "hello@example.com"
};

// Preview examples shown until Firebase is configured and real resources are added.
const sampleResources = [
  { title: "Getting Started Guide", category: "Guides", description: "A simple starter guide to help you begin learning something new.", type: "PDF", file: "", date: "Sample" },
  { title: "Useful Websites Collection", category: "Tools", description: "A curated list of helpful websites and online tools.", type: "LINK", file: "https://example.com", date: "Sample" },
  { title: "Study Notes – Unit 1", category: "Education", description: "Organised notes and important points for quick revision.", type: "PDF", file: "", date: "Sample" },
  { title: "Productivity Checklist", category: "Templates", description: "A practical checklist to organise tasks and stay focused.", type: "PDF", file: "", date: "Sample" },
  { title: "Digital Skills Roadmap", category: "Guides", description: "A beginner-friendly roadmap for building useful digital skills.", type: "PDF", file: "", date: "Sample" },
  { title: "Project Planning Sheet", category: "Templates", description: "A clean planning sheet for organising your next project.", type: "PDF", file: "", date: "Sample" }
];

const grid = document.getElementById("resourceGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const categoryChips = document.getElementById("categoryChips");
const emptyState = document.getElementById("emptyState");
const resourceCount = document.getElementById("resourceCount");
let activeCategory = "all";
let resources = sampleResources;

function setupProfileLinks() {
  document.getElementById("instagramLink").href = siteSettings.instagram;
  document.getElementById("youtubeLink").href = siteSettings.youtube;
  document.getElementById("linkedinLink").href = siteSettings.linkedin;
  document.getElementById("emailLink").href = `mailto:${siteSettings.email}`;
}
function setupCategories() {
  categoryFilter.innerHTML = '<option value="all">All categories</option>';
  const categories = [...new Set(resources.map(item => item.category))];
  categories.forEach(category => {
    const option = document.createElement("option"); option.value = category; option.textContent = category;
    categoryFilter.appendChild(option);
  });
  renderChips(["all", ...categories]);
}
function renderChips(categories) {
  categoryChips.innerHTML = "";
  categories.forEach(category => {
    const button = document.createElement("button");
    button.className = `chip ${activeCategory === category ? "active" : ""}`;
    button.type = "button"; button.textContent = category === "all" ? "All resources" : category;
    button.addEventListener("click", () => {
      activeCategory = category; categoryFilter.value = category;
      renderChips(["all", ...new Set(resources.map(item => item.category))]); renderResources();
    });
    categoryChips.appendChild(button);
  });
}
function makeCard(item) {
  const article = document.createElement("article"); article.className = "resource-card";
  const top = document.createElement("div"); top.className = "card-top";
  const icon = document.createElement("span"); icon.className = "file-icon"; icon.textContent = item.type === "LINK" ? "↗" : "▤";
  const category = document.createElement("span"); category.className = "card-category"; category.textContent = item.category;
  top.append(icon, category);
  const title = document.createElement("h3"); title.textContent = item.title;
  const description = document.createElement("p"); description.textContent = item.description;
  const bottom = document.createElement("div"); bottom.className = "card-bottom";
  const type = document.createElement("span"); type.textContent = `${item.type} · ${item.date || "Free resource"}`;
  const link = document.createElement("a"); link.textContent = item.file ? (item.type === "LINK" ? "Open resource ↗" : "View / Download ↗") : "Coming soon";
  if (item.file) { link.href = item.file; link.target = "_blank"; link.rel = "noopener noreferrer"; }
  else { link.href = "#"; link.addEventListener("click", e => e.preventDefault()); }
  bottom.append(type, link); article.append(top, title, description, bottom); return article;
}
function renderResources() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = resources.filter(item => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    return matchesCategory && `${item.title} ${item.category} ${item.description}`.toLowerCase().includes(query);
  });
  grid.innerHTML = ""; filtered.forEach(item => grid.appendChild(makeCard(item)));
  emptyState.hidden = filtered.length !== 0; grid.hidden = filtered.length === 0;
  resourceCount.textContent = String(filtered.length).padStart(2, "0");
}
searchInput.addEventListener("input", renderResources);
categoryFilter.addEventListener("change", () => {
  activeCategory = categoryFilter.value; renderChips(["all", ...new Set(resources.map(item => item.category))]); renderResources();
});
document.getElementById("clearFilters").addEventListener("click", () => {
  searchInput.value = ""; categoryFilter.value = "all"; activeCategory = "all";
  renderChips(["all", ...new Set(resources.map(item => item.category))]); renderResources();
});
document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault(); searchInput.focus();
  }
});
document.getElementById("year").textContent = new Date().getFullYear();
setupProfileLinks(); setupCategories(); renderResources();

if (firebaseReady) {
  import("https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js").then(async appSdk => {
    const [dbSdk] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js")
    ]);
    const app = appSdk.initializeApp(firebaseConfig);
    const db = dbSdk.getFirestore(app);
    try {
      const snapshot = await dbSdk.getDocs(dbSdk.collection(db, "resources"));
      const liveResources = snapshot.docs.map(record => {
        const item = record.data();
        const date = item.updatedAt?.toDate ? item.updatedAt.toDate().getFullYear().toString() : "Free resource";
        return { ...item, date };
      });
      resources = liveResources;
      setupCategories(); renderResources();
    } catch (error) {
      console.warn("Could not load published resources from Firebase; showing preview items.", error);
    }
  });
}
