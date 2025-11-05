import {BaseService} from "./base.service";
import {RazaJawab} from "../../models";

class Service extends BaseService {
    constructor() {
        super(RazaJawab);
    }
}

export const RazaJawabService = new Service();
