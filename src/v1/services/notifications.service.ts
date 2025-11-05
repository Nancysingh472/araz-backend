import {BaseService} from "./base.service";
import {Notifications} from "../../models";

class Service extends BaseService {
    constructor() {
        super(Notifications);
    }
}

export const NotificationsService = new Service();
