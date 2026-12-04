
import { firebaseConfig, firebaseReady } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const $ = id => document.getElementById(id);

const loginPanel = $("loginPanel");
const dashboard = $("dashboard");

let auth;
let db;
let editingResourceId = null;
let editingCertificateId = null;

function message(id, text) {
  $(id).textContent = text;
}

function showDashboard(isLoggedIn) {
  loginPanel.hidden = isLoggedIn;
  dashboard.hidden = !isLoggedIn;
}

function validHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

if (!firebaseReady) {
  $("loginForm").querySelector("button").disabled = true;
  message("loginMessage", "Firebase is not configured. Check firebase-config.js.");
} else {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);

  onAuthStateChanged(auth, async user => {
    showDashboard(!!user);

    if (user) {
      await loadResources();
      await loadCertificates();
    }
  });
}

// LOGIN
$("loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!firebaseReady) return;

  try {
    await signInWithEmailAndPassword(
      auth,
      $("loginEmail").value.trim(),
      $("loginPassword").value
    );
    message("loginMessage", "");
  } catch (error) {
    message("loginMessage", "Sign in failed. Check your email and password.");
  }
});

$("logoutBtn").addEventListener("click", async () => {
  if (auth) await signOut(auth);
});

// ---------------- RESOURCES ----------------

async function loadResources() {
  const list = $("adminResourceList");
  list.textContent = "Loading resources…";

  try {
    const snap = await getDocs(
      query(collection(db, "resources"), orderBy("createdAt", "desc"))
    );

    list.innerHTML = "";

    if (snap.empty) {
      list.textContent = "No resources yet. Add your first resource below.";
      return;
    }

    snap.forEach(record => {
      const item = record.data();

      const row = document.createElement("div");
      row.className = "admin-item";

      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = item.title || "Untitled";

      const meta = document.createElement("small");
      meta.textContent = `${item.category || "Uncategorised"} · ${item.type || "Resource"}`;

      info.append(title, meta);

      const actions = document.createElement("div");
      actions.className = "admin-actions";

      const edit = document.createElement("button");
      edit.className = "admin-btn secondary";
      edit.type = "button";
      edit.textContent = "Edit";
      edit.addEventListener("click", () => beginResourceEdit(record.id, item));

      const remove = document.createElement("button");
      remove.className = "admin-btn danger";
      remove.type = "button";
      remove.textContent = "Delete";
      remove.addEventListener("click", () => removeResource(record.id, item));

      actions.append(edit, remove);
      row.append(info, actions);
      list.append(row);
    });
  } catch (error) {
    list.textContent = "Could not load resources. Check your Firestore rules and connection.";
  }
}

function beginResourceEdit(id, item) {
  editingResourceId = id;

  $("formHeading").textContent = "Edit resource";
  $("resourceTitle").value = item.title || "";
  $("resourceCategory").value = item.category || "";
  $("resourceDescription").value = item.description || "";
  $("resourceType").value = item.type || "PDF";
  $("resourceUrl").value = item.file || "";

  $("saveResourceBtn").textContent = "Update resource";
  $("cancelEditBtn").hidden = false;

  $("resourceForm").scrollIntoView({ behavior: "smooth" });
}

function resetResourceForm() {
  editingResourceId = null;
  $("resourceForm").reset();
  $("formHeading").textContent = "Add a new resource";
  $("saveResourceBtn").textContent = "Save resource";
  $("cancelEditBtn").hidden = true;
}

$("cancelEditBtn").addEventListener("click", resetResourceForm);

$("resourceForm").addEventListener("submit", async event => {
  event.preventDefault();

  const title = $("resourceTitle").value.trim();
  const category = $("resourceCategory").value.trim();
  const description = $("resourceDescription").value.trim();
  const type = $("resourceType").value;
  const file = $("resourceUrl").value.trim();

  if (!validHttpsUrl(file)) {
    message("adminMessage", "Please enter a valid HTTPS resource URL.");
    return;
  }

  const button = $("saveResourceBtn");
  button.disabled = true;
  message("adminMessage", "Saving resource…");

  try {
    const data = {
      title,
      category,
      description,
      type,
      file,
      updatedAt: serverTimestamp()
    };

    if (editingResourceId) {
      await updateDoc(doc(db, "resources", editingResourceId), data);
    } else {
      await addDoc(collection(db, "resources"), {
        ...data,
        createdAt: serverTimestamp()
      });
    }

    message("adminMessage", "Resource saved successfully.");
    resetResourceForm();
    await loadResources();
  } catch (error) {
    message("adminMessage", "Could not save resource. Check your Firestore rules.");
  } finally {
    button.disabled = false;
  }
});

