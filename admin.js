import { firebaseConfig, firebaseReady } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc,
  query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import {
  getStorage, ref, uploadBytes, getDownloadURL, deleteObject
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js";

const $ = id => document.getElementById(id);
const loginPanel = $("loginPanel"), dashboard = $("dashboard");
let auth, db, storage, editingId = null, editingFileUrl = "";

function message(id, text) { $(id).textContent = text; }
function showDashboard(isLoggedIn) {
  loginPanel.hidden = isLoggedIn;
  dashboard.hidden = !isLoggedIn;
}
if (!firebaseReady) {
  $("loginForm").querySelector("button").disabled = true;
  message("loginMessage", "Firebase is not configured yet. Add your Firebase web app settings in firebase-config.js.");
} else {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app); db = getFirestore(app); storage = getStorage(app);
  onAuthStateChanged(auth, async user => {
    showDashboard(!!user);
    if (user) await loadResources();
  });
}

$("loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!firebaseReady) return;
  try {
    await signInWithEmailAndPassword(auth, $("loginEmail").value.trim(), $("loginPassword").value);
    message("loginMessage", "");
  } catch (error) {
    message("loginMessage", "Sign in failed. Check your email/password and Firebase Authentication setup.");
  }
});
$("logoutBtn").addEventListener("click", () => signOut(auth));

$("resourceType").addEventListener("change", () => {
  const isPdf = $("resourceType").value === "PDF";
  $("fileLabel").hidden = !isPdf;
  $("urlLabel").hidden = isPdf;
  $("fileHelp").textContent = isPdf
    ? "PDF files only. Maximum size: 15 MB. Leave empty when editing to keep the existing PDF."
    : "Paste a full public URL beginning with https://.";
});

async function loadResources() {
  const list = $("adminResourceList");
  list.textContent = "Loading resources…";
  try {
    const snap = await getDocs(query(collection(db, "resources"), orderBy("createdAt", "desc")));
    list.innerHTML = "";
    if (snap.empty) { list.textContent = "No resources yet. Add your first resource below."; return; }
    snap.forEach(record => {
      const item = record.data();
      const row = document.createElement("div"); row.className = "admin-item";
      const info = document.createElement("div");
      const title = document.createElement("strong"); title.textContent = item.title || "Untitled";
      const meta = document.createElement("small"); meta.textContent = `${item.category || "Uncategorised"} · ${item.type || "Resource"}`;
      info.append(title, meta);
      const actions = document.createElement("div"); actions.className = "admin-actions";
      const edit = document.createElement("button"); edit.className = "admin-btn secondary"; edit.type = "button"; edit.textContent = "Edit";
      edit.addEventListener("click", () => beginEdit(record.id, item));
      const remove = document.createElement("button"); remove.className = "admin-btn danger"; remove.type = "button"; remove.textContent = "Delete";
      remove.addEventListener("click", () => removeResource(record.id, item));
      actions.append(edit, remove); row.append(info, actions); list.append(row);
    });
  } catch (error) {
    list.textContent = "Could not load resources. Check your Firestore rules and connection.";
  }
}

function beginEdit(id, item) {
  editingId = id; editingFileUrl = item.file || "";
  $("formHeading").textContent = "Edit resource";
  $("resourceTitle").value = item.title || "";
  $("resourceCategory").value = item.category || "";
  $("resourceDescription").value = item.description || "";
  $("resourceType").value = item.type || "PDF";
  $("resourceUrl").value = item.type === "LINK" ? item.file || "" : "";
  $("resourceFile").value = "";
  $("resourceType").dispatchEvent(new Event("change"));
  $("saveResourceBtn").textContent = "Update resource";
  $("cancelEditBtn").hidden = false;
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
}
function resetForm() {
  editingId = null; editingFileUrl = "";
  $("resourceForm").reset();
  $("formHeading").textContent = "Add a new resource";
  $("saveResourceBtn").textContent = "Save resource";
  $("cancelEditBtn").hidden = true;
  $("resourceType").dispatchEvent(new Event("change"));
}
$("cancelEditBtn").addEventListener("click", resetForm);

$("resourceForm").addEventListener("submit", async event => {
  event.preventDefault();
  const type = $("resourceType").value;
  const title = $("resourceTitle").value.trim();
  const category = $("resourceCategory").value.trim();
  const description = $("resourceDescription").value.trim();
  let file = type === "LINK" ? $("resourceUrl").value.trim() : editingFileUrl;
  let storagePath = "";
  const upload = $("resourceFile").files[0];

  if (type === "LINK" && !/^https:\/\/\S+/i.test(file)) {
    message("adminMessage", "Please enter a valid HTTPS link."); return;
  }
  if (type === "PDF" && upload) {
    if (upload.type !== "application/pdf" || upload.size > 15 * 1024 * 1024) {
      message("adminMessage", "Choose a PDF file smaller than 15 MB."); return;
    }
  } else if (type === "PDF" && !file) {
    message("adminMessage", "Please select a PDF file."); return;
  }

  const button = $("saveResourceBtn"); button.disabled = true;
  message("adminMessage", "Saving resource…");
  try {
    if (type === "PDF" && upload) {
      const safeName = upload.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      storagePath = `resources/${Date.now()}-${safeName}`;
      const fileRef = ref(storage, storagePath);
      await uploadBytes(fileRef, upload, { contentType: "application/pdf" });
      file = await getDownloadURL(fileRef);
    }
    const data = { title, category, description, type, file, storagePath, updatedAt: serverTimestamp() };
    if (editingId) await updateDoc(doc(db, "resources", editingId), data);
    else await addDoc(collection(db, "resources"), { ...data, createdAt: serverTimestamp() });
    message("adminMessage", "Resource saved successfully.");
    resetForm(); await loadResources();
  } catch (error) {
    message("adminMessage", "Could not save. Check Firebase Storage and Firestore rules.");
  } finally { button.disabled = false; }
});

async function removeResource(id, item) {
  if (!confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
  try {
    await deleteDoc(doc(db, "resources", id));
    if (item.storagePath) {
      try { await deleteObject(ref(storage, item.storagePath)); } catch (_) {}
    }
    message("adminMessage", "Resource deleted.");
    await loadResources();
  } catch (error) { message("adminMessage", "Could not delete this resource. Check your Firebase rules."); }
}
