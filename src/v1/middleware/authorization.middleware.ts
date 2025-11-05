import {NextFunction, Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {UserService} from "../services";
import {JWTPayload, PermissionModel, RoleModel, UserModel} from "../../utils";

export const authorize = async (req: Request | any, res: Response, next: NextFunction): Promise<Response | NextFunction | undefined> => {
    if (req.headers['authorization'] || req.headers['x-access-token']) {
        let accessTokenFull: string = req.headers['authorization'] || req.headers['x-access-token'] as string;
        if (accessTokenFull.startsWith('Bearer ')) {
            accessTokenFull = accessTokenFull.slice(7, accessTokenFull.length);
        }
        let decodeData: JWTPayload | string | any;
        try {
            decodeData = await helper.jwtVerify(accessTokenFull) as JWTPayload;
        } catch (e: Error | any) {
            if (req.url === '/logout') {
                next();
                return;
            }
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.UNAUTHORIZED});
        }
        if (!decodeData) {
            if (req.url === '/logout') {
                next();
                return;
            }
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.UNAUTHORIZED
            });
        }

        const userData: UserModel = await UserService.getById(decodeData.id, {include: [{model: 'role'}]});
        let sessions = [];
        if (userData.sessions) {
            sessions = JSON.parse(userData.sessions);
        }
        if (!sessions.includes(decodeData.session)) {
            if (req.url === '/logout') {
                next();
                return;
            }
            await UserService.updateData({id: userData.id}, {sessions: ''});
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.UNAUTHORIZED
            });
        }

        if (userData) {
            if (userData.isActive && !userData.deletedAt) {
                req.user = userData
                req.userActiveSessoin = decodeData.session;
                next();
            } else {
                if (req.url === '/logout') {
                    req.user = userData
                    next();
                    return;
                }
                return helper.controllerResult({
                    req,
                    res,
                    result: 'invalid',
                    message: APP_MESSAGES.UNAUTHORIZED
                });
            }
        } else {
            if (req.url === '/logout') {
                next();
                return;
            }
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.UNAUTHORIZED
            });
        }
    } else {
        return helper.controllerResult({
            req,
            res,
            result: 'invalid',
            message: APP_MESSAGES.AUTH_TOKEN_MISSING
        });
    }
}

export function authorizeModule(module: string, action: string) {
    return async (req: Request | any, res: Response, next: NextFunction) => {
        try {
            if (!req.user) {
                return helper.controllerResult({
                    req,
                    res,
                    result: 'invalid',
                    message: APP_MESSAGES.UNAUTHORIZED
                });
            }
            const user: UserModel = await UserService.getById(req.user.id, {include: [{model: 'role'}]});
            if (!user || !user.role) {
                return helper.controllerResult({
                    req,
                    res,
                    result: 'invalid',
                    message: APP_MESSAGES.UNAUTHORIZED
                });
            }

            const role = user.role as RoleModel;
            if (role.name === 'SuperAdmin' || role.name === 'User' || role.name === 'Verifier') {
                next();
                return;
            }
            const permissions = role.permissions! as PermissionModel[];

            // Check if any of the permissions allow the action on the module
            const hasPermission = permissions.some((permission) => {
                return permission.module === module && (permission.actions || []).includes(action);
            });

            if (!hasPermission) {
                return helper.controllerResult({
                    req,
                    res,
                    result: 'invalid',
                    message: APP_MESSAGES.UNAUTHORIZED_MODULE
                });
            }
            next();
        } catch (error) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.UNAUTHORIZED_MODULE
            });
        }
    };
}