async function removeResource(id, item) {
  if (!confirm(`Delete "${item.title}"? This cannot be undone.`)) return;

  try {
    await deleteDoc(doc(db, "resources", id));
    message("adminMessage", "Resource deleted.");
    await loadResources();
  } catch (error) {
    message("adminMessage", "Could not delete this resource. Check your Firestore rules.");
  }
}

// ---------------- CERTIFICATIONS ----------------

async function loadCertificates() {
  const list = $("adminCertificateList");
  list.textContent = "Loading certificates…";

  try {
    const snap = await getDocs(
      query(collection(db, "certificates"), orderBy("createdAt", "desc"))
    );

    list.innerHTML = "";

    if (snap.empty) {
      list.textContent = "No certificates yet. Add your first certificate below.";
      return;
    }

    snap.forEach(record => {
      const item = record.data();

      const row = document.createElement("div");
      row.className = "admin-item";

      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = item.name || "Untitled certificate";

      const meta = document.createElement("small");
      meta.textContent = `${item.organization || "Unknown organization"} · ${item.issueDate || "No date"}`;

      info.append(title, meta);

      const actions = document.createElement("div");
      actions.className = "admin-actions";

      const edit = document.createElement("button");
      edit.className = "admin-btn secondary";
      edit.type = "button";
      edit.textContent = "Edit";
      edit.addEventListener("click", () => beginCertificateEdit(record.id, item));

      const remove = document.createElement("button");
      remove.className = "admin-btn danger";
      remove.type = "button";
      remove.textContent = "Delete";
      remove.addEventListener("click", () => removeCertificate(record.id, item));

      actions.append(edit, remove);
      row.append(info, actions);
      list.append(row);
    });
  } catch (error) {
    list.textContent = "Could not load certificates. Check your Firestore rules and connection.";
  }
}

function beginCertificateEdit(id, item) {
  editingCertificateId = id;

  $("certificateFormHeading").textContent = "Edit certificate";
  $("certificateName").value = item.name || "";
  $("certificateOrganization").value = item.organization || "";
  $("certificateDate").value = item.issueDate || "";
  $("certificateImage").value = item.imageUrl || "";
  $("certificateVerify").value = item.verifyUrl || "";

  $("saveCertificateBtn").textContent = "Update certificate";
  $("cancelCertificateEditBtn").hidden = false;

  $("certificateForm").scrollIntoView({ behavior: "smooth" });
}

function resetCertificateForm() {
  editingCertificateId = null;
  $("certificateForm").reset();
  $("certificateFormHeading").textContent = "Add a certificate";
  $("saveCertificateBtn").textContent = "Save certificate";
  $("cancelCertificateEditBtn").hidden = true;
}

$("cancelCertificateEditBtn").addEventListener("click", resetCertificateForm);

$("certificateForm").addEventListener("submit", async event => {
  event.preventDefault();

  const name = $("certificateName").value.trim();
  const organization = $("certificateOrganization").value.trim();
  const issueDate = $("certificateDate").value;
  const imageUrl = $("certificateImage").value.trim();
  const verifyUrl = $("certificateVerify").value.trim();

  if (!validHttpsUrl(imageUrl)) {
    message("certificateMessage", "Please enter a valid HTTPS certificate image URL.");
    return;
  }

  if (verifyUrl && !validHttpsUrl(verifyUrl)) {
    message("certificateMessage", "The verification URL must begin with https://.");
    return;
  }

  const button = $("saveCertificateBtn");
  button.disabled = true;
  message("certificateMessage", "Saving certificate…");

  try {
    const data = {
      name,
      organization,
      issueDate,
      imageUrl,
      verifyUrl,
      updatedAt: serverTimestamp()
    };

    if (editingCertificateId) {
      await updateDoc(doc(db, "certificates", editingCertificateId), data);
    } else {
      await addDoc(collection(db, "certificates"), {
        ...data,
        createdAt: serverTimestamp()
      });
    }

    message("certificateMessage", "Certificate saved successfully.");
    resetCertificateForm();
    await loadCertificates();
  } catch (error) {
    message("certificateMessage", "Could not save certificate. Check your Firestore rules.");
  } finally {
    button.disabled = false;
  }
});

async function removeCertificate(id, item) {
  if (!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;

  try {
    await deleteDoc(doc(db, "certificates", id));
    message("certificateMessage", "Certificate deleted.");
    await loadCertificates();
  } catch (error) {
    message("certificateMessage", "Could not delete certificate. Check your Firestore rules.");
  }
}
