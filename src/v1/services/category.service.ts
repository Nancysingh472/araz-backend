import {Category} from '../../models';
import {BaseService} from "./base.service";

class Service extends BaseService {
    constructor() {
        super(Category);
    }
}

export const CategoryService = new Service();