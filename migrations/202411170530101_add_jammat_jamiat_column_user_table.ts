import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.addColumn('users', 'jamiat_id', {
            type: Sequelize.INTEGER, allowNull: true,
            references: {model: 'jamiat', key: 'id'},
            onUpdate: 'no action',
            onDelete: 'no action'
        }, {
            transaction: t
        });
        await context.addColumn('users', 'jamaat_id', {
            type: Sequelize.INTEGER, allowNull: true,
            references: {model: 'jamaat', key: 'id'},
            onUpdate: 'no action',
            onDelete: 'no action'
        }, {
            transaction: t
        });
        await context.addColumn('users', 'its_id', {
            type: Sequelize.STRING
        }, {
            transaction: t
        });
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {

}

export = {up, down}
