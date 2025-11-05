import * as Sequelize from "sequelize";

async function up({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.createTable('users', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            firstName: {
                type: Sequelize.STRING,
            },
            lastName: {
                type: Sequelize.STRING,
            },
            email: {
                type: Sequelize.STRING,
                allowNull: false
            },
            phone: {
                type: Sequelize.STRING,
            },
            password: {
                type: Sequelize.STRING,
            },
            role_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {model: 'roles', key: 'id'},
                onDelete: 'no action',
                onUpdate: 'no action',
            },
            userName: {
                type: Sequelize.STRING,
                allowNull: false
            },
            emailVerified: {
                type: Sequelize.BOOLEAN,
            },
            isActive: {
                type: Sequelize.BOOLEAN,
            },
            accountActive: {
                type: Sequelize.BOOLEAN,
                defaultValue: true
            },
            otp: {
                type: Sequelize.STRING
            },
            otpExpires: {
                type: Sequelize.DATE
            },
            profileImage: {
                type: Sequelize.STRING
            },
            resetToken: {
                type: Sequelize.STRING
            },
            loginAttempts: {
                type: Sequelize.INTEGER,
                defaultValue: 0
            },
            loginAttemptsLockout: {
                type: Sequelize.DATE,
            },
            sessions: {
                type: Sequelize.TEXT,
            },
            deviceId: {
                type: Sequelize.STRING,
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
            transaction: t

        });
        await context.addIndex('users', ['email'], {transaction: t, unique: true});
        await context.addIndex('users', ['createdAt'], {transaction: t});
        await context.addIndex('users', ['userName'], {transaction: t, unique: true});

        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}

async function down({context}: { context: Sequelize.QueryInterface }) {
    let t = await context.sequelize.transaction();
    try {
        await context.dropTable('users', {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        throw e;
    }
}
export = {up, down}