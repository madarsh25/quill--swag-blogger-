import db from "../config/db.js";

const parsePositiveInt = (value) => {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
};

export const createPost = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { title, content } = req.body;

    if (typeof title !== "string" || !title.trim() || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and content cannot be empty.",
      });
    }

    const [result] = await db.query(
      "INSERT INTO posts (user_id, title, content) VALUES (?, ?, ?)",
      [user_id, title.trim(), content.trim()],
    );

    return res.status(201).json({
      success: true,
      message: "Post created successfully.",
      post: {
        post_id: result.insertId,
        user_id,
        title: title.trim(),
        content: content.trim(),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllPosts = async (req, res, next) => {
  try {
    const { search, author, sort } = req.query;

    const page = req.query.page !== undefined ? parsePositiveInt(req.query.page) : 1;
    if (page === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid page parameter. Must be a positive integer.",
      });
    }

    const rawLimit = req.query.limit !== undefined ? parsePositiveInt(req.query.limit) : 10;
    if (rawLimit === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid limit parameter. Must be a positive integer.",
      });
    }
    const limit = Math.min(rawLimit, 50);
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (typeof search === "string" && search.trim()) {
      const term = `%${search.trim()}%`;
      conditions.push("(posts.title LIKE ? OR posts.content LIKE ?)");
      params.push(term, term);
    }

    if (author !== undefined) {
      const authorId = parsePositiveInt(author);
      if (authorId === null) {
        return res.status(400).json({
          success: false,
          message: "Invalid author parameter. Must be a positive integer.",
        });
      }
      conditions.push("posts.user_id = ?");
      params.push(authorId);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const orderDirection = sort === "oldest" ? "ASC" : "DESC";

    const [countRows] = await db.query(
      `SELECT COUNT(*) AS total FROM posts ${whereClause}`,
      params,
    );
    const total = countRows[0].total;
    const totalPages = Math.ceil(total / limit);

    const [posts] = await db.query(
      `
        SELECT
          posts.post_id,
          posts.user_id,
          posts.title,
          posts.content,
          posts.created_at,
          posts.updated_at,
          users.username,
          (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.post_id) AS likeCount
        FROM posts
        JOIN users ON posts.user_id = users.user_id
        ${whereClause}
        ORDER BY posts.created_at ${orderDirection}
        LIMIT ? OFFSET ?
      `,
      [...params, limit, offset],
    );

    return res.status(200).json({
      success: true,
      data: posts,
      page,
      limit,
      total,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
};

export const getPostById = async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const [posts] = await db.query(
      `
        SELECT
          posts.post_id,
          posts.user_id,
          posts.title,
          posts.content,
          posts.created_at,
          posts.updated_at,
          users.username
        FROM posts
        JOIN users ON posts.user_id = users.user_id
        WHERE posts.post_id = ?
      `,
      [id],
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    return res.status(200).json({
      success: true,
      post: posts[0],
    });
  } catch (error) {
    next(error);
  }
};

export const getUserPosts = async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const [posts] = await db.query(
      `
        SELECT
          posts.post_id,
          posts.user_id,
          posts.title,
          posts.content,
          posts.created_at,
          posts.updated_at,
          users.username
        FROM posts
        JOIN users ON posts.user_id = users.user_id
        WHERE posts.user_id = ?
        ORDER BY posts.created_at DESC
      `,
      [id],
    );

    return res.status(200).json({
      success: true,
      posts,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePost = async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const { title, content } = req.body;
    if (typeof title !== "string" || !title.trim() || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and content cannot be empty.",
      });
    }

    const [existing] = await db.query(
      "SELECT post_id, user_id FROM posts WHERE post_id = ?",
      [id],
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    if (existing[0].user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only edit your own posts.",
      });
    }

    await db.query(
      "UPDATE posts SET title = ?, content = ? WHERE post_id = ?",
      [title.trim(), content.trim(), id],
    );

    return res.status(200).json({
      success: true,
      message: "Post updated successfully.",
    });
  } catch (error) {
    next(error);
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const [existing] = await db.query(
      "SELECT post_id, user_id FROM posts WHERE post_id = ?",
      [id],
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    if (existing[0].user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only delete your own posts.",
      });
    }

    await db.query("DELETE FROM posts WHERE post_id = ?", [id]);

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

export const likePost = async (req, res, next) => {
  try {
    const postId = parsePositiveInt(req.params.id);
    if (postId === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const [posts] = await db.query(
      "SELECT post_id FROM posts WHERE post_id = ?",
      [postId],
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    try {
      await db.query(
        "INSERT INTO likes (user_id, post_id) VALUES (?, ?)",
        [req.user.id, postId],
      );
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          success: false,
          message: "Already liked.",
        });
      }
      throw err;
    }

    return res.status(201).json({
      success: true,
      message: "Post liked.",
    });
  } catch (error) {
    next(error);
  }
};

export const unlikePost = async (req, res, next) => {
  try {
    const postId = parsePositiveInt(req.params.id);
    if (postId === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const [result] = await db.query(
      "DELETE FROM likes WHERE user_id = ? AND post_id = ?",
      [req.user.id, postId],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Not liked yet.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Post unliked.",
    });
  } catch (error) {
    next(error);
  }
};

export const getPostLikes = async (req, res, next) => {
  try {
    const postId = parsePositiveInt(req.params.id);
    if (postId === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const [posts] = await db.query(
      "SELECT post_id FROM posts WHERE post_id = ?",
      [postId],
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const [countRows] = await db.query(
      "SELECT COUNT(*) AS likeCount FROM likes WHERE post_id = ?",
      [postId],
    );
    const likeCount = countRows[0].likeCount;

    let likedByMe = false;
    if (req.user && req.user.id) {
      const [likedRows] = await db.query(
        "SELECT like_id FROM likes WHERE user_id = ? AND post_id = ?",
        [req.user.id, postId],
      );
      likedByMe = likedRows.length > 0;
    }

    return res.status(200).json({
      success: true,
      likeCount,
      likedByMe,
    });
  } catch (error) {
    next(error);
  }
};
