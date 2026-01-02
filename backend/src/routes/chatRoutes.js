const express = require('express');
const router = express.Router();
const axios = require('axios');
const { sequelize } = require('../models/mysql'); 
const { QueryTypes } = require('sequelize'); 

const PYTHON_API_URL = 'http://127.0.0.1:4000/predict';

router.post('/', async (req, res) => {
  const { message } = req.body;
  
  if (!message) return res.status(400).json({ reply: "Vui lòng nhập tin nhắn." });

  console.log(`[NodeJS] Khách gửi: "${message}"`);

  try {
    // --------------------------------------------------------
    // BƯỚC 1: Gửi tin nhắn sang Python
    // --------------------------------------------------------
    const aiResponse = await axios.post(PYTHON_API_URL, { message });
    

    const aiData = aiResponse.data; 
    const intent = aiData.intent;
    
    console.log(`[NodeJS] Intent: ${intent}`);
    
    let finalReply = aiData.response;

    // --------------------------------------------------------
    // BƯỚC 2: Xử lý Database
    // --------------------------------------------------------

    //  CASE 1: HỎI GIÁ (ask_price)
    if (intent === 'ask_price') {
      try {
        const query = `
          SELECT p.name, MIN(i.price) as price
          FROM product p
          JOIN product_inventory i ON p.product_id = i.product_id
          GROUP BY p.product_id, p.name
          ORDER BY p.creation_at DESC
          LIMIT 3;
        `;
        const products = await sequelize.query(query, { type: QueryTypes.SELECT });

        if (products.length > 0) {
          const list = products.map(p => `- ${p.name}: từ ${parseInt(p.price).toLocaleString('vi-VN')}đ`).join('\n');
          finalReply += `\n\n✨ Một số mẫu mới về giá tốt:\n${list}`;
        }
      } catch (e) { console.error("Lỗi ask_price:", e.message); }
    }

    //  CASE 2: HỎI ĐẮT NHẤT (ask_max_price)
    else if (intent === 'ask_max_price') {
      try {
        const query = `
          SELECT p.name, i.price
          FROM product p
          JOIN product_inventory i ON p.product_id = i.product_id
          ORDER BY i.price DESC LIMIT 1;
        `;
        const products = await sequelize.query(query, { type: QueryTypes.SELECT });
        if (products.length > 0) {
          const p = products[0];
          finalReply += `\n👑 "Trùm cuối" đắt nhất shop là:\n👉 ${p.name}\n💰 Giá: ${parseInt(p.price).toLocaleString('vi-VN')}đ`;
        }
      } catch (e) { console.error("Lỗi max_price:", e.message); }
    }

    // CASE 3: HỎI RẺ NHẤT (ask_min_price)
    else if (intent === 'ask_min_price') {
      try {
        const query = `
          SELECT p.name, MIN(i.price) as price
          FROM product p
          JOIN product_inventory i ON p.product_id = i.product_id
          GROUP BY p.product_id, p.name
          ORDER BY price ASC LIMIT 3;
        `;
        const products = await sequelize.query(query, { type: QueryTypes.SELECT });
        if (products.length > 0) {
          const list = products.map(p => `- ${p.name}: ${parseInt(p.price).toLocaleString('vi-VN')}đ`).join('\n');
          finalReply += `\n🌱 Các mẫu hạt dẻ nhất:\n${list}`;
        }
      } catch (e) { console.error("Lỗi min_price:", e.message); }
    }

    //  CASE 4: HỎI DANH MỤC (list_products)
    else if (intent === 'list_products') {
      try {
        const query = `SELECT display_text FROM category LIMIT 6`;
        const cats = await sequelize.query(query, { type: QueryTypes.SELECT });
        if (cats.length > 0) {
          const list = cats.map(c => `• ${c.display_text}`).join('\n');
          finalReply += `\n${list}\n\nBạn muốn xem đồ Nam hay Nữ ạ?`;
        }
      } catch (e) { console.error("Lỗi list_products:", e.message); }
    }

    //  CASE 5: TRA CỨU ĐƠN HÀNG (track_order)
    else if (intent === 'track_order') {
      const orderIdMatch = message.match(/\d+/); 
      if (orderIdMatch) {
        const orderId = orderIdMatch[0];
        try {
          const query = `SELECT status, total FROM \`order\` WHERE order_id = :id`;
          const orders = await sequelize.query(query, { 
            replacements: { id: orderId },
            type: QueryTypes.SELECT 
          });

          if (orders.length > 0) {
            const o = orders[0];
            const statusMap = {
              'pending': 'Đang chờ xử lý',
              'processing': 'Đang đóng gói',
              'shipped': 'Đang giao hàng',
              'delivered': 'Đã giao thành công',
              'cancelled': 'Đã hủy'
            };
            const statusVN = statusMap[o.status] || o.status;
            finalReply = `Đơn hàng #${orderId} trị giá ${parseInt(o.total).toLocaleString()}đ hiện đang: **${statusVN}** ạ.`;
          } else {
            finalReply = `Hic, shop tìm không thấy đơn hàng số #${orderId}. Bạn kiểm tra lại giúp shop nha!`;
          }
        } catch (e) { console.error("Lỗi track_order:", e.message); }
      } else {
        finalReply = "Dạ bạn vui lòng nhắn **số mã đơn hàng** để shop kiểm tra nhé (Ví dụ: Đơn 123).";
      }
    }

   
    else if (intent === 'check_stock') {
      try {
        const query = `
          SELECT p.name, SUM(i.quantity) as total_qty
          FROM product p
          JOIN product_inventory i ON p.product_id = i.product_id
          GROUP BY p.product_id, p.name
          HAVING total_qty < 10 AND total_qty > 0
          LIMIT 3;
        `;
        const products = await sequelize.query(query, { type: QueryTypes.SELECT });
        if (products.length > 0) {
          const list = products.map(p => `- ${p.name} (Chỉ còn ${p.total_qty} cái)`).join('\n');
          finalReply = `Dạ kho bên em đang sẵn hàng ạ. Tuy nhiên có mấy mẫu HOT này sắp cháy hàng, bạn nhanh tay nhé:\n${list}`;
        } else {
          finalReply += "\n(Hiện tại kho vẫn còn đủ các mẫu ạ, bạn cứ yên tâm đặt hàng nhé!)";
        }
      } catch (e) { console.error("Lỗi check_stock:", e.message); }
    }

    
    else if (intent === 'shipping') {
       finalReply += " (Đặc biệt: Freeship toàn quốc cho đơn từ 500k!)";
    }

    // --------------------------------------------------------
    // BƯỚC 3: Trả về kết quả
    // --------------------------------------------------------
    return res.json({
      reply: finalReply,
      intent: intent,
      probability: aiData.probability 
    });

  } catch (error) {
    console.error("[NodeJS] Lỗi Server:", error.message);
    return res.json({ reply: "Xin lỗi, hệ thống đang bảo trì một chút ạ." });
  }
});

module.exports = router;