import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {UserService} from "../services";
import {UserModel} from "../../utils";
import {StaffValidations} from "../validations";
import {DBService} from "../../connections";

export const getStaff = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {
            query: {page = 0, limit = 10, roleName},
            params: {id}
        } = req;
        if (id) {
            let user: UserModel = await UserService.getOne({id});
            return helper.controllerResult({
                req,
                res,
                result: user ? user : 'invalid',
                message: user ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
            });
        } else {
            let filter = {};
            let includeRoles: any = [];

            // If a roleName is provided, filter users by that role
            if (roleName) {
                includeRoles = [{ model: 'role', where: { name: roleName } }];
            } else {
                includeRoles = [{ model: 'role', where: { name: { [DBService.getClass().Op.ne]: 'User' } } }];
            }
            let users: UserModel[] = await UserService.getData(filter, {
                sort: [['createdAt', 'DESC']],
                paging: {
                    limit: Number(limit),
                    page: Number(page)
                }, include: includeRoles
            })
            let count: number = await UserService.getCount(filter);
            return helper.controllerResult({req, res, result: {data: users, count}, message: APP_MESSAGES.SUCCESS});
        }
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addStaff = async (req: Request, res: Response): Promise<Response> => {
    try {
        StaffValidations.addStaff(req);
        let {body: {firstName, lastName, phone, its_id, email, password, userName, jamiat_id, jamaat_id, role_id}} = req;
        let user: UserModel = await UserService.getOne({
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('email')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${email}%`)
                }
            )
        });

        if (user) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.EMAIL_ALREADY_EXISTS});
        }

        user = await UserService.getOne({userName: userName});

        if (user) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.USERNAME_ALREADY_EXISTS
            });
        }

        user = await UserService.getOne({phone: phone});

        if (user) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.PHONE_ALREADY_EXISTS
            });
        }

        let passwordHash: string = helper.hashPasswordUsingBcrypt(password);
        user = await UserService.createUser({
            firstName,
            lastName,
            email,
            phone,
            password: passwordHash,
            userName,
            its_id, jamiat_id, jamaat_id
        }, role_id);
        if (!user) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.ADD_FAILURE});
        }
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateStaff = async (req: Request, res: Response): Promise<Response> => {
    try {
        StaffValidations.updateStaff(req);
        let {body: {firstName, lastName, phone, email, role_id, userName, jamiat_id, jamaat_id}, params: {id}} = req;
        let user: UserModel = await UserService.getOne({
            id: {[DBService.getClass().Op.not]: id},
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('email')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${email}%`)
                }
            )
        });

        if (user) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.EMAIL_ALREADY_EXISTS});
        }

        user = await UserService.getOne({userName: userName, id: {[DBService.getClass().Op.not]: id},});

        if (user) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.USERNAME_ALREADY_EXISTS
            });
        }

        user = await UserService.getOne({phone: phone, id: {[DBService.getClass().Op.not]: id},});

        if (user) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.PHONE_ALREADY_EXISTS
            });
        }

        user = await UserService.updateData({id}, {
            firstName,
            lastName,
            email,
            phone,
            userName,
            jamiat_id, jamaat_id, role_id
        });
        if (!user) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.UPDATE_FAILURE});
        }
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteStaff = async (req: Request, res: Response): Promise<Response> => {
    try {
        StaffValidations.staffIdParams(req);
        let {params: {id}} = req;
        let user: UserModel = await UserService.getById(id);

        if (!user) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.NOT_FOUND});
        }
        await UserService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}
