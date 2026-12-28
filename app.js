import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// आपकी असली Firebase Configuration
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

// Login Function
export async function loginUser(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

// Signup Function
export async function signupUser(email, password) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

// Logout Function
export async function logoutUser() {
  await signOut(auth);
}

// यूज़र लॉग इन है या नहीं, यह चेक करने के लिए
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("Signed in:", user.email);
  } else {
    console.log("Signed out");
  }
});

// UI Elements
const getStartedBtn = document.getElementById("getStartedBtn");
const loginSection = document.getElementById("loginSection");
const loginForm = document.getElementById("loginForm");

// बाहर क्लिक करने पर Login बॉक्स बंद करने के लिए
document.addEventListener("click", (e) => {
  if (loginSection && getStartedBtn && !loginSection.contains(e.target) && e.target !== getStartedBtn) {
    loginSection.style.display = "none";
  }
});

// Form Submit होने पर असली Firebase Login
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
      const user = await loginUser(email, password);
      alert("Login Successful! Welcome: " + user.email);
      loginSection.style.display = "none";
      loginForm.reset();
    } catch (error) {
      alert("Login Failed: " + error.message);
    }
  });
}
