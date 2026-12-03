const path = require("path");
const fs = require("fs");

/**
 * Always save uploads under backend/uploads (API server disk).
 * Override with UPLOADS_ROOT if needed.
 */
function resolveUploadsDir() {
  if (process.env.UPLOADS_ROOT) {
    const dir = path.resolve(process.env.UPLOADS_ROOT, "case-studies");
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  }

  const dir = path.resolve(__dirname, "../../uploads/case-studies");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const UPLOADS_DIR = resolveUploadsDir();
const UPLOADS_ROOT = path.dirname(UPLOADS_DIR); // .../uploads

function resolvePrivateReportsDir() {
  const dir = process.env.PRIVATE_REPORTS_DIR
    ? path.resolve(process.env.PRIVATE_REPORTS_DIR)
    : path.resolve(__dirname, "../../private-reports");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const PRIVATE_REPORTS_DIR = resolvePrivateReportsDir();

function safeReportPath(storedFilename) {
  if (!storedFilename) return "";
  const base = path.basename(String(storedFilename).trim());
  if (!base) return "";
  return path.join(PRIVATE_REPORTS_DIR, base);
}

function getPublicApiBase(req) {
  const fromEnv = (process.env.PUBLIC_API_URL || process.env.API_PUBLIC_URL || "")
    .trim()
    .replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  if (req) {
    const proto = (req.headers["x-forwarded-proto"] || req.protocol || "http")
      .toString()
      .split(",")[0]
      .trim();
    const host = (req.headers["x-forwarded-host"] || req.headers.host || "")
      .toString()
      .split(",")[0]
      .trim();
    if (host) return `${proto}://${host}`;
  }

  return "";
}

function publicUploadPath(filename) {
  return `/uploads/case-studies/${filename}`;
}

function isUploadPath(pathname) {
  return (
    pathname.startsWith("/uploads/") || pathname.startsWith("/api/uploads/")
  );
}

/**
 * Only API-hosted upload files become absolute API URLs.
 * Frontend public assets (/service-sales.jpg, /hero-hotel.jpg, etc.) stay relative
 * so the Hostinger Next site can serve them from /public.
 */
function absoluteMediaUrl(src, req) {
  if (!src) return "";
  if (src.startsWith("data:")) return src;

  let pathname = src;

  if (/^https?:\/\//i.test(src)) {
    try {
      const url = new URL(src);
      pathname = url.pathname || src;
      // Already a correct upload URL on some host — normalize path then rebuild
      if (!isUploadPath(pathname)) {
        // Wrongly absolutized stock image → return frontend-relative path
        return pathname;
      }
    } catch {
      return src;
    }
  }

  if (!pathname.startsWith("/")) pathname = `/${pathname}`;

  if (pathname.startsWith("/api/uploads/")) {
    pathname = pathname.replace(/^\/api/, "");
  }

  // Stock / public frontend assets — do NOT point at API host
  if (!isUploadPath(pathname)) {
    return pathname;
  }

  const base = getPublicApiBase(req);
  return base ? `${base}${pathname}` : pathname;
}

function withAbsoluteMedia(doc, req, { includeReportFile = false } = {}) {
  if (!doc) return doc;
  const item = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  item.coverImage = absoluteMediaUrl(item.coverImage, req);
  item.gallery = (item.gallery || []).map((src) => absoluteMediaUrl(src, req));
  item.videos = (item.videos || []).map((src) => absoluteMediaUrl(src, req));
  item.icons = (item.icons || []).map((src) => absoluteMediaUrl(src, req));
  item.hasReport = Boolean(item.reportFile);
  item.reportName = item.reportName || "";
  if (!includeReportFile) {
    delete item.reportFile;
  }
  return item;
}

function listUploadedFiles() {
  try {
    if (!fs.existsSync(UPLOADS_DIR)) return [];
    return fs.readdirSync(UPLOADS_DIR).filter((name) => !name.startsWith("."));
  } catch {
    return [];
  }
}

module.exports = {
  UPLOADS_DIR,
  UPLOADS_ROOT,
  PRIVATE_REPORTS_DIR,
  safeReportPath,
  FRONTEND_PUBLIC_DIR: process.env.FRONTEND_PUBLIC_DIR || "",
  getPublicApiBase,
  publicUploadPath,
  absoluteMediaUrl,
  withAbsoluteMedia,
  listUploadedFiles,
  isUploadPath,
};
