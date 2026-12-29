import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCclvP4qFmepvmItMXxVrKp2WHK-E-fKFg",
  authDomain: "ar-study-centre.firebaseapp.com",
  projectId: "ar-study-centre",
  storageBucket: "ar-study-centre.firebasestorage.app",
  messagingSenderId: "20992832659",
  appId: "1:20992832659:web:dbe8eeb7fc7f4fdf0fc966",
  measurementId: "G-CD0NCXQFTJ"
};

const ADMIN_EMAIL = "rajankit22820@gmail.com";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// UI Elements
const getStartedBtn = document.getElementById("getStartedBtn");
const logoutBtn = document.getElementById("logoutBtn");
const loginModal = document.getElementById("loginModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const loginForm = document.getElementById("loginForm");
const userStatus = document.getElementById("userStatus");
const adminPanel = document.getElementById("adminPanel");
const addNoteForm = document.getElementById("addNoteForm");
const notesContainer = document.getElementById("notesContainer");
const searchInput = document.getElementById("searchInput");
const filterChips = document.getElementById("filterChips");

let allNotes = [];
let activeSubject = "All";
let isAdmin = false;

// Auth State Observer
onAuthStateChanged(auth, (user) => {
  if (user) {
    getStartedBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
    loginModal.style.display = "none";
    userStatus.textContent = user.email;
    isAdmin = user.email === ADMIN_EMAIL;
    adminPanel.style.display = isAdmin ? "block" : "none";
  } else {
    getStartedBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
    userStatus.textContent = "";
    isAdmin = false;
    adminPanel.style.display = "none";
  }
  renderNotes();
});

// Modal Controls
getStartedBtn.addEventListener("click", () => (loginModal.style.display = "flex"));
closeModalBtn.addEventListener("click", () => (loginModal.style.display = "none"));
loginModal.addEventListener("click", (e) => {
  if (e.target === loginModal) loginModal.style.display = "none";
});

// Login Submit
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  try {
    await signInWithEmailAndPassword(auth, email, password);
    loginForm.reset();
  } catch (err) {
    alert("Login Failed: " + err.message);
  }
});

// Logout
logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (err) {
    console.error("Logout error:", err);
  }
});

// Firestore Real-time Listener
const notesRef = collection(db, "notes");
const q = query(notesRef, orderBy("createdAt", "desc"));

onSnapshot(
  q,
  (snapshot) => {
    allNotes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderNotes();
  },
  (err) => {
    console.error("Firestore error:", err);
    notesContainer.innerHTML = `<p class="empty-msg">Firestore load nahi hua. Firebase rules check karo.</p>`;
  }
);

// Render Notes
function renderNotes() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const filtered = allNotes.filter((n) => {
    const matchSub = activeSubject === "All" || n.subject === activeSubject;
    const matchSearch =
      (n.title || "").toLowerCase().includes(searchTerm) ||
      (n.subject || "").toLowerCase().includes(searchTerm);
    return matchSub && matchSearch;
  });

  if (filtered.length === 0) {
    notesContainer.innerHTML = `<p class="empty-msg">Abhi koi notes nahi mile. Admin Panel se pehla note add karo!</p>`;
    return;
  }

  notesContainer.innerHTML = filtered
    .map(
      (n) => `
      <div class="note-card">
        <div>
          <span class="badge">${n.subject || "General"}</span>
          <h4>${n.title || "Untitled"}</h4>
        </div>
        <div class="card-actions">
          <a href="${n.link}" target="_blank" rel="noopener">Open PDF</a>
          ${isAdmin ? `<button class="btn-del" data-id="${n.id}" title="Delete">✕</button>` : ""}
        </div>
      </div>
    `
    )
    .join("");

  // Delete button listener (sirf admin ke liye)
  document.querySelectorAll(".btn-del").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (confirm("Ye note delete karna hai?")) {
        await deleteDoc(doc(db, "notes", btn.dataset.id));
      }
    });
  });
}

// Add Note (Admin Panel)
addNoteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("noteTitle").value.trim();
  const subject = document.getElementById("noteSubject").value;
  const link = document.getElementById("noteLink").value.trim();

  try {
    await addDoc(notesRef, {
      title,
      subject,
      link,
      createdAt: serverTimestamp()
    });
    addNoteForm.reset();
    alert("Note publish ho gaya!");
  } catch (err) {
    alert("Error: " + err.message);
  }
});

// Search & Filter Events
searchInput.addEventListener("input", renderNotes);
filterChips.addEventListener("click", (e) => {
  if (!e.target.classList.contains("chip")) return;
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  e.target.classList.add("active");
  activeSubject = e.target.dataset.subject;
  renderNotes();
});
