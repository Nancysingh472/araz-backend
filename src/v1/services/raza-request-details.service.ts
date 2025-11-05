import {BaseService} from "./base.service";
import {RazaRequestDetails} from "../../models";

class Service extends BaseService {
    constructor() {
        super(RazaRequestDetails);
    }
}

export const RazaRequestDetailsService = new Service();