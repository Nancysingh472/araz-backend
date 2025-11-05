import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.createTable('notifications', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            title: {type: Sequelize.STRING, allowNull: false},
            description: {type: Sequelize.TEXT, allowNull: false},
            type: {
                type: Sequelize.ENUM('important', 'normal'),
                defaultValue: 'normal',
                allowNull: false
            },
            userId: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'users', key: 'id'},
                onUpdate: 'no action',
                onDelete: 'no action'
            },
            isRead: {type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false},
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
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.dropTable('notifications', {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

export = {up, down}
