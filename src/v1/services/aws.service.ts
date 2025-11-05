import aws from "aws-sdk";
import {S3UploadParams} from "../../utils";

class Service {
    getS3(): aws.S3 {
        return new aws.S3({
            signatureVersion: "v4",
            useAccelerateEndpoint: process.env.NODE_ENV !== "local",
            credentials: {
                secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
                accessKeyId: process.env.S3_ACCESS_KEY_ID!,
            },
            region: process.env.S3_BUCKET_REGION
        });
    }

    getBucketName(): string {
        return process.env.S3_BUCKET_NAME!
    }

    async getUploadData(file: string, contentType: string): Promise<{ url: string }> {
        const key = file;
        let params: S3UploadParams = {
            Bucket: this.getBucketName(),
            Key: key,
            Expires: 1200, // seconds
            ContentType: contentType,
            // CacheControl: 'max-age=31536000'
        }
        const url: string = await this.getSignedUrlForUpload(params);
        return {url}
    }

    async getSignedUrlForUpload(params: S3UploadParams): Promise<string> {
        return new Promise<string>((resolve, reject) => {
            this.getS3().getSignedUrl('putObject', params, function (err: Error | any, url: string) {
                if (err) {
                    reject(err)
                } else {
                    resolve(url)
                }
            })
        })
    }

    async getDownloadData(key: string, isBase64: boolean = false): Promise<{ url: string }> {
        try {
            let params: S3UploadParams = {
                Bucket: this.getBucketName(),
                Key: key,
                Expires: 1200, // seconds
                // CacheControl: 'max-age=31536000'
            }
            if (isBase64) {
                delete params.Expires;
                const url: string = await this.getObjectWithBase64(params);
                return {url}
            } else {
                const url: string = await this.getSignedUrlForDownload(params);
                return {url}
            }
        } catch (e) {
            return {url: ''}
        }
    }

    async getSignedUrlForDownload(params: S3UploadParams): Promise<string> {
        return new Promise<string>((resolve, reject) => {
            this.getS3().getSignedUrl('getObject', params, function (err: Error | any, url: string) {
                if (err) {
                    reject(err)
                } else {
                    resolve(url)
                }
            })
        })
    }

    async getObjectWithBase64(params: S3UploadParams): Promise<string> {
        let object = await this.getS3().getObject(params).promise();
        return (object.Body as any).toString('base64');
    }
}

export const AwsService = new Service();
