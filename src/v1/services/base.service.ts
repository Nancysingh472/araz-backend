import {DbGetOptions, DbSaveOptions} from "../../utils";
import {CommonService} from "./common.service";
import {DBService} from "../../connections";

export class BaseService {
    private readonly dbModel: any;

    constructor(model: any) {
        this.dbModel = model;
    }

    getModel() {
        return this.dbModel;
    }

    async getById(id: string, options: DbGetOptions = {}, field: string | null = null) {
        return await CommonService.getById(this.dbModel, id, options, field);
    }

    public async getData(params: any, options: DbGetOptions = {}, field: string | null = null) {
        return await CommonService.list(this.dbModel, params, options, field);
    }

    async getCount(params: any, options: DbGetOptions = {}) {
        return await CommonService.getCount(this.dbModel, params, options);
    }

    async getOne(params: any, options: DbGetOptions = {}, field: string | null = null) {
        return await CommonService.getOne(this.dbModel, params, options, field);
    }

    async createData(updateData: any, options: DbSaveOptions = {}) {
        return await CommonService.save(this.dbModel, null, updateData, options);
    }

    async updateData(params: any, updateFields: any, options: DbSaveOptions = {}) {
        return await CommonService.save(this.dbModel, params, updateFields, options);
    }

    async deleteData(params: any) {
        return await CommonService.destroy(this.dbModel, params);
    }

    async existsByName(name: string) {
        return this.getOne({
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${name}%`)
                }
            )
        });
    }

    async existsById(value: string) {
        return this.getById(value);
    }
}