import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {UserService} from "../services";
import {JWT_REMEMBER_TOKEN_EXPIRE_TIME, RoleModel, UserModel} from "../../utils";
import {AuthValidations} from "../validations";
import dayjs from "dayjs";
import {DBService} from "../../connections";

export const login = async (req: Request, res: Response): Promise<Response> => {
    try {
        AuthValidations.login(req);
        let {body: {email, password}} = req;
        let user: UserModel = await UserService.getOne({
            [DBService.getClass().Op.or]: [
                {
                    '': DBService.getClass().Sequelize.where(
                        DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('email')),
                        {
                            [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${email}%`)
                        }
                    )
                },
                {userName: email}
            ]
        }, {}, 'id firstName lastName profileImage email phone role_id userName emailVerified isActive password loginAttempts loginAttemptsLockout deletedAt sessions');
        if (!user) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.INVALID_CREDENTIALS});
        }
        if (!user.isActive) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.USER_BLOCKED
            })
        }
        // let accountLocked: Date | undefined | null = user.loginAttemptsLockout;
        // let loginAttempts: number = (user.loginAttempts || 0);
        // if (accountLocked) {
        //     if (new Date() >= user.loginAttemptsLockout!) {
        //         await UserService.updateData({id: user.id}, {
        //             loginAttempts: 0,
        //             loginAttemptsLockout: null
        //         });
        //         loginAttempts = 0;
        //         accountLocked = null;
        //     }
        // }
        // if (accountLocked) {
        //     return helper.controllerResult({
        //         req,
        //         res,
        //         result: 'invalid',
        //         message: APP_MESSAGES.ACCOUNT_LOCKED_FOR_PERIOD
        //     });
        // }
        // if (loginAttempts >= 5) {
        //     await UserService.updateData({id: user.id}, {
        //         loginAttemptsLockout: new Date(new Date().getTime() + (60 * 10 * 1000)),
        //     });
        //     return helper.controllerResult({
        //         req,
        //         res,
        //         result: 'invalid',
        //         message: APP_MESSAGES.ACCOUNT_LOCKED_FOR_PERIOD
        //     });
        // }
        const match: boolean = helper.comparePasswordUsingBcrypt(password, user.password!);
        if (!match) {
            // await UserService.updateData({id: user.id}, {loginAttempts: loginAttempts + 1});
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.INVALID_CREDENTIALS
            });
        }

        if (user.deletedAt) {
            let diffDays = Math.abs(dayjs().diff(dayjs(user.deletedAt), 'days'));
            if (diffDays >= 30) {
                return helper.controllerResult({
                    req,
                    res,
                    result: 'invalid',
                    message: APP_MESSAGES.USER_NOT_FOUND
                });
            }
        }
        let userSessions: string[] = [];
        try {
            userSessions = JSON.parse(user.sessions!) || [];
        } catch (e) {
        }
        let sessionString = helper.getRandomString();
        userSessions.push(sessionString);
        user = await UserService.updateData({id: user.id}, {
            otp: null,
            otpExpires: null,
            sessions: JSON.stringify(userSessions),
            accountActive: true
        }, {include: [{model: 'role'}]});
        user.token = await helper.jwtSign({
            id: user.id,
            session: sessionString
        }, true, (user.role as RoleModel)?.name === 'SuperAdmin' ? JWT_REMEMBER_TOKEN_EXPIRE_TIME : '')
        delete user.otp;
        delete user.otpExpires;
        delete user.sessions;
        delete user.password;
        return helper.controllerResult({
            req,
            res,
            result: user,
            message: APP_MESSAGES.SUCCESS
        });
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const register = async (req: Request, res: Response): Promise<Response> => {
    try {
        AuthValidations.register(req);
        let {body: {email, password, userName, firstName, lastName, phone}} = req;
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
        });
        if (!user) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.SIGNUP_FAILED});
        }
        delete user.password;
        let emailToken = await helper.jwtSign({email: user.email}, false, '1h');
        await UserService.updateData({id: user.id}, {emailToken});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SIGNUP_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const forgotPassword = async (req: Request, res: Response): Promise<Response> => {
    try {
        AuthValidations.forgetPassword(req);
        let {body: {email}} = req;
        let user: UserModel = await UserService.getOne({
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('email')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${email}%`)
                }
            )
        });
        if (!user) {
            return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SUCCESS});
        }
        let resetToken = await helper.jwtSign({email: user.email}, false, '1h');
        await UserService.updateData({id: user.id}, {resetToken});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const verifyResetLink = async (req: Request, res: Response): Promise<Response> => {
    try {
        AuthValidations.verifyResetLink(req);
        let {body: {resetToken}} = req;
        try {
            await helper.jwtVerify(resetToken);
        } catch (e: Error | any) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.INVALID_LINK});
        }
        let user = await UserService.getOne({resetToken}, {});
        if (!user) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.INVALID_LINK});
        }
        user = await UserService.updateData({id: user.id}, {resetToken: null});
        return helper.controllerResult({req, res, result: {email: user.email}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const resetPassword = async (req: Request, res: Response): Promise<Response> => {
    try {
        AuthValidations.resetPassword(req);
        let {body: {password, userId}} = req;
        let user: UserModel = await UserService.getOne({email: userId});
        if (!user) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.USER_NOT_FOUND});
        }
        await UserService.updateData({id: user.id}, {password: helper.hashPasswordUsingBcrypt(password)});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const logout = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        if (req.user) {
            let user: UserModel = await UserService.getOne({id: req.user.id});
            if (!user) {
                return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SUCCESS});
            }
            let sessions = JSON.parse(user.sessions!).filter((session: string) => session !== req.userActiveSessoin);
            await UserService.updateData({id: req.user.id}, {sessions: sessions});
        }
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SUCCESS});
    }
}

export const deleteAccount = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        if (req.user) {
            let user: UserModel = await UserService.getOne({id: req.user.id});
            if (!user) {
                return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SUCCESS});
            }
            await UserService.deleteData({id: req.user.id});
        }
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SUCCESS});
    }
}
