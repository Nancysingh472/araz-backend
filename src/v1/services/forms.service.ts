import {Forms} from '../../models';
import {BaseService} from "./base.service";
import {FormQuestions, FormsModel, RazaRequestDetails} from "../../utils";

class Service extends BaseService {
    constructor() {
        super(Forms);
    }

    async replaceFormContentForDoc(content: string, form: FormsModel, withReplace= false) {
        const finalData = content;
        (form.questions || []).forEach((question: FormQuestions) => {
            content = content.replaceAll(`{{${question.id}}}`, `${question.question}`);
        });
        return withReplace ? content: finalData;
    }

    async replaceFormContentForRequest(content: string, razaRequests: RazaRequestDetails[]) {
        razaRequests.forEach((question: RazaRequestDetails) => {
            content.replaceAll(`{{${question.question_id}}}`, `${question.answer}`);
        });
        return content;
    }
}

export const FormsService = new Service();
