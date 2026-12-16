import { SignOptions } from 'jsonwebtoken';

export interface IAMSettings {
    integrity: [string, string]; // hash of main.js file in production build, second is hash of sandbox.js, third is hash of license.txt
    version: string; // API Maker version // Used to display API Maker version in dashboard.
    serverName: string;
    processTitle: string;
    cpuCount: number;
    port: number;
    wsPort: number;
    envPath: string;
    mongo_db_connection: string;
    logs: Logs;
    redisInternal: RedisInternal;
    docker: Docker;
    passCommunication: string; // it is used to decrypt content sent by FE.
    passJWT: string; // it is used to generate JWT tokens
    passDBEncryptDecrypt: string; // used for encrypt/decrypt of db data.
    importDefaultUsers: string;
    compressThreshold: number;
    bodyLimit: number;
    sandbox: Sandbox;
    defaultCreation: IDefaultCreation;
    cron_job_time_zone: string;
    store_url: string;
    maximum_test_user_count: number;
    jwtOptions: JWTSignOptionsAM;
    feTransferDataValidityInSecondsDefault: number;
    refreshTokenValidForS: number;
    redisExternal: IRedisExternal;
    db: Db;
    uploadedFileCleaningSchedulerCron: string;
    uploadedFileRemoveOlderThanThisTimeInSeconds: number;

    // calculated properties
    allowedOriginsMap: Map<string, boolean>;
}

export type IAMSettings_P = Partial<IAMSettings>;

// export type JWTSignOptionsAM = (Omit<SignOptions, 'expiresIn'>) & { expiresIn: number };
export type JWTSignOptionsAM = SignOptions & { expiresIn: number; };

export interface Logs {
    enableLogs: boolean;
    mongo_db_connection_logs: string;
    am_process_log_path: string;
    logRemoveSchedulerInterval: string;
    maxLogsCount: number;
}

export interface NodesEntity {
    port: number;
    host: string;
    pass: string;
}

export interface Docker {
    socketPath: string;
    protocol: string;
    host: string;
    port: string;
}

export interface Sandbox {
    imageName: ImageName;
    sandboxReqTimeout: number;
    sandboxCountForAdmin: number;
    sandboxToHostCommunicationMethod: ESandboxToHostCommunicationMethod;
    removeSandboxInactiveSinceMinutes: number;
}

export interface IDefaultCreation {
    apiUserPass: string;
}

export interface ImageName {
    sandboxNode: string;
}

export interface RedisInternal {
    nodes?: NodesEntity[];
    otherRedisClusterOptions?: any;
    redisValueExpireInSeconds: number;
    maxCharsResToCache: number;
}

export interface IRedisExternal {
    nodes?: NodesEntity[];
    otherRedisClusterOptions?: any;
    redisValueExpireInSeconds: number;
    maxCharsResToCache: number;
}

export interface Db {
    common: Common;
    mongo: Mongo;
}

export interface Common {
    start_with_test_data: boolean;
    cleanPoolInMinutes: number;
}

export interface Mongo {
    max_rows_return: number;
    default_port: number;
    admin_db_name: string;
    default_id: string;
    default_first_collection_name: string;
}

export enum EIAMSettings {
    'am.port' = 'am.port',
    'am.serverName' = 'am.serverName',
    'am.wsPort' = 'am.wsPort',
}

export enum EEnv {
    uniqueServerId = 'uniqueServerId',
    workerId = 'workerId',
    isMaster = 'isMaster',
    uniqueProcessId = 'uniqueProcessId',
    cpuCount = 'cpuCount',
    envPath = 'envPath', // path of .env file

    // PACKAGE_JSON = 'PACKAGE_JSON',
    // RUN_COMMAND = 'RUN_COMMAND',
    HOST_IP_ADDRESS_LIST = 'HOST_IP_ADDRESS_LIST',
    TOKEN = 'TOKEN',
    AM_BE_PORT = 'AM_BE_PORT',
    AM_BE_HOST = 'AM_BE_HOST',
    SANDBOX_TO_HOST_COMMUNICATION_METHOD = 'SANDBOX_TO_HOST_COMMUNICATION_METHOD',
    BE_TYPE = 'BE_TYPE',

    // used in store.
    STORE_PORT = 'STORE_PORT', // store backend port
    STORE_CONNECTION_STRING = 'STORE_CONNECTION_STRING', // store mongodb connection string
    STORE_JWT_SECRET = 'STORE_JWT_SECRET',
    STORE_COMMUNICATION_SECRET = 'STORE_COMMUNICATION_SECRET',
    STORE_DB_ENCRYPT_DECRYPT_SECRET = 'STORE_DB_ENCRYPT_DECRYPT_SECRET',
    REFRESH_TOKEN_VALID_FOR_SECONDS = 'REFRESH_TOKEN_VALID_FOR_SECONDS',
    PASS_STORE_COMMUNICATION = 'PASS_STORE_COMMUNICATION', // public store APIs are secured by this token.
    STORE_REDIS_INTERNAL = 'STORE_REDIS_INTERNAL', // Internal redis connection string.
    STORE_IMAGE_UPLOAD_DIRECTORY = 'STORE_IMAGE_UPLOAD_DIRECTORY',
    STORE_IMAGE_DOMAIN = 'STORE_IMAGE_DOMAIN',
    STORE_URLS_HOST = 'STORE_URLS_HOST',
    STORE_EMAIL_SETTINGS_DOMAIN = 'STORE_EMAIL_SETTINGS_DOMAIN',
    STORE_EMAIL_SETTINGS_EMAIL_SENDER = 'STORE_EMAIL_SETTINGS_EMAIL_SENDER',
    // STORE_MAILGUN_API_KEY = 'STORE_MAILGUN_API_KEY',
    STORE_SENDGRID_API_KEY = 'STORE_SENDGRID_API_KEY',

    // used for testing
    ACCESS_TOKEN = 'ACCESS_TOKEN',
}

export enum ESandboxToHostCommunicationMethod {
    API = 'API',
    TCP = 'TCP',
}
