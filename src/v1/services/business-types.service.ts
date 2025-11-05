import {BusinessTypes} from '../../models';
import {BaseService} from "./base.service";

class Service extends BaseService {
    constructor() {
        super(BusinessTypes);
    }
}

export const BusinessTypesService = new Service();