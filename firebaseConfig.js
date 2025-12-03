// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCx88lLZRDMCsPW7HFr7nLYoqtgEhR37nA",
  authDomain: "pbp-project-naifah.firebaseapp.com",
  projectId: "pbp-project-naifah",
  storageBucket: "pbp-project-naifah.firebasestorage.app",
  messagingSenderId: "221774028644",
  appId: "1:221774028644:web:8b2c86e5bf93569621e471"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services and export them
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
