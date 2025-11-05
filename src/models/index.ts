import {User} from './users'
import {Category} from './category'
import {Role} from './roles'
import {SubCategory} from './sub-category'
import {BusinessTypes} from './business-types'
import {ChildCategory} from './child-category'
import {Jamaat} from './jamaat'
import {Jamiat} from './jamait'
import {Forms} from './forms'
import {FormQuestions} from './form-questions'
import {Documents} from './documents'
import {RazaRequests} from './raza-requests'
import {RazaRequestDetails} from './raza-requests-details'
import {RazaComments} from './raza-comment'
import {Support} from './support'
import {SupportComments} from './support-comment'
import {JawabMaster} from './jawab-master'
import {RazaJawab} from './raza-jawab'
import {NotificationMaster} from './notification_master'
import {Notifications} from './notifications'
import {RazaRequestDocuments} from './raza-requests-documents'

User.belongsTo(Role, {foreignKey: 'role_id', as: 'role'});
User.hasMany(RazaRequests, {foreignKey: 'user_id', as: 'requests'});

Category.belongsTo(Jamiat, {foreignKey: 'jamiat_id', as: 'jamiat'});
Category.belongsTo(Jamaat, {foreignKey: 'jamaat_id', as: 'jamaat'});

SubCategory.belongsTo(Category, {foreignKey: 'category_id', as: 'categoryId'});

ChildCategory.belongsTo(SubCategory, {foreignKey: 'sub_category_id', as: 'subCategoryId'});

Jamaat.belongsTo(Jamiat, {foreignKey: 'jamiat_id', as: 'jamiat'});

Forms.belongsTo(Category, {foreignKey: 'category_id', as: 'categoryId'});
Forms.belongsTo(SubCategory, {foreignKey: 'sub_category_id', as: 'subCategoryId'});
Forms.belongsTo(ChildCategory, {foreignKey: 'child_category_id', as: 'childCategoryId'});
Forms.hasMany(FormQuestions, {foreignKey: 'form_id', as: 'questions'});

FormQuestions.belongsTo(Forms, {foreignKey: 'form_id', as: 'formId'});

Documents.belongsTo(Category, {foreignKey: 'category_id', as: 'categoryId'});
Documents.belongsTo(SubCategory, {foreignKey: 'sub_category_id', as: 'subCategoryId'});
Documents.belongsTo(ChildCategory, {foreignKey: 'child_category_id', as: 'childCategoryId'});

RazaRequests.belongsTo(Forms, {foreignKey: 'form_id', as: 'formId'});
RazaRequests.belongsTo(User, {foreignKey: 'user_id', as: 'user'});
RazaRequests.hasMany(RazaRequestDetails, {foreignKey: 'raza_request_id', as: 'razaRequestDetails'});
RazaRequests.hasMany(RazaComments, {foreignKey: 'raza_request_id', as: 'razaComments'});
RazaRequests.hasMany(RazaJawab, {foreignKey: 'raza_request_id', as: 'jawabs'});
RazaRequests.belongsTo(Category, {foreignKey: 'category_id', as: 'categoryId'});
RazaRequests.belongsTo(SubCategory, {foreignKey: 'sub_category_id', as: 'subCategoryId'});
RazaRequests.hasMany(RazaRequestDocuments, {foreignKey: 'raza_request_id', as: 'razaRequestDocuments'});

RazaComments.belongsTo(User, {foreignKey: 'commented_by', as: 'user'});

Support.belongsTo(User, {foreignKey: 'created_by', as: 'createdBy'});
Support.hasMany(SupportComments, {foreignKey: 'support_id', as: 'supportComments'});

SupportComments.belongsTo(User, {foreignKey: 'commented_by', as: 'commentedBy'});

RazaJawab.belongsTo(JawabMaster, {foreignKey: 'jawab', as: 'razaJawab'});

export {
    User,
    Category,
    Role,
    SubCategory,
    BusinessTypes,
    ChildCategory,
    Jamaat,
    Jamiat,
    Forms,
    FormQuestions,
    Documents,
    RazaRequests,
    RazaRequestDetails,
    RazaComments, SupportComments, Support,
    JawabMaster, RazaJawab, NotificationMaster, Notifications, RazaRequestDocuments
}
export const ModelMapping: any = {
    user: {model: User, alias: 'user'},
    category: {model: Category, alias: 'categoryId'},
    role: {model: Role, alias: 'role'},
    subCategory: {model: SubCategory, alias: 'subCategoryId'},
    businessType: {model: BusinessTypes, alias: 'businessTypeId'},
    childCategory: {model: ChildCategory, alias: 'childCategoryId'},
    jamaat: {model: Jamaat, alias: 'jamaat'},
    jamiat: {model: Jamiat, alias: 'jamiat'},
    forms: {model: Forms, alias: 'formId'},
    formQuestions: {model: FormQuestions, alias: 'questions'},
    documents: {model: Documents, alias: 'documentId'},
    razaRequest: {model: RazaRequests, alias: 'razaRequest'},
    razaRequestDetails: {model: RazaRequestDetails, alias: 'razaRequestDetails'},
    razaComments: {model: RazaComments, alias: 'razaComments'},
    support: {model: Support, alias: 'support'},
    supportComments: {model: SupportComments, alias: 'supportComments'},
    jawab: {model: JawabMaster, alias: 'razaJawab'},
    razaJawab: {model: RazaJawab, alias: 'jawabs'},
    notificationMaster: {model: NotificationMaster, alias: 'notificationMaster'},
    notifications: {model: Notifications, alias: 'notifications'},
    razaRequestDocuments: {model: RazaRequestDocuments, alias: 'razaRequestDocuments'},
}

