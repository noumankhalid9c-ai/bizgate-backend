require("dotenv").config();

const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/auth");
const caseStudyRoutes = require("./src/routes/caseStudies");
const {
  UPLOADS_DIR,
  UPLOADS_ROOT,
  listUploadedFiles,
} = require("./src/config/paths");

const app = express();
app.set("etag", false);
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(morgan("dev"));
app.use(express.json({ limit: "12mb" }));
app.use(express.urlencoded({ extended: true, limit: "12mb" }));

// Serve uploaded media from disk (do NOT add a JSON 404 route in front of this)
app.use(
  "/uploads",
  express.static(UPLOADS_ROOT, {
    fallthrough: true,
    index: false,
  })
);
app.use(
  "/api/uploads",
  express.static(UPLOADS_ROOT, {
    fallthrough: true,
    index: false,
  })
);

app.get("/", (req, res) => {
  res.json({
    name: "BizGate API",
    status: "ok",
    cors: "all origins allowed",
    uploads: "/uploads/case-studies",
  });
});

app.get("/api/health", (req, res) => {
  const files = listUploadedFiles();
  res.json({
    ok: true,
    uploadsRoot: UPLOADS_ROOT,
    uploadsDir: UPLOADS_DIR,
    uploadsDirExists: fs.existsSync(UPLOADS_DIR),
    uploadedFileCount: files.length,
    uploadedFilesSample: files.slice(0, 10),
    cors: "all origins allowed",
    mediaBase: "/uploads",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/categories", require("./src/routes/categories"));
app.use("/api/case-studies", caseStudyRoutes);
app.use("/api/insights", require("./src/routes/insights"));
app.use("/api/blogs", require("./src/routes/insights"));
app.use("/api/blog", require("./src/routes/insights"));
app.use("/api/services", require("./src/routes/services"));
app.use("/api/inquiries", require("./src/routes/inquiries"));

app.use((err, _req, res, next) => {
  if (err) {
    console.error(err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
  return next();
});

app.use((req, res) => {
  res.status(404).json({ message: "API route not found." });
});

async function start() {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  await connectDB();
  app.listen(PORT, () => {
    console.log(`BizGate API: http://localhost:${PORT}`);
    console.log(`Uploads dir: ${UPLOADS_DIR}`);
    console.log(`Files currently saved: ${listUploadedFiles().length}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
