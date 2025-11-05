import {Jamiat} from '../../models';
import {BaseService} from "./base.service";

class Service extends BaseService {
    constructor() {
        super(Jamiat);
    }
}

export const JamiatService = new Service();