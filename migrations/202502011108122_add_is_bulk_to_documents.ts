import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.addColumn('documents', 'is_bulk', {
            type: Sequelize.BOOLEAN, allowNull: true, defaultValue: false,
        }, {
            transaction: t
        });
        await context.bulkInsert('documents', [{
            name: 'Bulk doc',
            enabled: true,
            category_id: 1,
            sub_category_id: 1,
            child_category_id: 1,
            content: '',
            signature: 'BULK_SIG',
            type: 'form',
            is_bulk: true,
        }], {transaction: t})
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {

}

export = {up, down}
