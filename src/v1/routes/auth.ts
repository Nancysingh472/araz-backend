import express from "express";
import * as authController from "../controllers/auth.controller"
import {authorize} from "../middleware";

const router = express.Router();

/*
 Auth Routes
*/

router.post('/login', authController.login);
// router.post('/register', authController.register);
// router.post('/forgot-password', authController.forgotPassword);
// router.post('/verify-reset-link', authController.verifyResetLink);
// router.post('/reset-password', authController.resetPassword);
router.get('/logout', authorize, authController.logout);

export const authRoutes = router;