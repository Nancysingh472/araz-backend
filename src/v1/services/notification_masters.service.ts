import {BaseService} from "./base.service";
import {NotificationMaster} from "../../models";

class Service extends BaseService {
    constructor() {
        super(NotificationMaster);
    }
}

export const NotificationMasterService = new Service();
