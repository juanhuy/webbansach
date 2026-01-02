// src/scheduler.js
const cron = require('node-cron');
const { exec } = require('child_process');
const path = require('path');
const axios = require('axios');

// Đường dẫn tới folder scripts
const SCRIPT_PATH = path.resolve(__dirname, '..', 'scripts');

// Hàm chạy script bằng child_process để không block main thread
function runScript(scriptName) {
  return new Promise((resolve, reject) => {
    console.log(`[Scheduler]  Starting ${scriptName}...`);
    
    // Chạy lệnh: node scripts/ten_file.js
    exec(`node ${path.join(SCRIPT_PATH, scriptName)}`, (error, stdout, stderr) => {
      if (error) {
        console.error(`[Scheduler]  Error running ${scriptName}:`, error.message);
        return reject(error);
      }
      if (stderr) {
        console.warn(`[Scheduler]  Stderr in ${scriptName}:`, stderr);
      }
      console.log(`[Scheduler]  Finished ${scriptName}`);
      console.log(stdout); // Log kết quả của script
      resolve();
    });
  });
}

// --- LỊCH TRÌNH ---

// 1. Cập nhật User Profile: Chạy mỗi 15 phút
// Biểu thức cron: */15 * * * * (Mỗi phút thứ 15, 30, 45, 00)
cron.schedule('*/15 * * * *', async () => {
  try {
    console.log('[Cron] Triggering User Profile Update...');
    await runScript('build_user_profiles.js');
    
    
    // Nên không cần gọi reload ở đây trừ khi bạn cache user vector.
  } catch (e) {
    console.error('[Cron] User update failed');
  }
});

// 2. Cập nhật Product Embedding: Chạy lúc 3:00 sáng hàng ngày
// Biểu thức cron: 0 3 * * *
cron.schedule('0 3 * * *', async () => {
  try {
    console.log('[Cron] Triggering Product Embedding Build (Heavy Task)...');
    await runScript('build_product_embeddings.js'); 

    //  Sau khi tính xong Product Vector, phải bảo Server nạp lại Index vào RAM
    console.log('[Cron] Requesting Server to Reload Index...');
    try {
      
      await axios.post('http://localhost:3000/api/recommend/reload'); 
      console.log('[Cron] Hot Reload Success!');
    } catch (err) {
      console.error('[Cron] Hot Reload Failed:', err.message);
    }

  } catch (e) {
    console.error('[Cron] Product update failed');
  }
});

console.log('[Scheduler] System initialized. Waiting for jobs...');