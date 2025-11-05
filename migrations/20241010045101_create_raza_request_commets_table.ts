import * as Sequelize from "sequelize";
import {DBService} from "../src/connections";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.createTable('razacomments', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            raza_request_id: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'razarequests', key: 'id'},
                onUpdate: 'no action',
                onDelete: 'no action'
            },
            comment: {type: DBService.getClass().TEXT},
            commented_by: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'users', key: 'id'},
                onUpdate: 'no action',
                onDelete: 'no action'
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: context.sequelize.literal('CURRENT_TIMESTAMP')
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: context.sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
            deletedAt: {
                type: Sequelize.DATE
            }
        }, {
            transaction: t,
        });
        await context.addIndex('razacomments', ['raza_request_id'], {transaction: t});
        await context.addIndex('razacomments', ['commented_by'], {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.dropTable('razacomments', {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

export = {up, down}
