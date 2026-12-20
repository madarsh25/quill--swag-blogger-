import db from '../config/db.js';

const parsePositiveInt = (value) => {
    const num = Number(value);
    if (!Number.isInteger(num) || num <= 0) {
        return null;
    }
    return num;
};

export const addComment = async (req, res, next) => {
    try {
        const user_id = req.user.id;
        const postId = parsePositiveInt(req.params.id);
        const { comment } = req.body;

        if (typeof comment !== "string" || !comment.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot be empty."
            });
        }

        if (postId === null) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID."
            });
        }

        const [posts] = await db.query(
            "SELECT post_id FROM posts WHERE post_id = ?",
            [postId]
        );

        if (posts.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Post not found."
            });
        }

        const [result] = await db.query(`
            INSERT INTO comments (user_id, post_id, content)
            VALUES (?, ?, ?)
        `, [user_id, postId, comment.trim()]);

        return res.status(201).json({
            success: true,
            message: "Comment successfully posted.",
            commentID: result.insertId
        });
    } catch (error) {
        next(error);
    }
};

export const viewAllComments = async (req, res, next) => {
    try {
        const postId = parsePositiveInt(req.params.id);

        if (postId === null) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID."
            });
        }

        const [comments] = await db.query(`
            SELECT
                comments.id,
                comments.post_id,
                comments.user_id,
                comments.content,
                comments.created_at,
                comments.updated_at,
                users.username
            FROM comments
            JOIN users ON comments.user_id = users.user_id
            WHERE comments.post_id = ?
            ORDER BY comments.created_at ASC
        `, [postId]);

        return res.status(200).json({
            success: true,
            comments
        });
    } catch (error) {
        next(error);
    }
};

export const updateComment = async (req, res, next) => {
    try {
        const commentId = parsePositiveInt(req.params.id);
        const { content } = req.body;

        if (commentId === null) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID."
            });
        }

        if (typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment content cannot be empty."
            });
        }

        const [existing] = await db.query(
            "SELECT id, user_id FROM comments WHERE id = ?",
            [commentId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Comment not found."
            });
        }

        if (existing[0].user_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: you can only edit your own comments."
            });
        }

        await db.query(
            "UPDATE comments SET content = ? WHERE id = ?",
            [content.trim(), commentId]
        );

        return res.status(200).json({
            success: true,
            message: "Comment updated successfully."
        });
    } catch (error) {
        next(error);
    }
};

export const deleteComment = async (req, res, next) => {
    try {
        const commentId = parsePositiveInt(req.params.id);

        if (commentId === null) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID."
            });
        }

        const [existing] = await db.query(
            "SELECT id, user_id FROM comments WHERE id = ?",
            [commentId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Comment not found."
            });
        }

        if (existing[0].user_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: you can only delete your own comments."
            });
        }

        await db.query("DELETE FROM comments WHERE id = ?", [commentId]);

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully."
        });
    } catch (error) {
        next(error);
    }
};
