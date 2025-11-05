import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {AwsService} from "../services";

export const getUploadSignedUrl = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {body: {fileName, contentType}} = req;
        let extension: string = '';
        let file: string = '';
        const nameParts: string[] = fileName.split('.');
        if (nameParts.length) {
            extension = nameParts[nameParts.length - 1].toLowerCase();
        }
        const characters: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        for (let i = 0; i < 30; i++) {
            file += characters.charAt(Math.floor(Math.random() * characters.length));
        }
        if (extension) file = file + "." + extension;
        let {
            url
        } = await AwsService.getUploadData(file, contentType);
        return helper.controllerResult({
            req,
            res,
            result: {url},
            message: APP_MESSAGES.SUCCESS
        });
    } catch (err: Error | any) {
        return helper.controllerResult({req, res, result: err, message: err.message});
    }
}

export const getDownloadSignedUrl = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {body: {key}} = req;
        let {
            url
        } = await AwsService.getDownloadData(key);
        return helper.controllerResult({
            req,
            res,
            result: {url},
            message: APP_MESSAGES.SUCCESS
        });
    } catch (err: Error | any) {
        return helper.controllerResult({req, res, result: err, message: err.message});
    }
}