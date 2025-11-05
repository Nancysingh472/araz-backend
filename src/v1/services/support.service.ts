import {BaseService} from "./base.service";
import {Support} from "../../models";

class Service extends BaseService {
    constructor() {
        super(Support);
    }
}

export const SupportService = new Service();
