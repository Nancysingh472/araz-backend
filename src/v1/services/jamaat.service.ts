import {Jamaat} from '../../models';
import {BaseService} from "./base.service";

class Service extends BaseService {
    constructor() {
        super(Jamaat);
    }
}

export const JamaatService = new Service();