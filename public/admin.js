// ===============================
// Firebase Config
// ===============================
const firebaseConfig = {
  apiKey: "AIzaSyBzboungS5cgVVG8kXleilL__FKut8LHCY",
  authDomain: "tokenflow-9509b.firebaseapp.com",
  projectId: "tokenflow-9509b",
  storageBucket: "tokenflow-9509b.appspot.com",
  messagingSenderId: "634273415590",
  appId: "1:634273415590:web:b436e1f87d63e13bf18f67"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

console.log("✅ Admin Firebase initialized");

// ===============================
// DOM
// ===============================
const loginBtn = document.getElementById("login");
const serviceEl = document.getElementById("service");
const listEl = document.getElementById("list");

// ===============================
// Login
// ===============================
loginBtn.onclick = () => {
  auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
};

// ===============================
// Auth Listener
// ===============================
auth.onAuthStateChanged(user => {
  if (user) {
    loadQueue();
    serviceEl.onchange = loadQueue;
  }
});

// ===============================
// Load Queue
// ===============================
function loadQueue() {
  const service = serviceEl.value;

  db.collection("queues")
    .doc(service)
    .collection("tokens")
    .orderBy("tokenNumber")
    .onSnapshot(snapshot => {
      let html = "";

      snapshot.forEach(doc => {
        const d = doc.data();

        html += `
          <p>
            Token ${d.tokenNumber} — ${d.name}
            <button onclick="callToken('${service}','${doc.id}')">Call</button>
            <button onclick="serveToken('${service}','${doc.id}')">Serve</button>
            <button onclick="skipToken('${service}','${doc.id}')">Skip</button>
          </p>
        `;
      });

      listEl.innerHTML = html;
    });
}

// ===============================
// Admin Actions
// ===============================
window.callToken = (service, id) =>
  db.doc(`queues/${service}/tokens/${id}`).update({
    status: "CALLING",
    calledAt: firebase.firestore.FieldValue.serverTimestamp()
  });

window.serveToken = (service, id) =>
  db.doc(`queues/${service}/tokens/${id}`).delete();

window.skipToken = (service, id) =>
  db.doc(`queues/${service}/tokens/${id}`).delete();
