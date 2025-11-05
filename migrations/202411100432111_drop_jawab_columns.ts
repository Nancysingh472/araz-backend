import * as Sequelize from "sequelize";
import {DBService} from "../src/connections";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.removeColumn('razarequests', 'jawab_answers', {
            transaction: t
        });
        await context.removeColumn('razarequests', 'jawab_recommanded_service', {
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
