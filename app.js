import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js"; import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// TODO: Replace with your web app's Firebase configuration const firebaseConfig = { apiKey: "YOUR_API_KEY", authDomain: "YOUR_AUTH_DOMAIN", projectId: "YOUR_PROJECT_ID", storageBucket: "YOUR_STORAGE_BUCKET", messagingSenderId: "YOUR_MESSAGING_SENDER_ID", appId: "YOUR_APP_ID" };

// Initialize Firebase const app = initializeApp(firebaseConfig); const auth = getAuth(app);

// Example Login Function export async function loginUser(email, password) { try { const userCredential = await signInWithEmailAndPassword(auth, email, password); console.log("Logged in successfully:", userCredential.user); return userCredential.user; } catch (error) { console.error("Login error:", error.message); throw error; } }

// Example Signup Function export async function signupUser(email, password) { try { const userCredential = await createUserWithEmailAndPassword(auth, email, password); console.log("Account created successfully:", userCredential.user); return userCredential.user; } catch (error) { console.error("Signup error:", error.message); throw error; } }

// Example Logout Function export async function logoutUser() { try { await signOut(auth); console.log("Logged out successfully"); } catch (error) { console.error("Logout error:", error.message); throw error; } }

// Auth State Observer onAuthStateChanged(auth, (user) => { if (user) { console.log("User is signed in:", user.uid); } else { console.log("User is signed out"); } });

  const getStartedBtn = document.getElementById('getStartedBtn');

  const loginSection = document.getElementById('loginSection');

  const loginForm = document.getElementById('loginForm');

  getStartedBtn.addEventListener('click', (e) => {

    e.stopPropagation();

    loginSection.style.display = loginSection.style.display === 'none' ? 'block' : 'none';

  });

  document.addEventListener('click', (e) => {

    if (!loginSection.contains(e.target) && e.target !== getStartedBtn) {

      loginSection.style.display = 'none';

    }

  });

  loginForm.addEventListener('submit', (e) => {

    e.preventDefault();

    const email = document.getElementById('loginEmail').value;

    const password = document.getElementById('loginPassword').value;

    console.log('Login submitted:', email);

    // Add your authentication logic here

  });
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export async function loginUser(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error("Login error:", error.message);
    throw error;
  }
}

export async function signupUser(email, password) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error("Signup error:", error.message);
    throw error;
  }
}

export async function logoutUser() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout error:", error.message);
    throw error;
  }
}

onAuthStateChanged(auth, (user) => {
  console.log(user ? `Signed in: ${user.uid}` : "Signed out");
});

// Get Started बटन क्लिक पर लॉग इन सेक्शन दिखाएं
const getStartedBtn = document.getElementById("getStartedBtn");
const loginSection = document.getElementById("loginSection");

if (getStartedBtn && loginSection) {
  getStartedBtn.addEventListener("click", () => {
    loginSection.style.display = "block";
    loginSection.scrollIntoView({ behavior: "smooth" });
  });
}
