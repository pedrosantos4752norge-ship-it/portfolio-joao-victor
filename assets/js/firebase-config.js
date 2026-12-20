// Firebase Web App configuration.
// These values identify your Firebase project; they are not passwords or private keys.
// Paste the config from Firebase Console > Project settings > Your apps > Web app.
export const firebaseConfig = {
  apiKey: "COLE_SUA_API_KEY",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJECT_ID",
  storageBucket: "SEU_PROJETO.appspot.com",
  messagingSenderId: "SEU_SENDER_ID",
  appId: "SEU_APP_ID"
};
export const isFirebaseConfigured = !Object.values(firebaseConfig).some(v => String(v).startsWith("COLE_") || String(v).startsWith("SEU_"));
