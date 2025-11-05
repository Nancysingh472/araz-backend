import {BaseService} from "./base.service";
import {SupportComments} from "../../models";

class Service extends BaseService {
    constructor() {
        super(SupportComments);
    }
}

export const SupportCommentsService = new Service();
