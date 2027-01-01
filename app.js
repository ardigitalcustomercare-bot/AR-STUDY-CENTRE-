import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  setDoc,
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
const googleProvider = new GoogleAuthProvider();

// UI Elements
const bookLoader = document.getElementById("bookLoader");
const getStartedBtn = document.getElementById("getStartedBtn");
const heroStartBtn = document.getElementById("heroStartBtn");
const logoutBtn = document.getElementById("logoutBtn");
const loginModal = document.getElementById("loginModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const tabSignIn = document.getElementById("tabSignIn");
const tabSignUp = document.getElementById("tabSignUp");
const authForm = document.getElementById("authForm");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const googleSignInBtn = document.getElementById("googleSignInBtn");
const userStatus = document.getElementById("userStatus");
const publicShowcase = document.getElementById("publicShowcase");
const protectedSection = document.getElementById("protectedSection");
const adminPanel = document.getElementById("adminPanel");
const addNoteForm = document.getElementById("addNoteForm");
const notesContainer = document.getElementById("notesContainer");
const searchInput = document.getElementById("searchInput");
const filterChips = document.getElementById("filterChips");
const usersList = document.getElementById("usersList");

let allNotes = [];
let activeSubject = "All";
let isAdmin = false;
let isSignUpMode = false;

const showLoader = (show) => {
  bookLoader.style.display = show ? "flex" : "none";
};

// Save / Update User in Firestore 'users' collection
async function saveUserRecord(user) {
  try {
    await setDoc(
      doc(db, "users", user.uid),
      {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || "Student",
        lastLogin: serverTimestamp()
      },
      { merge: true }
    );
  } catch (err) {
    console.error("User save error:", err);
  }
}

// Auth State Observer
onAuthStateChanged(auth, (user) => {
  showLoader(false);
  if (user) {
    getStartedBtn.style.display = "none";
    heroStartBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
    loginModal.style.display = "none";
    publicShowcase.style.display = "none";
    protectedSection.style.display = "block";
    userStatus.textContent = user.email;
    isAdmin = user.email === ADMIN_EMAIL;
    adminPanel.style.display = isAdmin ? "block" : "none";
    saveUserRecord(user);
    if (isAdmin) loadUsers();
  } else {
    getStartedBtn.style.display = "inline-block";
    heroStartBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
    publicShowcase.style.display = "block";
    protectedSection.style.display = "none";
    userStatus.textContent = "";
    isAdmin = false;
    adminPanel.style.display = "none";
  }
  renderNotes();
});

// Modal Controls
[getStartedBtn, heroStartBtn].forEach((btn) =>
  btn.addEventListener("click", () => (loginModal.style.display = "flex"))
);
closeModalBtn.addEventListener("click", () => (loginModal.style.display = "none"));
loginModal.addEventListener("click", (e) => {
  if (e.target === loginModal) loginModal.style.display = "none";
});

tabSignIn.addEventListener("click", () => {
  isSignUpMode = false;
  tabSignIn.classList.add("active");
  tabSignUp.classList.remove("active");
  authSubmitBtn.textContent = "Sign In";
});
tabSignUp.addEventListener("click", () => {
  isSignUpMode = true;
  tabSignUp.classList.add("active");
  tabSignIn.classList.remove("active");
  authSubmitBtn.textContent = "Create Account";
});

// Email Sign In / Sign Up
authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  showLoader(true);
  try {
    if (isSignUpMode) {
      await createUserWithEmailAndPassword(auth, email, password);
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    authForm.reset();
  } catch (err) {
    showLoader(false);
    alert("Error: " + err.message);
  }
});

// Google Sign In
googleSignInBtn.addEventListener("click", async () => {
  showLoader(true);
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    showLoader(false);
    alert("Google Sign-In Error: " + err.message);
  }
});

// Logout
logoutBtn.addEventListener("click", async () => {
  showLoader(true);
  await signOut(auth);
});

