import axios from "axios";
import * as https from "node:https";

class Service {
    getProfileUrl(): string {
        return process.env.ITS_DETAILS_API!;
    }

    getJamiatSyncUrl(): string {
        return process.env.ITS_JAMIAT_JAMAAT_API!;
    }

    async getUserDetails(itsId: string): Promise<any> {
        let response = await axios.get(`${this.getProfileUrl()}/${itsId}`, {
            httpsAgent: new https.Agent({
                rejectUnauthorized: false
            })
        });
        return response.data.data
    }

    async syncJamiatJamaat(): Promise<any> {
        let response = await axios.get(`${this.getJamiatSyncUrl()}`, {
            httpsAgent: new https.Agent({
                rejectUnauthorized: false
            })
        });
        return response.data;
    }
}

export const ItsService = new Service();
