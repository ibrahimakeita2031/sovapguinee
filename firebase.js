// Firebase is loaded lazily so the public site's navigation remains functional
// even before Firebase is configured or when the CDN is temporarily unavailable.
import { firebaseConfig } from './firebase-config.js';

export let auth = null;
export let db = null;
export let firebaseReady = false;
let initPromise = null;

export function initializeFirebase() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const configured = Boolean(
      firebaseConfig?.apiKey && !String(firebaseConfig.apiKey).startsWith('VOTRE_') &&
      firebaseConfig?.projectId && !String(firebaseConfig.projectId).startsWith('VOTRE_') &&
      firebaseConfig?.appId && !String(firebaseConfig.appId).startsWith('VOTRE_') &&
      firebaseConfig?.authDomain && !String(firebaseConfig.authDomain).includes('VOTRE_PROJECT_ID')
    );
    if (!configured) return { ready: false, reason: 'missing-config' };
    try {
      const [appSdk, authSdk, firestoreSdk] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/11.2.0/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.2.0/firebase-auth.js'),
        import('https://www.gstatic.com/firebasejs/11.2.0/firebase-firestore.js')
      ]);
      const app = appSdk.getApps().length ? appSdk.getApp() : appSdk.initializeApp(firebaseConfig);
      auth = authSdk.getAuth(app);
      db = firestoreSdk.getFirestore(app);
      firebaseReady = true;
      return { ready: true, auth, db, authSdk, firestoreSdk };
    } catch (error) {
      console.error('Firebase initialization failed:', error);
      return { ready: false, reason: 'network-or-sdk-error', error };
    }
  })();
  return initPromise;
}
