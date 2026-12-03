const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { UPLOADS_DIR, PRIVATE_REPORTS_DIR } = require("../config/paths");

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(PRIVATE_REPORTS_DIR)) {
  fs.mkdirSync(PRIVATE_REPORTS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename(_req, file, cb) {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safe}`;
    cb(null, unique);
  },
});

function fileFilter(_req, file, cb) {
  const allowed = /jpeg|jpg|png|gif|webp|svg|mp4|webm|mov|avi|pdf/i;
  const ext = path.extname(file.originalname).replace(".", "");
  if (allowed.test(ext) || allowed.test(file.mimetype)) {
    return cb(null, true);
  }
  cb(new Error("Only images, videos, icons, or PDF files are allowed."));
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 40 * 1024 * 1024 },
});

const reportStorage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, PRIVATE_REPORTS_DIR);
  },
  filename(_req, file, cb) {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safe}`;
    cb(null, unique);
  },
});

function reportFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === ".pdf" || file.mimetype === "application/pdf") {
    return cb(null, true);
  }
  cb(new Error("Only PDF files are allowed for case study reports."));
}

const uploadReport = multer({
  storage: reportStorage,
  fileFilter: reportFileFilter,
  limits: { fileSize: 40 * 1024 * 1024 },
});

upload.uploadReport = uploadReport;

module.exports = upload;
