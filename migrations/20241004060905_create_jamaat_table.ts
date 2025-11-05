import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.createTable('jamaat', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            name: {type: Sequelize.STRING, allowNull: false},
            enabled: {type: Sequelize.BOOLEAN, defaultValue: false},
            jamiat_id: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {
                    model: 'jamiat',
                    key: 'id'
                },
                onDelete: 'no action',
                onUpdate: 'no action',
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
        await context.addIndex('jamaat', ['name'], {transaction: t});
        await context.addIndex('jamaat', ['jamiat_id'], {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.dropTable('jamaat', {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

export = {up, down}