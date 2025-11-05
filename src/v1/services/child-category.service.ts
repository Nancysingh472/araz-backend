import {ChildCategory} from '../../models';
import {BaseService} from "./base.service";

class Service extends BaseService {
    constructor() {
        super(ChildCategory);
    }
}

export const ChildCategoryService = new Service();