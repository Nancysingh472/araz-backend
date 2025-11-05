import express from "express";
import * as jawabMasterController from "../controllers/jawab-master.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Jawab Master Routes
*/

router.get('/', authorize, authorizeModule('Jawab', 'read'), jawabMasterController.getJawabMaster);
router.get('/:id', authorize, authorizeModule('Jawab', 'read'), jawabMasterController.getJawabMaster);
router.post('/', authorize, authorizeModule('Jawab', 'write'), jawabMasterController.addJawabMaster);
router.put('/:id', authorize, authorizeModule('Jawab', 'write'), jawabMasterController.updateJawabMaster);
router.delete('/:id', authorize, authorizeModule('Jawab', 'write'), jawabMasterController.deleteJawabMaster);

export const jawabMasterRoutes = router;
