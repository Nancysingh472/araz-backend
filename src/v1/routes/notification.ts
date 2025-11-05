import express from "express";
import * as notificationController from "../controllers/notification.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Notification Routes
*/

router.get('/', authorize, notificationController.getAllNotification);
router.post('/', authorize, authorizeModule('Notification', 'write'), notificationController.addNotification);
router.put('/:id', authorize, authorizeModule('Notification', 'write'), notificationController.updateNotification);
router.delete('/:id', authorize, authorizeModule('Notification', 'delete'), notificationController.deleteNotification);

export const notificationRoutes = router;
