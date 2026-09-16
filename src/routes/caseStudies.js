const express = require("express");
const CaseStudy = require("../models/CaseStudy");
const { requireAuth } = require("../middleware/auth");
const upload = require("../middleware/upload");
const {
  publicUploadPath,
  absoluteMediaUrl,
  withAbsoluteMedia,
} = require("../config/paths");

const router = express.Router();

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parseList(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.filter(Boolean);
  } catch {
    // ignore
  }
  return String(value)
    .split("\n")
    .map((v) => v.trim())
    .filter(Boolean);
}

function parseSections(value) {
  let list = value;
  if (typeof value === "string") {
    try {
      list = JSON.parse(value);
    } catch {
      list = [];
    }
  }
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => ({
      title: String(item?.title || "").trim(),
      body: String(item?.body || "").trim(),
    }))
    .filter((item) => item.title && item.body);
}

function buildSections(body) {
  const sections = parseSections(body.sections);
  if (sections.length) return sections;

  const fallback = [
    { title: "The challenge", body: String(body.challenge || "").trim() },
    { title: "What BizGate did", body: String(body.whatWeDid || "").trim() },
    { title: "Outcome / results", body: String(body.outcome || "").trim() },
  ].filter((item) => item.body);

  return fallback;
}

function summarizeFromSections(sections, sections_ar, body = {}) {
  return {
    challenge: body.challenge || sections[0]?.body || "",
    whatWeDid: body.whatWeDid || sections[1]?.body || "",
    outcome: body.outcome || sections[sections.length - 1]?.body || sections[2]?.body || "",
    challenge_ar: body.challenge_ar || sections_ar?.[0]?.body || "",
    whatWeDid_ar: body.whatWeDid_ar || sections_ar?.[1]?.body || "",
    outcome_ar: body.outcome_ar || sections_ar?.[sections_ar.length - 1]?.body || sections_ar?.[2]?.body || "",
  };
}

function normalizeMediaInput(value) {
  if (!value) return "";
  const raw = String(value).trim();
  if (/^https?:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      if (url.pathname.startsWith("/api/uploads/")) {
        return url.pathname.replace(/^\/api/, "");
      }
      if (url.pathname.startsWith("/uploads/")) return url.pathname;
    } catch {
      // keep raw
    }
  }
  if (raw.startsWith("/api/uploads/")) return raw.replace(/^\/api/, "");
  return raw;
}

function buildPayload(body, { includeSlug = false } = {}) {
  const category = String(body.category || "General").trim() || "General";
  const categorySlug = slugify(body.categorySlug || category) || "general";
  const sections = buildSections(body);
  const sections_ar = parseSections(body.sections_ar);
  const summary = summarizeFromSections(sections, sections_ar, body);

  const payload = {
    title: body.title,
    title_ar: body.title_ar || "",
    category,
    categorySlug,
    clientName: body.clientName || "",
    isAnonymous: body.isAnonymous === true || body.isAnonymous === "true",
    challenge: summary.challenge,
    whatWeDid: summary.whatWeDid,
    outcome: summary.outcome,
    challenge_ar: summary.challenge_ar,
    whatWeDid_ar: summary.whatWeDid_ar,
    outcome_ar: summary.outcome_ar,
    sections,
    sections_ar,
    coverImage: normalizeMediaInput(body.coverImage || ""),
    gallery: parseList(body.gallery).map(normalizeMediaInput),
    videos: parseList(body.videos).map(normalizeMediaInput),
    icons: parseList(body.icons).map(normalizeMediaInput),
    order: Number(body.order || 0),
    isActive: body.isActive !== false && body.isActive !== "false",
  };

  if (includeSlug && body.slug) {
    payload.slug = slugify(body.slug);
  }

  return payload;
}

router.get("/", async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.category) {
      filter.categorySlug = slugify(req.query.category);
    }
    const caseStudies = await CaseStudy.find(filter).sort({
      order: 1,
      createdAt: -1,
    });
    res.json({
      caseStudies: caseStudies.map((item) => withAbsoluteMedia(item, req)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load case studies." });
  }
});

router.get("/manage/all", requireAuth, async (req, res) => {
  try {
    const caseStudies = await CaseStudy.find().sort({ order: 1, createdAt: -1 });
    res.json({
      caseStudies: caseStudies.map((item) => withAbsoluteMedia(item, req)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load case studies." });
  }
});

router.post("/upload", requireAuth, upload.array("files", 12), (req, res) => {
  try {
    const fs = require("fs");
    const { UPLOADS_DIR } = require("../config/paths");

    const files = (req.files || []).map((file) => {
      const savedPath = require("path").join(UPLOADS_DIR, file.filename);
      const exists = fs.existsSync(savedPath);
      console.log("Upload saved:", savedPath, "exists:", exists, "size:", file.size);

      const relative = publicUploadPath(file.filename);
      return {
        url: absoluteMediaUrl(relative, req),
        path: relative,
        name: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        saved: exists,
      };
    });

    if (!files.length) {
      return res.status(400).json({ message: "No files uploaded." });
    }

    res.status(201).json({ files });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Upload failed." });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const title = req.body.title;
    let slug = req.body.slug ? slugify(req.body.slug) : slugify(title);
    const exists = await CaseStudy.findOne({ slug });
    if (exists) slug = `${slug}-${Date.now()}`;

    const payload = buildPayload(req.body);
    if (!payload.sections.length) {
      return res.status(400).json({
        message: "Add at least one description section.",
      });
    }

    const caseStudy = await CaseStudy.create({
      ...payload,
      slug,
    });

    res.status(201).json({ caseStudy: withAbsoluteMedia(caseStudy, req) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || "Could not create case study." });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const payload = buildPayload(req.body, { includeSlug: true });
    if (!payload.sections.length) {
      return res.status(400).json({
        message: "Add at least one description section.",
      });
    }

    const caseStudy = await CaseStudy.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (!caseStudy) return res.status(404).json({ message: "Case study not found." });
    res.json({ caseStudy: withAbsoluteMedia(caseStudy, req) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || "Could not update case study." });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  const caseStudy = await CaseStudy.findByIdAndDelete(req.params.id);
  if (!caseStudy) return res.status(404).json({ message: "Case study not found." });
  res.json({ message: "Case study deleted." });
});

router.get("/:category/:slug", async (req, res) => {
  try {
    const caseStudy = await CaseStudy.findOne({
      categorySlug: slugify(req.params.category),
      slug: slugify(req.params.slug),
      isActive: true,
    });
    if (!caseStudy) return res.status(404).json({ message: "Case study not found." });
    res.json({ caseStudy: withAbsoluteMedia(caseStudy, req) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load case study." });
  }
});

router.get("/:slug", async (req, res) => {
  try {
    const caseStudy = await CaseStudy.findOne({
      slug: slugify(req.params.slug),
      isActive: true,
    });
    if (!caseStudy) return res.status(404).json({ message: "Case study not found." });
    res.json({ caseStudy: withAbsoluteMedia(caseStudy, req) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load case study." });
  }
});

module.exports = router;
