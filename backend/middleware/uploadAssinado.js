const multer = require('multer');
const { ALLOWED_MIMES } = require('./upload');

// Upload do contrato assinado (escaneado): mantém em memória — services/arquivamento.js
// grava o buffer direto no repositório, sem passar por storage/uploads.
const uploadAssinado = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIMES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error(`Tipo de arquivo não permitido: ${file.mimetype}`), false);
    }
  },
});

module.exports = uploadAssinado;
