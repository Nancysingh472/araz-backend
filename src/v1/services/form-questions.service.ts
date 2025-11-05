import {FormQuestions} from '../../models';
import {BaseService} from "./base.service";

class Service extends BaseService {
    constructor() {
        super(FormQuestions);
    }
}

export const FormQuestionsService = new Service();