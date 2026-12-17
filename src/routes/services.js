const express = require("express");
const Service = require("../models/Service");
const ServiceCategory = require("../models/ServiceCategory");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizePoints(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

// Public: get all active services
router.get("/", async (_req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    res.json({ services });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load services." });
  }
});

// Public: get all active service categories
router.get("/categories", async (_req, res) => {
  try {
    const categories = await ServiceCategory.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    res.json({ categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load service categories." });
  }
});

// Admin: get all service categories
router.get("/categories/manage/all", requireAuth, async (_req, res) => {
  try {
    const categories = await ServiceCategory.find().sort({ order: 1, createdAt: -1 });
    res.json({ categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load service categories." });
  }
});

// Admin: create service category
router.post("/categories", requireAuth, async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).json({ message: "Category name is required." });

    let slug = req.body.slug ? slugify(req.body.slug) : slugify(name);
    const exists = await ServiceCategory.findOne({ slug });
    if (exists) slug = `${slug}-${Date.now()}`;

    const category = await ServiceCategory.create({
      name,
      name_ar: req.body.name_ar || "",
      slug,
      order: Number(req.body.order || 0),
      isActive: req.body.isActive !== false && req.body.isActive !== "false",
    });

    res.status(201).json({ category });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || "Could not create service category." });
  }
});

// Admin: update service category
router.put("/categories/:id", requireAuth, async (req, res) => {
  try {
    const existing = await ServiceCategory.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Service category not found." });

    const name = req.body.name !== undefined ? String(req.body.name).trim() : existing.name;
    let slug = existing.slug;
    if (req.body.slug !== undefined && String(req.body.slug).trim()) {
      slug = slugify(req.body.slug);
    } else if (req.body.name !== undefined) {
      slug = slugify(name);
    }

    const updated = await ServiceCategory.findByIdAndUpdate(
      req.params.id,
      {
        name,
        name_ar: req.body.name_ar !== undefined ? req.body.name_ar : existing.name_ar,
        slug,
        order: req.body.order !== undefined ? Number(req.body.order || 0) : existing.order,
        isActive:
          req.body.isActive !== undefined
            ? req.body.isActive !== false && req.body.isActive !== "false"
            : existing.isActive,
      },
      { new: true }
    );

    res.json({ category: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || "Could not update service category." });
  }
});

// Admin: delete service category
router.delete("/categories/:id", requireAuth, async (req, res) => {
  try {
    const deleted = await ServiceCategory.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Service category not found." });
    res.json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not delete service category." });
  }
});

// Admin: get all services
router.get("/manage/all", requireAuth, async (_req, res) => {
  try {
    const services = await Service.find().sort({ order: 1, createdAt: -1 });
    res.json({ services });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load services." });
  }
});

// Public: get single active service by slug
router.get("/:slug", async (req, res) => {
  try {
    const service = await Service.findOne({ slug: slugify(req.params.slug), isActive: true });
    if (!service) return res.status(404).json({ message: "Service not found." });
    res.json({ service });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load service." });
  }
});

// Admin: create service
router.post("/", requireAuth, async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: "Service title is required." });
    }

    let slug = req.body.slug ? slugify(req.body.slug) : slugify(title);
    const exists = await Service.findOne({ slug });
    if (exists) slug = `${slug}-${Date.now()}`;

    const service = await Service.create({
      title,
      title_ar: req.body.title_ar || "",
      eyebrow: req.body.eyebrow || "",
      eyebrow_ar: req.body.eyebrow_ar || "",
      slug,
      category: req.body.category || "",
      category_ar: req.body.category_ar || "",
      coverImage: req.body.coverImage || "",
      summary: req.body.summary || "",
      summary_ar: req.body.summary_ar || "",
      content: req.body.content || "",
      content_ar: req.body.content_ar || "",
      points: normalizePoints(req.body.points),
      points_ar: normalizePoints(req.body.points_ar),
      cta: req.body.cta || "",
      cta_ar: req.body.cta_ar || "",
      metaTitle: req.body.metaTitle || "",
      metaTitle_ar: req.body.metaTitle_ar || "",
      metaDescription: req.body.metaDescription || "",
      metaDescription_ar: req.body.metaDescription_ar || "",
      metaKeywords: req.body.metaKeywords || "",
      metaKeywords_ar: req.body.metaKeywords_ar || "",
      order: Number(req.body.order || 0),
      isActive: req.body.isActive !== false && req.body.isActive !== "false",
    });

    res.status(201).json({ service });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || "Could not create service." });
  }
});

// Admin: update service
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const existing = await Service.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Service not found." });

    let slug = existing.slug;
    if (req.body.slug !== undefined && String(req.body.slug).trim()) {
      slug = slugify(req.body.slug);
    }

    const updated = await Service.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title !== undefined ? req.body.title : existing.title,
        title_ar: req.body.title_ar !== undefined ? req.body.title_ar : existing.title_ar,
        eyebrow: req.body.eyebrow !== undefined ? req.body.eyebrow : existing.eyebrow,
        eyebrow_ar: req.body.eyebrow_ar !== undefined ? req.body.eyebrow_ar : existing.eyebrow_ar,
        slug,
        category: req.body.category !== undefined ? req.body.category : existing.category,
        category_ar: req.body.category_ar !== undefined ? req.body.category_ar : existing.category_ar,
        coverImage: req.body.coverImage !== undefined ? req.body.coverImage : existing.coverImage,
        summary: req.body.summary !== undefined ? req.body.summary : existing.summary,
        summary_ar: req.body.summary_ar !== undefined ? req.body.summary_ar : existing.summary_ar,
        content: req.body.content !== undefined ? req.body.content : existing.content,
        content_ar: req.body.content_ar !== undefined ? req.body.content_ar : existing.content_ar,
        points: req.body.points !== undefined ? normalizePoints(req.body.points) : existing.points,
        points_ar:
          req.body.points_ar !== undefined ? normalizePoints(req.body.points_ar) : existing.points_ar,
        cta: req.body.cta !== undefined ? req.body.cta : existing.cta,
        cta_ar: req.body.cta_ar !== undefined ? req.body.cta_ar : existing.cta_ar,
        metaTitle: req.body.metaTitle !== undefined ? req.body.metaTitle : existing.metaTitle,
        metaTitle_ar:
          req.body.metaTitle_ar !== undefined ? req.body.metaTitle_ar : existing.metaTitle_ar,
        metaDescription:
          req.body.metaDescription !== undefined ? req.body.metaDescription : existing.metaDescription,
        metaDescription_ar:
          req.body.metaDescription_ar !== undefined
            ? req.body.metaDescription_ar
            : existing.metaDescription_ar,
        metaKeywords:
          req.body.metaKeywords !== undefined ? req.body.metaKeywords : existing.metaKeywords,
        metaKeywords_ar:
          req.body.metaKeywords_ar !== undefined
            ? req.body.metaKeywords_ar
            : existing.metaKeywords_ar,
        order: req.body.order !== undefined ? Number(req.body.order || 0) : existing.order,
        isActive:
          req.body.isActive !== undefined
            ? req.body.isActive !== false && req.body.isActive !== "false"
            : existing.isActive,
      },
      { new: true }
    );

    res.json({ service: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || "Could not update service." });
  }
});

// Admin: delete service
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const deleted = await Service.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Service not found." });
    res.json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not delete service." });
  }
});

module.exports = router;
