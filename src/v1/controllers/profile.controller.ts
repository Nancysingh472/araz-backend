import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {AwsService, ItsService} from "../services";

export const getProfileByItsId = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {params: {id}} = req;
        let profile = await ItsService.getUserDetails(id);
        return helper.controllerResult({
            req,
            res,
            result: profile,
            message: APP_MESSAGES.SUCCESS
        });
    } catch (err: Error | any) {
        console.log('E', err);
        return helper.controllerResult({req, res, result: err, message: err.message});
    }
}