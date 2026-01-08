// ===============================
// State
console.log("🔥 APP VERSION 2026-01-08-BANNER");
console.log("🔥 APP VERSION MOBILE FIX 1");

// ===============================
let soundEnabled = false;
let notified = false;
let currentTokenId = localStorage.getItem("tokenId");
let unsubscribeQueue = null;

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

console.log("✅ Student Firebase initialized");

// ===============================
// DOM Ready
// ===============================
document.addEventListener("DOMContentLoaded", () => {

  const loginBtn = document.getElementById("login");
  const enableSoundBtn = document.getElementById("enableSound");
  const takeTokenBtn = document.getElementById("takeToken");
  const cancelTokenBtn = document.getElementById("cancelToken");
  const serviceEl = document.getElementById("service");
  const tokenDiv = document.getElementById("token");
  const queueDiv = document.getElementById("queue");

  // ===============================
  // 🔔 Banner Notification
  // ===============================
  function showBanner(message) {
    const banner = document.createElement("div");
    banner.innerText = message;

    banner.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #1a73e8;
      color: white;
      padding: 14px 18px;
      border-radius: 6px;
      font-weight: 500;
      box-shadow: 0 4px 12px rgba(0,0,0,0.25);
      z-index: 9999;
    `;

    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 4000);
  }

  // ===============================
  // Enable Sound
  // ===============================
  enableSoundBtn.onclick = () => {
    const audio = new Audio("notify.mp3");
    audio.play().then(() => {
      soundEnabled = true;
      showBanner("🔊 Sound enabled");
    });
  };

  // ===============================
  // Login
  // ===============================
  loginBtn.onclick = () => {
    auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  };

  // ===============================
  // Attach Queue Listener
  // ===============================
  function attachQueue() {
    const service = serviceEl.value;

    if (unsubscribeQueue) unsubscribeQueue();

    unsubscribeQueue = db
      .collection("queues")
      .doc(service)
      .collection("tokens")
      .orderBy("tokenNumber")
      .onSnapshot(snapshot => {

        let html = "";

        snapshot.forEach(doc => {
          const d = doc.data();

          // Reset notification if status changed
          if (d.userId === auth.currentUser?.uid && d.status !== "CALLING") {
            notified = false;
          }
         if (
  d.userId === auth.currentUser?.uid &&
  d.status === "CALLING" &&
  !notified
) {
            notified = true;

            if (soundEnabled) {
              new Audio("notify.mp3").play();
            }

            showBanner("🔔 Your turn now!");
          }

          html += `<p>Token ${d.tokenNumber} — ${d.name}</p>`;
        });

        queueDiv.innerHTML = html;
      });
  }

  // ===============================
  // Auth
  // ===============================
  auth.onAuthStateChanged(() => attachQueue());
  serviceEl.onchange = attachQueue;

  // ===============================
  // Take Token
  // ===============================
  takeTokenBtn.onclick = async () => {
    const user = auth.currentUser;
    if (!user) {
      showBanner("⚠️ Please login first");
      return;
    }

    const service = serviceEl.value;
    const queueRef = db.collection("queues").doc(service);

    await db.runTransaction(async tx => {
      const queueDoc = await tx.get(queueRef);

      let nextNumber = 1;
      if (queueDoc.exists && queueDoc.data().lastToken) {
        nextNumber = queueDoc.data().lastToken + 1;
      }

      tx.set(queueRef, { lastToken: nextNumber }, { merge: true });

      const tokenRef = queueRef.collection("tokens").doc();
      tx.set(tokenRef, {
        userId: user.uid,
        name: user.displayName,
        tokenNumber: nextNumber,
        status: "WAITING",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      currentTokenId = tokenRef.id;
      localStorage.setItem("tokenId", currentTokenId);
      notified = false;

      tokenDiv.innerText = `Token ${nextNumber}`;
    });
  };

  // ===============================
  // Cancel Token
  // ===============================
  cancelTokenBtn.onclick = async () => {
    if (!currentTokenId) return;

    await db
      .doc(`queues/${serviceEl.value}/tokens/${currentTokenId}`)
      .delete();

    localStorage.removeItem("tokenId");
    currentTokenId = null;
    tokenDiv.innerText = "—";
  };

});
