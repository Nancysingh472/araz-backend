import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.addColumn('razarequests', 'category_id', {
            type: Sequelize.INTEGER, allowNull: false,
            references: {model: 'categories', key: 'id'},
            onUpdate: 'no action',
            onDelete: 'no action'
        }, {
            transaction: t
        });
        await context.addColumn('razarequests', 'sub_category_id', {
            type: Sequelize.INTEGER, allowNull: false,
            references: {model: 'subcategories', key: 'id'},
            onUpdate: 'no action',
            onDelete: 'no action'
        }, {
            transaction: t
        });
        await context.addColumn('razarequests', 'child_category_id', {
            type: Sequelize.INTEGER, allowNull: false,
            references: {model: 'childcategories', key: 'id'},
            onUpdate: 'no action',
            onDelete: 'no action'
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
