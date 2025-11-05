import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.createTable('razarequests', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            form_id: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'forms', key: 'id'},
                onUpdate: 'no action',
                onDelete: 'no action'
            },
            user_id: {
                type: Sequelize.INTEGER, allowNull: false,
                references: {model: 'users', key: 'id'},
                onUpdate: 'no action',
                onDelete: 'no action'
            },
            status: {
                type: Sequelize.ENUM('pending', 'rejected', 'progress', 'completed'),
                defaultValue: 'pending',
                allowNull: false
            },
            its_id: {type: Sequelize.STRING, allowNull: false},
            contact: {type: Sequelize.STRING, allowNull: false},
            questionAnswers: {type: Sequelize.JSON, allowNull: false},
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
        await context.addIndex('razarequests', ['form_id'], {transaction: t});
        await context.addIndex('razarequests', ['user_id'], {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.dropTable('razarequests', {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

export = {up, down}