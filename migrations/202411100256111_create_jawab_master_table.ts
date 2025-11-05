import * as Sequelize from "sequelize";
import {DBService} from "../src/connections";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.createTable('jawab_master', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            type: {
                type: Sequelize.ENUM('answer', 'service'),
                defaultValue: 'answer',
                allowNull: false
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            cta_title: {
                type: Sequelize.STRING,
                allowNull: true,
                defaultValue: null
            },
            cta_action: {
                type: Sequelize.STRING,
                allowNull: true,
                defaultValue: null
            },
            cta_text: {
                type: Sequelize.TEXT,
                allowNull: true,
                defaultValue: null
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
        await context.addIndex('jawab_master', ['type'], {transaction: t});
        await context.addIndex('jawab_master', ['name'], {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.dropTable('jawab_master', {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

export = {up, down}
