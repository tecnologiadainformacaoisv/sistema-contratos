const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = path.join(__dirname, '..', 'storage', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    cb(null, `${path.basename(file.originalname, ext)}-${timestamp}${ext}`);
  },
});

// defParamCharset: busboy decodifica campos de texto multipart como latin1 por padrão,
// o que corrompe acentos (ã, ç, í) — forçamos utf8 para dados em português.
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  defParamCharset: 'utf8',
});

module.exports = upload;
