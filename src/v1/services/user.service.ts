import {User} from '../../models';
import {BaseService} from "./base.service";
import {UserModel} from "../../utils";

class Service extends BaseService {
    constructor() {
        super(User);
    }

    async createUser(payload: UserModel, role: number = 1) {
        let userData: UserModel = {
            firstName: payload.firstName,
            lastName: payload.lastName,
            email: payload.email,
            phone: payload.phone,
            password: payload.password,
            role_id: role,
            userName: payload.userName,
            emailVerified: false,
            isActive: true,
            profileImage: null,
            its_id: payload.its_id,
            jamiat_id: payload.jamiat_id,
            jamaat_id: payload.jamaat_id
        }
        return await this.createData(userData);
    }
}

export const UserService = new Service();
