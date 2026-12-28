import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCclvP4qFmepvmItMXxVrKp2WHK-E-fKFg",
  authDomain: "ar-study-centre.firebaseapp.com",
  projectId: "ar-study-centre",
  storageBucket: "ar-study-centre.firebasestorage.app",
  messagingSenderId: "20992832659",
  appId: "1:20992832659:web:dbe8eeb7fc7f4fdf0fc966",
  measurementId: "G-CD0NCXQFTJ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// UI Elements
const getStartedBtn = document.getElementById("getStartedBtn");
const logoutBtn = document.getElementById("logoutBtn");
const loginSection = document.getElementById("loginSection");
const loginForm = document.getElementById("loginForm");
const userStatus = document.getElementById("userStatus");

// Auth State Observer (लॉग इन / लॉग आउट के हिसाब से UI बदलेगा)
onAuthStateChanged(auth, (user) => {
  if (user) {
    getStartedBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
    loginSection.style.display = "none";
    userStatus.textContent = "Signed in as: " + user.email;
  } else {
    getStartedBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
    userStatus.textContent = "";
  }
});

// Get Started बटन से बॉक्स खोलें / बंद करें
if (getStartedBtn) {
  getStartedBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    loginSection.style.display = loginSection.style.display === "none" ? "block" : "none";
  });
}

// बाहर क्लिक करने पर Login बॉक्स बंद करें
document.addEventListener("click", (e) => {
  if (loginSection && getStartedBtn && !loginSection.contains(e.target) && e.target !== getStartedBtn) {
    loginSection.style.display = "none";
  }
});

// Login Form Submit
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      loginForm.reset();
    } catch (error) {
      alert("Login Failed: " + error.message);
    }
  });
}

// Log Out बटन
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    try {
      await signOut(auth);
      alert("Logged out successfully!");
    } catch (error) {
      console.error("Logout error:", error);
    }
  });
}
