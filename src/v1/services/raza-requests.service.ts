import {BaseService} from "./base.service";
import {RazaRequests} from "../../models";

class Service extends BaseService {
    constructor() {
        super(RazaRequests);
    }
}

export const RazaRequestService = new Service();