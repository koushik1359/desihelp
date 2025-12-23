const Client = require("ssh2-sftp-client");
const path = require("path");

const uploadToWebHosting = async (file, folder = "general") => {
  const sftp = new Client();
  const timestamp = Date.now();

  const cleanFolder = folder.replace(/["']/g, "").trim() || "general";
  const ext = path.extname(file.originalname);
  const fileName = `${cleanFolder}-${timestamp}${ext}`;

  const remoteDir = `/DesiConnect/${cleanFolder}`;
  const remotePath = `${remoteDir}/${fileName}`;

  await sftp.connect({
    host: process.env.FTP_HOST,
    port: 22,
    username: process.env.FTP_USER,
    password: process.env.FTP_PASS,
  });

  // Ensure remote folder exists
  try {
    await sftp.mkdir(remoteDir, true);
  } catch (e) {
    // folder may already exist
  }
  

  // Upload file buffer 
  await sftp.put(file.buffer, remotePath);

  await sftp.end();

  return `https://files.beedatatech.com/DesiConnect/${cleanFolder}/${fileName}`;
};

module.exports = uploadToWebHosting;
