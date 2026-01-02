// routes/googleAuth.js
const express = require('express');
const router = express.Router();
const passport = require('passport');
const jwt = require('jsonwebtoken');

// 1. Route kích hoạt: Người dùng bấm vào đây để sang Google
router.get('/google', passport.authenticate('google', { 
    scope: ['profile', 'email'] 
}));

// 2. Route Callback: Google trả dữ liệu về Backend (Port 3000)
router.get('/google/callback', 
    passport.authenticate('google', { 
        failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:5000'}/login?error=auth_failed` 
    }),
    (req, res) => {
        // req.user chứa thông tin từ Passport trả về sau khi query/insert MySQL
        const user = req.user;

        
        // Sử dụng cấu trúc giống hệt logic đăng nhập thông thường của bạn
        const token = jwt.sign(
            { 
                id: user.user_id, 
                role: user.role_id || 2, 
                email: user.email 
            },
            process.env.JWT_SECRET || 'your_jwt_secret_key', 
            { expiresIn: '7d' }
        );

    
       
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5000';
        
        // Trả token và userId về qua URL để trang OauthSuccess.jsx xử lý
        res.redirect(`${frontendUrl}/oauth-success?token=${token}&userId=${user.user_id}`);
    }
);

module.exports = router;