// Load Users for Admin
function loadUsers() {
  onSnapshot(collection(db, "users"), (snap) => {
    const emails = snap.docs.map((d) => d.data().email).filter(Boolean);
    usersList.innerHTML = `<strong>Registered Users (${emails.length}):</strong> ${emails.join(", ") || "None"}`;
  });
}

// Firestore Notes Listener
const notesRef = collection(db, "notes");
onSnapshot(query(notesRef, orderBy("createdAt", "desc")), (snapshot) => {
  allNotes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  renderNotes();
});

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
    notesContainer.innerHTML = `<p class="empty-msg">Abhi koi notes nahi mile.</p>`;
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

  document.querySelectorAll(".btn-del").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (confirm("Ye note delete karna hai?")) {
        await deleteDoc(doc(db, "notes", btn.dataset.id));
      }
    });
  });
}

// Add Note (Admin)
addNoteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("noteTitle").value.trim();
  const subject = document.getElementById("noteSubject").value;
  const link = document.getElementById("noteLink").value.trim();
  showLoader(true);
  try {
    await addDoc(notesRef, { title, subject, link, createdAt: serverTimestamp() });
    addNoteForm.reset();
    showLoader(false);
    alert("Note publish ho gaya!");
  } catch (err) {
    showLoader(false);
    alert("Error: " + err.message);
  }
});

// Search & Filter
searchInput.addEventListener("input", renderNotes);
filterChips.addEventListener("click", (e) => {
  if (!e.target.classList.contains("chip")) return;
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  e.target.classList.add("active");
  activeSubject = e.target.dataset.subject;
  renderNotes();
});
// डिफ़ॉल्ट कैटेगरी और localStorage से सेव की हुई कैटेगरी लोड करना
const defaultCategories = ['BCA', 'Class 12', 'Class 11', 'PYQ'];
let categories = JSON.parse(localStorage.getItem('ar_categories')) || defaultCategories;

const categorySelect = document.getElementById('noteCategory'); // अपनी select ID यहाँ बदलें
const newCategoryInput = document.getElementById('newCategoryInput');
const addCategoryBtn = document.getElementById('addCategoryBtn');

// ड्रॉपडाउन अपडेट करने का फ़ंक्शन
function updateCategoryDropdown() {
  if (!noteCategory) return;
  noteCategory.innerHTML = '';
  categories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    noteCategory.appendChild(option);
  });
}

// नई कैटेगरी जोड़ने और सेव करने का बटन लॉजिक
if (addCategoryBtn) {
  addCategoryBtn.addEventListener('click', () => {
    const name = newCategoryInput.value.trim();
    if (name && !categories.includes(name)) {
      categories.push(name);
      localStorage.setItem('ar_categories', JSON.stringify(categories));
      updateCategoryDropdown();
      newCategoryInput.value = '';
      alert(`${name} कैटेगरी जुड़ गई है!`);
    } else if (categories.includes(name)) {
      alert('यह कैटेगरी पहले से मौजूद है।');
    }
  });
}

// पेज लोड होने पर ड्रॉपडाउन दिखाना
updateCategoryDropdown();
document.addEventListener('DOMContentLoaded', () => {
  // Stats counter animation
  const statValues = [6, 50, 12];
  const statElements = document.querySelectorAll('.stat-badge h3');

  statValues.forEach((target, index) => {
    if (statElements[index]) {
      let current = 0;
      const step = Math.ceil(target / 20);
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          statElements[index].textContent = target + (index === 0 ? '+' : '');
          clearInterval(timer);
        } else {
          statElements[index].textContent = current;
        }
      }, 50);
    }
  });

  // Grid interaction feedback
  document.querySelectorAll('.study-card').forEach(card => {
    card.addEventListener('click', () => {
      const topic = card.querySelector('h3').textContent;
      console.log('Opening resource for:', topic);
    });
  });
});

