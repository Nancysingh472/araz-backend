import {RazaRequestDocuments} from '../../models';
import {BaseService} from "./base.service";
import {DbGetOptions, RazaRequestDocumentsModel} from "../../utils";
import {AwsService} from "./aws.service";

class Service extends BaseService {
    constructor() {
        super(RazaRequestDocuments);
    }

    async getById(id: string, options: DbGetOptions = {}, field: string | null = null, withBase64: boolean = false): Promise<any> {
        let document: RazaRequestDocumentsModel = await super.getById(id, options, field);
        if (document) {
            if (document.headerImage) {
                document.headerImageFileKey = document.headerImage;
                document.headerImage = (await AwsService.getDownloadData(document.headerImage, withBase64)).url;
            }
            if (document.footerImage) {
                document.footerImageFileKey = document.footerImage;
                document.footerImage = (await AwsService.getDownloadData(document.footerImage, withBase64)).url;
            }
            if (document.signature) {
                document.signatureFileKey = document.signature;
                document.signature = (await AwsService.getDownloadData(document.signature, withBase64)).url;
            }
            if (document.watermarkImage) {
                document.watermarkImageFileKey = document.watermarkImage;
                document.watermarkImage = (await AwsService.getDownloadData(document.watermarkImage, withBase64)).url;
            }
        }
        return document;
    }
}

export const RazaRequestDocumentsService = new Service();
