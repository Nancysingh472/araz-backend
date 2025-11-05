import * as Sequelize from "sequelize";
import {SequelizeStorage, Umzug, UmzugOptions} from "umzug";
import path from "node:path";

class DB {
    instance: Sequelize.Sequelize | null = null;
    orgClass: any = null;

    constructor() {
        this.init();
    }

    init = () => {
        const dbOptions: Sequelize.Options = {
            dialect: 'mysql',
            pool: {
                max: 100,
                min: 5,
                acquire: 3000,
                idle: 5000,
            },
            retry: {
                match: [/Deadlock/i, Sequelize.ConnectionError], // Retry on connection errors
                max: 1, // Maximum retry 3 times
                backoffBase: 1000, // Initial backoff duration in ms. Default: 100,
                backoffExponent: 1.5, // Exponent to increase backoff each try. Default: 1.1
            },
            dialectOptions: {
                charset: 'utf8mb4',
                timezone: '+00:00',
            },
            host: process.env.DB_HOST,
            port: parseInt(process.env.DB_PORT!),
            hooks: {
                beforeDestroy: async (instance, options) => {
                },
                beforeUpdate: async (instance, options) => {
                },
                beforeCreate: async (instance, options) => {
                },
                afterUpdate: async (instance, options) => {
                },
                afterSave: async (instance, options) => {
                }
            }
        }

        this.instance = new Sequelize.Sequelize(
            process.env.DB_NAME!,
            process.env.DB_USERNAME!,
            process.env.DB_PASSWORD!,
            dbOptions
        )

        // this.instance.authenticate();
        this.orgClass = Sequelize;
    }

    getInstance = () => this.instance;

    getClass = () => this.orgClass;

    authenticateDB = async (successCallback: any) => {
        try {
            if (!this.instance) {
                return;
            }
            await this.instance.authenticate();
            await this.migrate(!!process.env.DB_MIGRATE)
            // this.successfulDBStart(successCallback);
        } catch (err) {
            this.errorDBStart(err);
        }
    }

    successfulDBStart = (successCallback: any = null) => {
        if (successCallback) successCallback();
        console.info('Connection to the database has been established successfully')
    };

    errorDBStart = (err: any) => (
        console.error('Unable to connect to the database:', err)
    );

    isError = (v: any) => {
        return v instanceof Sequelize.ValidationError;
    }

    startMigrateTrue = async () => {
        let options: UmzugOptions = {
            migrations: {
                glob: 'migrations/*.ts',
            },
            context: this.instance!.getQueryInterface() as any,
            storage: new SequelizeStorage({
                sequelize: this.getInstance()!,
                tableName: 'sequelize_migrations'
            }),
            logger: console
        };
        const umzug = new Umzug(options);

        try {
            await umzug.up();
            this.successfulDBStart();
        } catch (err) {
            this.errorDBStart(err);
        }
    };

    startMigrateFalse = async () => {
        try {
            this.successfulDBStart();
        } catch (err) {
            this.errorDBStart(err);
        }
    };

    migrate = async (migrate: boolean = true) => {
        try {
            // await authenticateDB();
            if (migrate) {
                return this.startMigrateTrue();
            }

            return this.startMigrateFalse();
        } catch (err) {
            return this.errorDBStart(err);
        }
    };
}

export const DBService = new DB();
