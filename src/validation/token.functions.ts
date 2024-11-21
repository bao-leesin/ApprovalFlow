const jwt = require('jsonwebtoken');

/**
 * Hàm tạo JWT token
 * @param {Object} payload - Dữ liệu sẽ được mã hóa vào token
 * @param {String} expiresIn - Thời gian hết hạn của token (ví dụ: '1h', '2d', '10m')
 * @returns {String} token
 */
function generateToken(payload, expiresIn = '1h') {
  return jwt.sign(payload, { expiresIn });
}

/**
 * Hàm kiểm tra và xác thực JWT token từ authHeader
 * inject config để lấy token từ .env
 * @param {String} authHeader - Chuỗi chứa token kèm theo tiền tố "Bearer"
 * @param {String} secretKey - Chuỗi chứa secret key để giải mã token
 * @returns {Object} - Trả về payload nếu token hợp lệ, hoặc lỗi nếu không hợp lệ
 */
function verifyToken(authHeader, secretKey: string) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false, error: 'Authorization header không hợp lệ' };
  }
  const token = authHeader.split(' ')[1]; // Lấy phần token sau "Bearer "
  try {
    const decoded = jwt.verify(token, secretKey);
    return { valid: true, decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
}

// Export các hàm để sử dụng ở các nơi khác
module.exports = {
  generateToken,
  verifyToken,
};
