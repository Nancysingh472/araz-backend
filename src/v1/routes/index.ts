import {authRoutes} from "./auth";
import {categoryRoutes} from "./category";
import {subCategoryRoutes} from "./sub-category";
import {Express} from "express";
import {childCategoryRoutes} from "./child-category";
import {jamiatRoutes} from "./jamiat";
import {jamaatRoutes} from "./jamaat";
import {businessTypeRoutes} from "./business-type";
import {formsRoutes} from "./forms";
import {formQuestionsRoutes} from "./formQuestion";
import {documentsRoutes} from "./documents";
import {uploadsRoutes} from "./uploads";
import {razaRequestRoutes} from "./razaRequests";
import {profileRoutes} from "./profile";
import {razaCommentRoutes} from "./razaComment";
import {supportRoutes} from "./support";
import {supportCommentRoutes} from "./supportComment";
import {jawabMasterRoutes} from "./jawab-master";
import {staffRoutes} from "./staff";
import {notificationMasterRoutes} from "./notification-master";
import {notificationRoutes} from "./notification";
import {dashboardRequestRoutes} from "./dashboard";
import {userRoutes} from "./user";

export const v1Routes = (app: Express): void => {
    app.use('/v1/auth', authRoutes)
    app.use('/v1/category', categoryRoutes)
    app.use('/v1/sub-category', subCategoryRoutes)
    app.use('/v1/child-category', childCategoryRoutes)
    app.use('/v1/jamiat', jamiatRoutes)
    app.use('/v1/jamaat', jamaatRoutes)
    app.use('/v1/business-types', businessTypeRoutes)
    app.use('/v1/forms', formsRoutes)
    app.use('/v1/form-questions', formQuestionsRoutes)
    app.use('/v1/documents', documentsRoutes)
    app.use('/v1/uploads', uploadsRoutes)
    app.use('/v1/raza-request', razaRequestRoutes)
    app.use('/v1/profile', profileRoutes)
    app.use('/v1/raza-comments', razaCommentRoutes)
    app.use('/v1/support', supportRoutes)
    app.use('/v1/support-comments', supportCommentRoutes)
    app.use('/v1/jawab-master', jawabMasterRoutes)
    app.use('/v1/staff', staffRoutes)
    app.use('/v1/notification-master', notificationMasterRoutes)
    app.use('/v1/notification', notificationRoutes)
    app.use('/v1/dashboard', dashboardRequestRoutes)
    app.use('/v1/user', userRoutes)
};
