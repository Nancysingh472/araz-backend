import express from "express";
import * as profileController from "../controllers/profile.controller"
import {authorize} from "../middleware";

const router = express.Router();

/*
 Profile Routes
*/

router.get('/get-its-profile/:id', authorize, profileController.getProfileByItsId);

export const profileRoutes = router;