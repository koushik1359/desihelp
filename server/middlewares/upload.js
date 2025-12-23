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

      const folder = req.body.folder || "general";
      req.uploadedFiles = [];

      for (const file of req.files) {
        const fileUrl = await uploadToWebHosting(file, folder);
        req.uploadedFiles.push({
          field: file.fieldname,
          url: fileUrl,
          originalName: file.originalname,
        });
      }

      next();
    } catch (error) {
      console.error("SFTP upload error:", error);
      res.status(500).json({ message: "Upload failed" });
    }
  });
};

module.exports = upload;
