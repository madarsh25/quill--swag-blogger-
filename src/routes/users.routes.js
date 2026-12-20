import { Router } from "express";
import { viewUsers, updateUser, deleteUser } from "../controller/users.controller.js";
import { getUserPosts } from "../controller/posts.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/profile", verifyToken, viewUsers);
router.patch("/profile", verifyToken, updateUser);
router.delete("/profile", verifyToken, deleteUser);
router.get("/:id/posts", getUserPosts);

export default router;