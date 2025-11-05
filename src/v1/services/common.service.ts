import {DbGetOptions, DbSaveOptions, Include} from "../../utils";
import {DBService} from "../../connections";
import {ModelMapping} from "../../models";

class Service {
    public async getById(model: any, id: string, options: DbGetOptions, field: string | null = null) {
        if (!options) options = {};
        options.singleResult = true;
        return await this.list(model, {id}, options, field);
    }

    public async getOne(model: any, params: any, options: DbGetOptions, fields: string | null = null) {
        if (!options) options = {};
        options.singleResult = true;
        return await this.list(model, params, options, fields);
    }

    public async getCount(model: any, params: any, options: DbGetOptions) {
        if (!options) options = {};
        return await this.list(model, params, {count: true, ...options});
    }

    private buildInclude(include: Include[]) {
        return include.map(item => {
            let finalBuild: any = {};
            if (item.model) {
                finalBuild.model = ModelMapping[item.model].model
                if (!item.as) {
                    finalBuild.as = ModelMapping[item.model].alias
                } else {
                    finalBuild.as = item.as;
                }
            }
            if (item.where) {
                finalBuild.where = item.where
            }
            if (item.fields) {
                finalBuild.attributes = item.fields
            }
            if (item.include) {
                finalBuild.include = this.buildInclude(item.include);
            }
            return finalBuild;
        });
    }

    public async list(model: any, params: any, options: DbGetOptions, fields: string | null = null) {
        if (!options) options = {};
        let {
            count,
            singleResult,
            transaction,
            sort,
            include,
            paging,
            raw,
            toJson = true,
            scope
        } = options;
        let extra: any = {};
        if (transaction) {
            extra.transaction = transaction;
        }
        if (paging) {
            extra.offset = (paging.page! * paging.limit!);
            extra.limit = paging.limit;
        }
        if (sort) {
            extra.order = sort;
        }
        if (raw) {
            extra.raw = raw;
        }
        if (include) {
            extra.include = this.buildInclude(include);
        }
        if (fields) {
            extra.attributes = fields.split(' ');
        }
        if (params) {
            extra.where = params;
        }
        if (scope && scope.length > 0) {
            model = model.scope(scope)
        }
        let result = null;
        if (singleResult) {
            result = await model.findOne({...extra});
        } else if (count) {
            result = await model.count({...extra});
        } else {
            result = await model.findAll({...extra});
        }
        if (toJson && !count) {
            if (result) {
                if (Array.isArray(result)) {
                    return result.map((res: any) => res.toJSON());
                }
                return result.toJSON();
            }
            return result
        }
        return result;
    }

    public async save(model: any, filter: any, updatedFields: any, options: DbSaveOptions) {
        if (!options) options = {};
        let {
            transaction, include, updateMany, autoCommit = true
        } = options;
        let extra: any = {};
        if (transaction) {
            extra.transaction = options.transaction;
        } else {
            transaction = extra.transaction = await DBService.getInstance()!.transaction();
        }
        if (include) {
            extra.include = this.buildInclude(include);
        }
        let item, result;
        if (filter && !updateMany) {
            item = await this.getOne(model, filter, {...extra, include, toJson: false});
        }

        try {
            if (updateMany) {
                extra.where = filter;
                result = await model.update(updatedFields, {...extra});
            } else if (filter) {
                item.set(updatedFields);
                result = await item.save({...extra});
            } else {
                result = await model.create(updatedFields, {...extra});
            }
            if (transaction && autoCommit) await transaction.commit();
        } catch (e) {
            if (transaction && autoCommit) await transaction.rollback();
            throw e;
        }
        if (updateMany) return result;
        return result.toJSON();
    }

    public async destroy(model: any, params: any) {
        let result, transaction;
        let extra: any = {individualHooks: true};
        transaction = extra.transaction = await DBService.getInstance()!.transaction();
        try {
            result = await model.destroy({
                where: params, ...extra
            })
            if (transaction) await transaction.commit();
        } catch (e) {
            if (transaction) await transaction.rollback();
            throw e;
        }
        return result;
    }
}

export const CommonService = new Service();
