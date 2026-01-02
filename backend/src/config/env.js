require('dotenv').config();

module.exports = {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret_key',
    cookieSecret: process.env.COOKIE_SECRET || 'your_cookie_secret_key',
    logLevel: process.env.LOG_LEVEL || 'info',
    
    // --- CHỈ THÊM MỚI TỪ ĐÂY ---
    sessionSecret: process.env.SESSION_SECRET || 'a_default_session_secret',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5000',
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackUrl: '/api/auth/google/callback'
    }
    // ---------------------------
};