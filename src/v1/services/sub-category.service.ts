import {SubCategory} from '../../models';
import {BaseService} from "./base.service";

class Service extends BaseService {
    constructor() {
        super(SubCategory);
    }
}

export const SubCategoryService = new Service();