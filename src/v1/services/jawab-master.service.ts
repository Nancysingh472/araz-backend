import {BaseService} from "./base.service";
import {JawabMaster} from "../../models";

class Service extends BaseService {
    constructor() {
        super(JawabMaster);
    }
}

export const JawabMasterService = new Service();
