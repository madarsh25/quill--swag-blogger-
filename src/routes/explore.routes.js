import { Router } from "express";
import {
  getExploreFeed,
  getExploreByCategory,
  getExploreBySource,
  getExploreTrending,
  getExploreLatest,
} from "../controller/explore.controller.js";

const router = Router();

router.get("/feed", getExploreFeed);
router.get("/trending", getExploreTrending);
router.get("/latest", getExploreLatest);
router.get("/category/:category", getExploreByCategory);
router.get("/source/:source", getExploreBySource);

export default router;
