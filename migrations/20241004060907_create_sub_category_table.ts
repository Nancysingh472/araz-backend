import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.createTable('subcategories', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            name: {type: Sequelize.STRING, allowNull: false},
            enabled: {type: Sequelize.BOOLEAN, defaultValue: false},
            category_id: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'categories', key: 'id'},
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
        await context.addIndex('subcategories', ['name'], {transaction: t});
        await context.addIndex('subcategories', ['category_id'], {transaction: t});
        await context.addIndex('subcategories', ['name', 'category_id'], {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.dropTable('subcategories', {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

export = {up, down}