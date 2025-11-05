import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.changeColumn('razarequests', 'status', {
            type: Sequelize.ENUM('pending', 'rejected', 'progress', 'completed', 'draft', 'verification', 'verification_complete', 'generated'),
            defaultValue: 'pending',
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
