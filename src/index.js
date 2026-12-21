import { Router } from "express";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/users.routes.js";
import postRoutes from "./routes/post.routes.js";
import commentRoutes from "./routes/comments.routes.js";
import exploreRoutes from "./routes/explore.routes.js";
import { updateComment, deleteComment } from "./controller/comments.controller.js";
import { verifyToken } from "./middleware/auth.middleware.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/posts", postRoutes);
router.use("/posts/:id/comments", commentRoutes);
router.use("/explore", exploreRoutes);

router.patch("/comments/:id", verifyToken, updateComment);
router.delete("/comments/:id", verifyToken, deleteComment);

export default router;
