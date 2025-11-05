import puppeteer from "puppeteer";
import {
    DocumentsModel,
    FormsModel,
    RazaRequest,
    RazaRequestDetails,
    RazaRequestDocumentsModel,
    UserModel
} from "../../utils";
import fs from "fs";
import path from "path";
import * as helper from "../../utils/helpers";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat"
import {FormsService} from "./forms.service";
import {DocumentsService} from "./documents.service";

dayjs.extend(customParseFormat);

class Service {

    async buildPdf(html: string) {
        let browser = null;
        let pdf = null;
        try {
            let args = [
                '--allow-running-insecure-content',
                '--autoplay-policy=user-gesture-required',
                '--disable-component-update',
                '--disable-domain-reliability',
                '--disable-features=AudioServiceOutOfProcess,IsolateOrigins,site-per-process',
                '--disable-print-preview',
                '--disable-setuid-sandbox',
                '--disable-site-isolation-trials',
                '--disable-speech-api',
                '--disable-web-security',
                '--disk-cache-size=33554432',
                '--enable-features=SharedArrayBuffer',
                '--hide-scrollbars',
                '--ignore-gpu-blocklist',
                '--in-process-gpu',
                '--mute-audio',
                '--no-default-browser-check',
                '--no-pings',
                '--disable-gpu',
                '--no-sandbox',
                '--no-zygote',
                '--use-gl=swiftshader',
                '--window-size=1920,1080',
                '--disable-dev-shm-usage'
            ];
            browser = await puppeteer.launch({
                args: args,
                headless: true,
                defaultViewport: {
                    deviceScaleFactor: 1,
                    hasTouch: false,
                    height: 1080,
                    isLandscape: true,
                    isMobile: false,
                    width: 1920,
                },
            })
            const page = await browser.newPage();
            const loaded = page.waitForNavigation({waitUntil: 'networkidle0', timeout: 0});

            await page.setContent(html);
            await loaded;
            pdf = await page.pdf({format: 'a4'});
            pdf = Buffer.from(pdf);
            await page.close();
        } catch (e) {
            console.log('rr', e);
            pdf = null
        } finally {
            if (browser !== null) {
                await browser.close();
            }
        }
        if (pdf) {
            return pdf.toString('base64')
        }
        return null
    }

    async generateHtmlForRazaDocument(document: DocumentsModel, user: UserModel, razaRequest: RazaRequest) {
        // let html: any = fs.readFileSync(path.resolve(process.cwd(), './src/public/document.html'), {encoding: 'UTF-8' as any});
        let content = await FormsService.replaceFormContentForRequest(document.content!, razaRequest.razaRequestDetails as RazaRequestDetails[]);
        let words: any = [
            // {
            //     key: '{{DOCUMENT_NAME}}',
            //     value: document.name
            // },
            // {
            //     key: '{{HEADER_IMAGE}}',
            //     value: document.headerImage
            // },
            // {
            //     key: '{{DOCUMENT_CONTENT}}',
            //     value: content
            // },
            // {
            //     key: '{{SIGNATURE_IMAGE}}',
            //     value: document.signature
            // },
            {
                key: '{{USER_NAME}}',
                value: user.firstName + ' ' + user.lastName
            },
            {
                key: '{{DATE}}',
                value: dayjs().format('dd MMM YYYY'),
            },
            // {
            //     key: '{{FOOTER_IMAGE}}',
            //     value: document.footerImage
            // }
        ];
        content = helper.replaceAllWords(content || '', words);
        return content || '' as string;
    }

    async generateHtmlForDocument(document: DocumentsModel, user: UserModel, withReplace = false) {
        let html: any = fs.readFileSync(path.resolve(process.cwd(), './src/public/document.html'), {encoding: 'UTF-8' as any});
        let forms: FormsModel = await FormsService.getOne({
            category_id: document.category_id, sub_category_id: document.sub_category_id,
            child_category_id: document.child_category_id
        }, {
            include: [{model: 'formQuestions'}]
        });
        let content = await FormsService.replaceFormContentForDoc(document.content!, forms, withReplace);
        let words: any = [
            // {
            //     key: '{{DOCUMENT_NAME}}',
            //     value: document.name
            // },
            // {
            //     key: '{{HEADER_IMAGE}}',
            //     value: document.headerImage
            // },
            {
                key: '{{DOCUMENT_CONTENT}}',
                value: content
            },
            // {
            //     key: '{{SIGNATURE_IMAGE}}',
            //     value: document.signature
            // },
            // {
            //     key: '{{USER_NAME}}',
            //     value: user.firstName + ' ' + user.lastName
            // },
            // {
            //     key: '{{DATE}}',
            //     value: dayjs().format('dd MMM YYYY'),
            // }
        ];
        html = helper.replaceAllWords(html || '', words);
        return html || '';
    }

