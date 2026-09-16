const express = require("express");
const Insight = require("../models/Insight");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Public: get all active insights
router.get("/", async (req, res) => {
  try {
    const insights = await Insight.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    res.json({ insights });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load insights." });
  }
});

// Admin: get all insights
router.get("/manage/all", requireAuth, async (req, res) => {
  try {
    const insights = await Insight.find().sort({ order: 1, createdAt: -1 });
    res.json({ insights });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load insights." });
  }
});

// Public: get single insight by slug
router.get("/:slug", async (req, res) => {
  try {
    const insight = await Insight.findOne({ slug: slugify(req.params.slug), isActive: true });
    if (!insight) return res.status(404).json({ message: "Insight not found." });
    res.json({ insight });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load insight." });
  }
});

// Admin: create insight
router.post("/", requireAuth, async (req, res) => {
  try {
    const { title } = req.body;
    let slug = req.body.slug ? slugify(req.body.slug) : slugify(title);
    const exists = await Insight.findOne({ slug });
    if (exists) slug = `${slug}-${Date.now()}`;

    const insight = await Insight.create({
      title,
      title_ar: req.body.title_ar || "",
      slug,
      category: req.body.category || "Insights",
      coverImage: req.body.coverImage || "",
      summary: req.body.summary || "",
      content: req.body.content || "",
      summary_ar: req.body.summary_ar || "",
      content_ar: req.body.content_ar || "",
      order: Number(req.body.order || 0),
      isActive: req.body.isActive !== false && req.body.isActive !== "false",
    });

    res.status(201).json({ insight });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || "Could not create insight." });
  }
});

// Admin: update insight
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const payload = {
      title: req.body.title,
      title_ar: req.body.title_ar || "",
      category: req.body.category || "Insights",
      coverImage: req.body.coverImage || "",
      summary: req.body.summary || "",
      content: req.body.content || "",
      summary_ar: req.body.summary_ar || "",
      content_ar: req.body.content_ar || "",
      order: Number(req.body.order || 0),
      isActive: req.body.isActive !== false && req.body.isActive !== "false",
    };

    if (req.body.slug) payload.slug = slugify(req.body.slug);

    const insight = await Insight.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (!insight) return res.status(404).json({ message: "Insight not found." });
    res.json({ insight });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || "Could not update insight." });
  }
});

// Admin: delete insight
router.delete("/:id", requireAuth, async (req, res) => {
  const insight = await Insight.findByIdAndDelete(req.params.id);
  if (!insight) return res.status(404).json({ message: "Insight not found." });
  res.json({ message: "Insight deleted." });
});

module.exports = router;
