const multerUpload = require("../config/multer"); // memory storage
const uploadToWebHosting = require("../utils/sftpUpload");

const upload = (req, res, next) => {
  multerUpload.any()(req, res, async (err) => {
    if (err) {
      return res.status(500).json({
        message: "File upload failed",
        error: err.message,
      });
    }

    try {
      if (!req.files || req.files.length === 0) {
        return next();
      }

      const folder = (req.body.folder || "general").replace(/["']/g, "").trim();
      req.uploadedFiles = [];

      // Check if SFTP is configured
      const useSFTP = process.env.FTP_HOST && process.env.FTP_USER;

      const fs = require('fs');
      const path = require('path');

      for (const file of req.files) {
        let fileUrl;

        if (useSFTP) {
          fileUrl = await uploadToWebHosting(file, folder);
        } else {
          // Local Storage Fallback
          const timestamp = Date.now();
          const ext = path.extname(file.originalname);
          const filename = `${folder}-${timestamp}${ext}`;

          const uploadDir = path.join(__dirname, "../uploads", folder);
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }

          const filePath = path.join(uploadDir, filename);
          fs.writeFileSync(filePath, file.buffer);

          // Return relative URL
          fileUrl = `/uploads/${folder}/${filename}`;
        }

        req.uploadedFiles.push({
          field: file.fieldname,
          url: fileUrl,
          originalName: file.originalname,
        });
      }

      next();
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "Upload failed", error: error.message });
    }
  });
};

module.exports = upload;
