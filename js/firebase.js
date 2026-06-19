import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getDatabase
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyA_WpFtT8gk9pbk8KgzG27itouZSpPuAIk",
  authDomain: "raposa-c1456.firebaseapp.com",
  databaseURL: "https://raposa-c1456-default-rtdb.firebaseio.com",
  projectId: "raposa-c1456",
  storageBucket: "raposa-c1456.firebasestorage.app",
  messagingSenderId: "829482546479",
  appId: "1:829482546479:web:689ad5cacb68c1978f9dda"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);