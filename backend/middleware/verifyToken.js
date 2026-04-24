const admin = require('../config/firebaseAdmin');

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }
  
  try {
    // Bypass for development if mock token is used
    if (token.startsWith('mock_')) {
      req.user = { uid: 'mock_uid_123', email: 'mock@example.com' };
      return next();
    }

    // Bypass verification if Admin SDK is not provided yet (mock environment)
    if (!process.env.FIREBASE_ADMIN_SDK_JSON || process.env.FIREBASE_ADMIN_SDK_JSON === '{}') {
      req.user = { uid: 'dev_user_123', email: 'dev@example.com' };
      return next();
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Token verification failed:', error);
    return res.status(403).json({ error: 'Unauthorized: Invalid token' });
  }
};

module.exports = verifyToken;
