// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBzboungS5cgVVG8kXleilL__FKut8LHCY",
  authDomain: "tokenflow-9509b.firebaseapp.com",
  projectId: "tokenflow-9509b",
  storageBucket: "tokenflow-9509b.appspot.com",
  messagingSenderId: "634273415590",
  appId: "1:634273415590:web:b436e1f87d63e13bf18f67"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

console.log("Admin Firebase initialized");

// Elements
const serviceEl = document.getElementById("service");
const listEl = document.getElementById("list");

serviceEl.addEventListener("change", loadQueue);

// Load queue
function loadQueue() {
  db.collection("queues")
    .doc(serviceEl.value)
    .collection("tokens")
    .orderBy("createdAt")
    .onSnapshot(snapshot => {
      let html = "";
      snapshot.forEach(doc => {
        const d = doc.data();
        html += `
          <p>
            ${d.name || "Unknown"} — ${d.status}
            <button onclick="callToken('${doc.id}')">Call</button>
            <button onclick="skipToken('${doc.id}')">Skip</button>
            <button onclick="serveToken('${doc.id}')">Serve</button>
          </p>`;
      });
      listEl.innerHTML = html;
    });
}

// Initial load
loadQueue();

// Admin actions
window.callToken = id =>
  db.doc(`queues/${serviceEl.value}/tokens/${id}`)
    .update({ status: "CALLING" });

window.skipToken = id =>
  db.doc(`queues/${serviceEl.value}/tokens/${id}`)
    .update({ status: "SKIPPED" });

window.serveToken = id =>
  db.doc(`queues/${serviceEl.value}/tokens/${id}`)
    .upd
