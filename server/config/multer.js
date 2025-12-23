const multer = require("multer");

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB (adjust)
});
 
module.exports = multerUpload;
