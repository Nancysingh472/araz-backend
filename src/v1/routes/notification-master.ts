import express from "express";
import * as notificationMasterController from "../controllers/notification-master.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Notification Master Routes
*/

router.get('/', authorize, authorizeModule('NotificationMaster', 'read'), notificationMasterController.getAllNotificationMasters);
router.post('/', authorize, authorizeModule('NotificationMaster', 'write'), notificationMasterController.addNotificationMaster);
router.put('/:id', authorize, authorizeModule('NotificationMaster', 'write'), notificationMasterController.updateNotificationMaster);
router.delete('/:id', authorize, authorizeModule('NotificationMaster', 'delete'), notificationMasterController.deleteNotificationMaster);

export const notificationMasterRoutes = router;