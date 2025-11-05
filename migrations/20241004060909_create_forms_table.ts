import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.createTable('forms', {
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
            sub_category_id: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'subcategories', key: 'id'},
                onUpdate: 'no action',
                onDelete: 'no action'
            },
            child_category_id: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'childcategories', key: 'id'},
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
        await context.addIndex('forms', ['name'], {transaction: t});
        await context.addIndex('forms', ['category_id'], {transaction: t});
        await context.addIndex('forms', ['name', 'category_id'], {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.dropTable('forms', {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

export = {up, down}