import { initializeApp } from
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  addDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp
} from
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Replace with your Firebase project configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBFx7oVAAYq69Jh0wTl7J0HBnk6cpX_1uQ",
  authDomain: "life-connection-8387b.firebaseapp.com",
  databaseURL: "https://life-connection-8387b-default-rtdb.firebaseio.com",
  projectId: "life-connection-8387b",
  storageBucket: "life-connection-8387b.firebasestorage.app",
  messagingSenderId: "837352028121",
  appId: "1:837352028121:web:484c9b7e7ad94d29330bc8",
  measurementId: "G-Y37C66DN4Q"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// REGISTER USER
export async function registerUser(name, email, password) {
  const result = await createUserWithEmailAndPassword(
    auth, email, password
  );

  await setDoc(doc(db, "users", result.user.uid), {
    name: name,
    email: email,
    uid: result.user.uid,
    createdAt: serverTimestamp()
  });

  return result.user;
}

// LOGIN USER
export function loginUser(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

// LOGOUT
export function logoutUser() {
  return signOut(auth);
}

// ADD DONOR
export async function addDonor(donor) {
  return addDoc(collection(db, "donors"), {
    name: donor.name,
    district: donor.district,
    bloodGroup: donor.bloodGroup,
    uid: auth.currentUser.uid,
    consent: true,
    createdAt: serverTimestamp()
  });
}

// SEARCH DONORS
export async function getDonors(district, bloodGroup) {
  const donorQuery = query(
    collection(db, "donors"),
    where("district", "==", district),
    where("bloodGroup", "==", bloodGroup),
    where("consent", "==", true)
  );

  const result = await getDocs(donorQuery);

  return result.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}