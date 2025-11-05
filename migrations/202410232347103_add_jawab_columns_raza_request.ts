import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.addColumn('razarequests', 'jawab_answers', {
            type: Sequelize.TEXT,
            allowNull: true,
            defaultValue: null
        }, {
            transaction: t
        });
        await context.addColumn('razarequests', 'jawab_recommanded_service', {
            type: Sequelize.STRING,
            allowNull: true,
            defaultValue: null
        }, {
            transaction: t
        });
        await context.addColumn('razarequests', 'jawab_additional', {
            type: Sequelize.TEXT,
            allowNull: true,
            defaultValue: null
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
