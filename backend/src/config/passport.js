// config/passport.js
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { sequelize } = require('../models/mysql'); // Import từ file model của bạn
const bcrypt = require('bcryptjs'); // Hoặc 'bcrypt' tuỳ dự án bạn đang dùng
const crypto = require('crypto');

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback", // Lưu ý: route này tí nữa mình khai báo
    passReqToCallback: true
  },
  async function(req, accessToken, refreshToken, profile, done) {
    try {
      const email = profile.emails[0].value;
      const firstName = profile.name.givenName;
      const lastName = profile.name.familyName;
      // Username tạm lấy từ email prefix
      const username = email.split('@')[0]; 

      // 1. Kiểm tra User tồn tại trong DB chưa (Dùng Raw Query cho chắc ăn)
      const [users] = await sequelize.query(
        "SELECT * FROM users WHERE email = ?", 
        { replacements: [email] }
      );

      if (users.length > 0) {
        // --- CASE 1: ĐÃ CÓ TÀI KHOẢN ---
        return done(null, users[0]);
      } else {
        // --- CASE 2: USER MỚI (Tạo mật khẩu ngẫu nhiên) ---
        
        // Tạo pass ngẫu nhiên 16 ký tự
        const randomPass = crypto.randomBytes(16).toString('hex');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(randomPass, salt);

        // Insert User vào bảng `users`
        // Lưu ý: status 'active' khớp với enum của bạn
        const [result] = await sequelize.query(
          `INSERT INTO users (username, first_name, last_name, email, password_hash, status, creation_at) 
           VALUES (?, ?, ?, ?, ?, 'active', NOW())`,
          { replacements: [username, firstName, lastName, email, passwordHash] }
        );

        const newUserId = result; // Với MySQL, result chính là insertId

        // Insert Quyền (Role) -> Gán quyền Customer (role_id = 2)
        await sequelize.query(
          "INSERT INTO user_role (user_id, role_id) VALUES (?, 2)",
          { replacements: [newUserId] }
        );

        // Trả về user object để passport xử lý tiếp
        const newUser = {
          user_id: newUserId,
          email: email,
          username: username,
          role_id: 2
        };
        return done(null, newUser);
      }
    } catch (err) {
      console.error("Lỗi Passport Google:", err);
      return done(err, null);
    }
  }
));

// Bắt buộc phải có để Passport hoạt động với Session (dù mình dùng JWT sau đó)
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

module.exports = passport;