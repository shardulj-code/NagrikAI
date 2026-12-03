import { initFirebaseAdmin } from '../config/firebase.js';
import { env } from '../config/env.js';

/**
 * Verifies Firebase ID token and checks server-side administrator allowlist / Firestore role.
 * Never trusts client-supplied roles.
 */
export async function requireAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return res.status(401).json({ error: 'Administrator authentication required.' });
    }

    const { db, auth, ready } = initFirebaseAdmin();

    // Local dev preview fallback ONLY when Firebase Auth/Firestore is not configured and NODE_ENV !== production
    if (!ready) {
      if (env.allowLocalDevStore) {
        if (!token.startsWith('dev-admin:')) {
          return res.status(401).json({ error: 'Invalid or expired administrator credentials.' });
        }
        const email = token.slice('dev-admin:'.length).trim().toLowerCase() || 'admin@nagrikai.local';
        if (env.adminAllowlistEmails.length > 0 && !env.adminAllowlistEmails.includes(email)) {
          return res.status(403).json({ error: 'Email is not on the administrator allowlist.' });
        }
        req.admin = {
          uid: 'local-dev-admin',
          email,
          name: 'A. Shah',
          role: 'Workspace admin (Dev)',
        };
        return next();
      }
      return res.status(503).json({
        error: 'Firebase Admin authentication is not configured on the server.',
      });
    }

    const decoded = await auth.verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();

    let isAuthorized = false;
    let role = 'Workspace admin';

    if (email && env.adminAllowlistEmails.includes(email)) {
      isAuthorized = true;
    }

    if (!isAuthorized && db) {
      const byUid = await db.collection('administrators').doc(decoded.uid).get();
      if (byUid.exists && byUid.data()?.active !== false) {
        isAuthorized = true;
        role = byUid.data()?.role || role;
      } else if (email) {
        const byEmail = await db
          .collection('administrators')
          .where('email', '==', email)
          .where('active', '==', true)
          .limit(1)
          .get();
        if (!byEmail.empty) {
          isAuthorized = true;
          role = byEmail.docs[0].data()?.role || role;
        }
      }
    }

    if (!isAuthorized) {
      return res.status(403).json({
        error: 'Your Google account is not authorized as a NagrikAI administrator.',
      });
    }

    req.admin = {
      uid: decoded.uid,
      email: decoded.email || '',
      name: decoded.name || decoded.email || 'Admin',
      role,
    };
    return next();
  } catch (err) {
    return res.status(401).json({
      error: 'Invalid or expired administrator credentials.',
    });
  }
}
