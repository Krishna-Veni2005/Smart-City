const admin = require('firebase-admin');

try {
  const serviceAccountRaw = process.env.FIREBASE_ADMIN_SDK_JSON;
  
  if (serviceAccountRaw && serviceAccountRaw !== '{}') {
    const serviceAccount = JSON.parse(serviceAccountRaw);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin initialized with custom service account');
  } else {
    // Attempt default initialization (will work in GCP environments or if GOOGLE_APPLICATION_CREDENTIALS is set)
    admin.initializeApp();
    console.log('Firebase Admin initialized with default credentials/mock configuration');
  }
} catch (error) {
  console.error('Firebase admin initialization error', error);
}

module.exports = admin;
