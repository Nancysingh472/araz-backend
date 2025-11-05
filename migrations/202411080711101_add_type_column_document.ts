import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.addColumn('documents', 'type', {
            type: Sequelize.ENUM('form', 'istershaad', 'manzoori'),
            defaultValue: 'form',
            allowNull: false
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
