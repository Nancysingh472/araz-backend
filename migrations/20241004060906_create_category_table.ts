import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.createTable('categories', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            name: {type: Sequelize.STRING, allowNull: false},
            enabled: {type: Sequelize.BOOLEAN, defaultValue: false},
            jamiat_id: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'jamiat', key: 'id'},
                onUpdate: 'no action',
                onDelete: 'no action'
            },
            jamaat_id: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'jamaat', key: 'id'},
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
        await context.addIndex('categories', ['name'], {transaction: t});
        await context.addIndex('categories', ['jamiat_id'], {transaction: t});
        await context.addIndex('categories', ['jamaat_id'], {transaction: t});
        await context.addIndex('categories', ['name', 'jamaat_id', 'jamiat_id'], {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.dropTable('categories', {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

export = {up, down}