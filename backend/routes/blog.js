const { Router } = require("express");
const multer = require("multer");

const Blog = require("../models/blog");
const Comment = require("../models/comment");

const router = Router();

const { storage } = require("../config/cloudinary");
const upload = multer({ storage });

router.get("/", async (req, res) => {
  try {
    const allBlogs = await Blog.find({});
    return res.json({ blogs: allBlogs });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate(
      "createdBy",
      "fullName email profileImageURL role"
    );
    if (!blog) {
      return res.status(404).json({ error: "Blog not found" });
    }
    const comments = await Comment.find({ blogId: req.params.id }).populate(
      "createdBy",
      "fullName email profileImageURL role"
    );

    return res.json({
      blog,
      comments,
    });
  } catch (error) {
    return res.status(404).json({ error: "Blog not found" });
  }
});

router.post("/comment/:blogId", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const comment = await Comment.create({
      content: req.body.content,
      blogId: req.params.blogId,
      createdBy: req.user._id,
    });
    const populatedComment = await comment.populate(
      "createdBy",
      "fullName email profileImageURL role"
    );
    return res.status(201).json({ comment: populatedComment });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.post("/", upload.single("coverImage"), async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const { title, body } = req.body;
    const blog = await Blog.create({
      body,
      title,
      createdBy: req.user._id,
      coverImageURL: req.file ? req.file.path : undefined,
    });
    return res.status(201).json({ blog });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

module.exports = router;
