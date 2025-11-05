import {BaseService} from "./base.service";
import {RazaComments} from "../../models";

class Service extends BaseService {
    constructor() {
        super(RazaComments);
    }
}

export const RazaCommentService = new Service();