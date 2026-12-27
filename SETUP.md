# Room4Rent V3 — Firebase accounts and shared listings

This version adds Firebase Authentication and Cloud Firestore integration to the Room4Rent website. It is a development foundation, not a public-launch-ready service.

## A. Create your Firebase project

1. Open the official Firebase console: https://console.firebase.google.com/
2. Sign in with a Google account you control.
3. Create a project named `Room4Rent`.
4. Add a **Web app** to the project and register it.
5. Copy the Firebase web configuration object shown by Firebase.
6. Open `src/main.js` and replace the six `PASTE_...` values in `firebaseConfig` with the values from your Firebase console.

Firebase's official web setup guide: https://firebase.google.com/docs/web/setup

## B. Turn on email/password accounts

1. In Firebase Console, open Authentication.
2. Choose Get started (if shown).
3. Open Sign-in method / Sign-in providers.
4. Enable **Email/Password** and save.

Official guide: https://firebase.google.com/docs/auth/web/password-auth

## C. Create the database

1. Open Firestore Database in Firebase Console.
2. Choose Create database.
3. Choose a production-appropriate location close to your expected users; check the available locations and data residency implications before choosing because the database location cannot simply be changed later.
4. Create the database.
5. Open the Rules tab and replace the rules with the contents of `firestore.rules`.
6. Publish the rules.

Do not leave a database in open test mode. These rules let the public read only approved listings, let signed-in owners submit pending listings, and reserve approval for a trusted admin claim.

Official Firestore guide: https://firebase.google.com/docs/firestore/quickstart

## D. Run the website locally

This project uses Vite.

1. Install Node.js LTS from https://nodejs.org/
2. Open a terminal in the extracted project folder.
3. Run:
   `npm install`
4. Run:
   `npm run dev`
5. Open the local address Vite prints, usually `http://localhost:5173`.

## E. Important security and product notes

- Never send anyone your password or private account credentials.
- Firebase web config is designed to be included in client apps; database security comes from Firebase Security Rules, not hiding that config.
- The `admin` custom claim is intentionally not assignable by the browser. A trusted server using the Firebase Admin SDK must grant it to your real administrator account. Until that server-side step is implemented, no account can approve listings from this version.
- This starter does not yet include real administrator tools, payment collection, cloud photo/video uploads, phone OTP, identity/ownership verification, messaging, maps, server-side expiry jobs, audit logs, privacy/terms pages or app-store builds.
- Do not collect real payments or advertise the demo as a live rental platform.
- Sample data from previous prototype versions is not automatically migrated into this cloud database.
- The proposed GH₵5/10/18/25 ad packages are placeholders and must be tested with local landlords and agents.

## Next step

Create the Firebase project and complete sections A–C. Then provide only the Firebase **web config object** (not your Google password, email password, service-account private key, or other secret). I can help connect and test it. If you prefer not to paste the config here, you can paste it into `src/main.js` yourself and tell me when setup is complete.