    async generateHtmlForRazaRequestDocument(document: RazaRequestDocumentsModel, user: UserModel, razaRequest: RazaRequest, withReplace = false) {
        let html: any = fs.readFileSync(path.resolve(process.cwd(), './src/public/document.html'), {encoding: 'UTF-8' as any});
        let forms: FormsModel = await FormsService.getOne({
            category_id: razaRequest.category_id, sub_category_id: razaRequest.sub_category_id,
            child_category_id: razaRequest.child_category_id
        }, {
            include: [{model: 'formQuestions'}]
        });
        let content = await FormsService.replaceFormContentForDoc(document.content!, forms, withReplace);
        let words: any = [
            // {
            //     key: '{{DOCUMENT_NAME}}',
            //     value: document?.name || document.type
            // },
            // {
            //     key: '{{HEADER_IMAGE}}',
            //     value: document.headerImage
            // },
            {
                key: '{{DOCUMENT_CONTENT}}',
                value: content
            },
            // {
            //     key: '{{SIGNATURE_IMAGE}}',
            //     value: document.signature
            // },
            // {
            //     key: '{{USER_NAME}}',
            //     value: user.firstName + ' ' + user.lastName
            // },
            // {
            //     key: '{{DATE}}',
            //     value: dayjs().format('dd MMM YYYY'),
            // },
            // {
            //     key: '{{FOOTER_IMAGE}}',
            //     value: document.footerImage
            // }
        ];
        html = helper.replaceAllWords(html || '', words);
        return html || '';
    }

    async generateHtmlForBulkPreviewRazaRequestDocument(razaRequests: RazaRequest[], withReplace = false) {
        let document: DocumentsModel = await DocumentsService.getOne({
            is_bulk: true
        });
        if (document && document.content) {
            let table = `<table style="direction: rtl; margin-left: auto;border-collapse: collapse; width: 100%;">
<thead style="background-color: lightblue">
<tr>
<th style="text-align: right;padding: 10px;border: 1px solid lightblue">
</th>
<th style="text-align: right;padding: 10px;border: 1px solid lightblue">موضوع العرائض</th>
<th style="text-align: right;padding: 10px;border: 1px solid lightblue">عدد العرائض</th>
</tr>
</thead>`;
            const groupedRequests = razaRequests.reduce((acc: any, item: any) => {
                const key: any = item.sub_category_id;
                if (!acc[key]) {
                    acc[key] = {
                        name: item.subCategoryId?.name || "Unknown", // Handle missing name
                        count: 0
                    };
                }
                acc[key].count += 1;
                return acc;
            }, {});

            Object.entries(groupedRequests).forEach(([subCategoryId, data]: any, index) => {
                table += `<tr>
        <td style="text-align: right;padding: 10px;border: 1px solid lightblue;">${index + 1}</td>
        <td style="text-align: right;padding: 10px;border: 1px solid lightblue;">${data.name}</td>
        <td style="text-align: right;padding: 10px;border: 1px solid lightblue;">${data.count}</td>
    </tr>`;
            });

            table += `</table>`;
            let words = [
                {
                    key: '{{FROM_DATE}}',
                    value: dayjs(razaRequests[0].createdAt).format('dd MMM YYYY')
                },
                {
                    key: '{{TO_DATE}}',
                    value: dayjs(razaRequests[razaRequests.length - 1].createdAt).format('dd MMM YYYY')
                },
                {
                    key: '{{TOTAL}}',
                    value: razaRequests.length
                },
                {
                    key: '{{REQUESTS}}',
                    value: table
                },
            ];
            return helper.replaceAllWords(document.content, words);
        }
        return "";
    }

}

export const PdfService = new Service();
