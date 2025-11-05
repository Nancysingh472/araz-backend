import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.createTable('raza_jawab', {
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
            jawab: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'jawab_master', key: 'id'},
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
        await context.addIndex('raza_jawab', ['raza_request_id'], {transaction: t});
        await context.addIndex('raza_jawab', ['jawab'], {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.dropTable('raza_jawab', {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

export = {up, down}
