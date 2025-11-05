import {JwtPayload} from "jsonwebtoken";

export type DbGetOptions = {
    count?: boolean,
    singleResult?: boolean,
    sort?: string[][],
    paging?: {
        limit?: number,
        page?: number
    },
    raw?: boolean,
    limit?: number,
    transaction?: any,
    fields?: string[],
    include?: Include[]
    toJson?: boolean,
    scope?: string[]
}

export type Include = {
    model: any,
    as?: string,
    where?: any,
    fields?: string[],
    include?: Include[],
}

export type DbSaveOptions = {
    transaction?: any,
    include?: Include[]
    updateMany?: boolean
    autoCommit?: boolean
}

export interface JWTPayload extends JwtPayload {
    id?: number
    role?: string
}

export type PermissionModel = {
    module?: string,
    actions?: string[],
}

export type RoleModel = {
    id?: number
    name?: string,
    permissions?: string | PermissionModel[],
    createdAt?: Date,
    updatedAt?: Date,
}

export type CategoryModel = {
    id?: number
    name?: string,
    enabled?: boolean,
    createdAt?: Date,
    updatedAt?: Date,
    jamiat_id?: JamiatModel | number,
    jamaat_id?: JamaatModel | number,
}

export type SubCategoryModel = {
    id?: number
    name?: string,
    enabled?: boolean,
    category_id?: CategoryModel | number,
    createdAt?: Date,
    updatedAt?: Date
}

export type ChildCategoryModel = {
    id?: number
    name?: string,
    enabled?: boolean,
    sub_category_id?: SubCategoryModel | number,
    createdAt?: Date,
    updatedAt?: Date
}

export type JamiatModel = {
    id?: number
    name?: string,
    enabled?: boolean,
    createdAt?: Date,
    updatedAt?: Date,
}

export type BusinessTypesModel = {
    id?: number
    name?: string,
    enabled?: boolean,
    createdAt?: Date,
    updatedAt?: Date,
}

export type JamaatModel = {
    id?: number
    name?: string,
    enabled?: boolean,
    jamiat_id?: JamiatModel | number,
    createdAt?: Date,
    updatedAt?: Date,
}

export type S3UploadParams = {
    Bucket: string
    Key: string
    Expires?: number
    ContentType?: string
    CacheControl?: string
}

export type FormsModel = {
    id?: number
    name?: string,
    enabled?: boolean,
    category_id?: CategoryModel | number,
    sub_category_id?: SubCategoryModel | number,
    child_category_id?: ChildCategoryModel | number,
    questions?: FormQuestions[] | number[]
    createdAt?: Date,
    updatedAt?: Date,
}

export type RazaRequest = {
    id?: number
    category_id?: CategoryModel | number,
    form_id?: FormsModel | number,
    user_id?: UserModel | number,
    its_id?: string,
    contact?: string,
    razaRequestDetails?: RazaRequestDetails[],
    sub_category_id?: SubCategoryModel | number,
    child_category_id?: ChildCategoryModel | number,
    status?: string,
    rejectReason?: string,
    createdAt?: Date,
    updatedAt?: Date,
    jawab_answers?: string,
    jawab_recommanded_service?: string,
    jawab_additional?: string,
}

export type RazaRequestDetails = {
    id?: number
    raza_request_id?: RazaRequest | number,
    question_id?: FormQuestions | number,
    question?: string,
    questionType?: string,
    answer?: string
    createdAt?: Date,
    updatedAt?: Date,
}

export type RazaCommentsModel = {
    id?: number
    raza_request_id?: RazaRequest | number,
    comment?: string,
    commented_by?: number | UserModel,
    createdAt?: Date,
    updatedAt?: Date,
}

export type SupportModel = {
    id?: number
    title?: string,
    status?: string,
    created_by?: number | UserModel,
    createdAt?: Date,
    updatedAt?: Date,
}

export type JawabMasterModel = {
    id?: number
    name?: string,
    type?: string,
    cta_title?: string,
    cta_action?: string,
    cta_text?: string,
    created_by?: number | UserModel,
    createdAt?: Date,
    updatedAt?: Date,
}

export type SupportCommentsModel = {
    id?: number
    support_id?: SupportModel | number,
    comment?: string,
    commented_by?: number | UserModel,
    createdAt?: Date,
    updatedAt?: Date,
}

export type DocumentsModel = {
    id?: number
    name?: string,
    headerImage?: string,
    headerImageFileKey?: string,
    footerImage?: string,
    footerImageFileKey?: string,
    watermarkImage?: string,
    watermarkImageFileKey?: string,
    content?: string,
    signature?: string,
    signatureFileKey?: string,
    enabled?: boolean,
    category_id?: CategoryModel | number,
    sub_category_id?: SubCategoryModel | number,
    child_category_id?: ChildCategoryModel | number,
    createdAt?: Date,
    updatedAt?: Date,
    type?: string,
}

export type RazaRequestDocumentsModel = {
    id?: number
    name?: string
    raza_request_id?: number
    headerImage?: string,
    headerImageFileKey?: string,
    footerImage?: string,
    footerImageFileKey?: string,
    watermarkImage?: string,
    watermarkImageFileKey?: string,
    content?: string,
    signature?: string,
    signatureFileKey?: string,
    createdAt?: Date,
    updatedAt?: Date,
    type?: string,
}


export type FormQuestions = {
    id?: number
    form_id?: FormsModel | number,
    question?: string,
    questionType?: string,
    questionOptions?: {
        questionType: string,
        values: string[]
    }[],
    createdAt?: Date,
    updatedAt?: Date,
}

export type UserModel = {
    id?: number
    firstName?: string
    lastName?: string
    email?: string
    phone?: string
    password?: string
    role_id?: RoleModel | number,
    role?: RoleModel | number,
    userName?: string
    emailVerified?: boolean
    isActive?: boolean
    accountActive?: boolean
    otp?: string
    otpExpires?: Date
    profileImage?: string | null,
    token?: string,
    refresh_token?: string
    loginAttempts?: number
    loginAttemptsLockout?: Date
    sessions?: string
    deviceId?: string
    deletedAt?: Date,
    jamiat_id?: number | JamiatModel,
    jamaat_id?: number | JamaatModel,
    its_id?: string
}

export type NotificationMasterModel = {
    id?: number
    title?: string,
    type?: string,
    description?: string,
    userIds?: string,
    triggers?: string,
    createdAt?: Date,
    updatedAt?: Date,
}

export type NotificationsModel = {
    id?: number
    title?: string,
    type?: string,
    description?: string,
    userId?: number | UserModel,
    isRead?: boolean,
    createdAt?: Date,
    updatedAt?: Date,
}
