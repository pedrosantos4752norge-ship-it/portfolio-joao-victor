# Firebase setup — Studio Digital

## 1. Create the Firebase project
1. Open https://console.firebase.google.com/ and create a project.
2. Add a Web App to the project.
3. Copy the Firebase Web App configuration into `assets/js/firebase-config.js`.
4. In Authentication > Sign-in method, enable **Email/Password**.
5. In Authentication > Users, create your own administrator account. Use a strong, unique password and do not publish it in this repository.
6. Copy that user's UID.

## 2. Configure Firestore
1. Create a Firestore Database.
2. Open the Rules tab and publish the contents of `firestore.rules`.
3. Replace `COLE_AQUI_O_UID_DO_ADMIN` with the UID from Authentication > Users.
4. Keep the rule as-is otherwise. Public visitors can read only `siteContent/main`; only that UID can write it.

## 3. Deploy and test
1. Commit the Firebase web config to `assets/js/firebase-config.js`. The web config is public by design; security comes from Authentication and Firestore Rules, not hiding the API key.
2. Wait for GitHub Pages to publish.
3. Open `/admin.html`, sign in with the administrator account and edit the catalog/profile.
4. Open the public homepage in another tab and refresh to see the saved content.

## Notes
- Never put a service-account key, private key, password, or admin credential in this repository.
- Do not use the password previously typed in chat. Set a new unique password directly in Firebase Authentication.
- If you need to change the admin account, update the UID in Firestore Rules and publish the rules again.
- Firebase configuration placeholders intentionally keep the panel locked until the project is configured.
