// ===============================
// Firebase Configuration
// ===============================
const firebaseConfig = {
  apiKey: "AIzaSyBzboungS5cgVVG8kXleilL__FKut8LHCY",
  authDomain: "tokenflow-9509b.firebaseapp.com",
  projectId: "tokenflow-9509b",
  storageBucket: "tokenflow-9509b.appspot.com",
  messagingSenderId: "634273415590",
  appId: "1:634273415590:web:b436e1f87d63e13bf18f67"
};

// ===============================
// Initialize Firebase
// ===============================
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

console.log("✅ Firebase initialized");

// ===============================
// DOM Elements
// ===============================
const loginBtn = document.getElementById("login");
const takeTokenBtn = document.getElementById("takeToken");
const cancelTokenBtn = document.getElementById("cancelToken");
const serviceEl = document.getElementById("service");
const tokenDiv = document.getElementById("token");
const queueDiv = document.getElementById("queue");

let currentTokenId = null;

// ===============================
// Login with Google
// ===============================
loginBtn.addEventListener("click", () => {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider)
    .then(() => console.log("✅ Logged in"))
    .catch(err => alert(err.message));
});

// ===============================
// Auth State Listener
// ===============================
auth.onAuthStateChanged(user => {
  if (user) {
    console.log("User:", user.displayName);
    listenQueue();
  }
});

// ===============================
// Take Token
// ===============================
takeTokenBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) return alert("Login first!");

  const service = serviceEl.value;

  const docRef = await db
    .collection("queues")
    .doc(service)
    .collection("tokens")
    .add({
      userId: user.uid,
      name: user.displayName,
      status: "WAITING",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

  currentTokenId = docRef.id;
  tokenDiv.innerText = docRef.id;
});

// ===============================
// Cancel Token
// ===============================
cancelTokenBtn.addEventListener("click", async () => {
  if (!currentTokenId) return;

  await db
    .doc(`queues/${serviceEl.value}/tokens/${currentTokenId}`)
    .delete();

  currentTokenId = null;
  tokenDiv.innerText = "—";
});

// ===============================
// Listen to Queue Updates
// ===============================
function listenQueue() {
  const service = serviceEl.value;

  db.collection("queues")
    .doc(service)
    .collection("tokens")
    .orderBy("createdAt")
    .onSnapshot(snapshot => {
      let html = "";
      snapshot.forEach(doc => {
        const d = doc.data();
        html += `<p>${d.name} — ${d.status}</p>`;
      });
      queueDiv.innerHTML = html;
    });
}

// Reload queue when service changes
serviceEl.addEventListener("change", listenQueue);
