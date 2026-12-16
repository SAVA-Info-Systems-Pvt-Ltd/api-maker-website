import * as child_process from 'child_process';
import * as crypto from 'crypto';
import * as colors from 'colors-cli';
import * as fs from 'fs';
import Redis, { Cluster, ClusterOptions } from 'ioredis';
import * as JSON5 from 'json5';
import * as loading from 'loading-cli';
import * as moment from 'moment-timezone';
import * as mongodb from 'mongodb';
import * as os from 'os';
import * as path from 'path';
import * as SetEnvInFrontend from './utils/SetEnvInFrontend';

const { NumberPrompt, Input, BooleanPrompt } = require('enquirer');
const globalData = {
    appRoot: '/root/projects/sava_api_maker',
};
const args: IArgs = require('args-parser')(process.argv);
const isDefaultInstallation = args.default = !!args.default;
// The license key is given with --license_key=YOUR_KEY. --extLicenseKey=YOUR_KEY of older docs and scripts still works :
// both end up in args.extLicenseKey, which the installer reads.
args.extLicenseKey = readLicenseKeyArg(args.license_key ?? args.extLicenseKey);

/**
 * The license key given on the command line, as text. args-parser turns a key made only of digits into a number, and a
 * flag without a value into true. Empty when no key is given.
 */
function readLicenseKeyArg(value: string | number | boolean | undefined): string {
    if (value === true || (value !== undefined && value !== false && String(value).trim() === '')) {
        console.log(`❌  Please give the license key as --license_key=YOUR_KEY`);
        process.exit(1);
    }
    return value === undefined || value === false ? '' : String(value).trim();
}

const DEFAULT_BE_PORT: number = 38246;
const DEFAULT_WS_PORT: number = 38245;
const DEFAULT_FE_PORT: number = 4626;

const DEFAULT_MONGO_PORT: number = 38248;
const DEFAULT_MONGO_USER: string = 'api_maker_user';
// MongoDB 8.0.37 and newer start on the kernels of Ubuntu 26.04 (Linux 7.0) that have the fix of the kernel (older ones
// stop on every Ubuntu 7.0 kernel, or have no check and can crash on the others); 8.0.38 is the first of them on Docker
// Hub. The installer of v4 (public/v4/install.sh) installs the same.
const DEFAULT_MONGO_VERSION: string = '8.0.38';
const DEFAULT_REDIS_PORT: number = 7479;
const MONGODB_CONTAINER_NAME = 'mongodb_api_maker';
const REDIS_CONTAINER_NAME = 'redis_api_maker';

// systemd runs API Maker : it starts it when the server boots, and again whenever it stops.
const SERVICE_BE = 'api_maker_be';
const SERVICE_FE = 'api_maker_fe'; // The admin panel, only when Caddy does not serve it.
const SERVICE_LOGROTATE = 'api_maker_logrotate'; // Rotates the log of API Maker, run by a timer of the same name.
const SYSTEMD_DIR = '/etc/systemd/system';
// What PM2 calls API Maker and its admin panel, on a server installed before systemd ran them.
const PM2_PROCESSES = ['api_maker_be', 'api_maker_fe'];

class InstallFromWeb {
    load: loading.Loading;
    characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_0123456789';
    HOME: string; // ex : /root
    NODE_HOME: string; // /root/.volta/tools/image/node/22.18.0/bin
    PM2_HOME: string; // /root/.volta/bin : only set on a server where PM2 keeps running API Maker
    systemdVersion: number = 0; // ex : 255
    logrotatePath: string = '/usr/sbin/logrotate';
    swapSize: number = 0;
    isDocker: boolean = false;

    c = { // constants
        oracleVersion: '7.0.1',
        localWebServerVersion: '5.4.0',

        // What systemd runs API Maker with is kept in this folder of ~/config.
        serviceFolder: 'api_maker',
        // The log of API Maker is rotated past this size, and this many rotated logs are kept, compressed.
        logMaxMB: 50,
        logKeep: 10,

        /**
         * uWebSockets.js ships prebuilt native addons only, one per (platform, arch, Node ABI).
         * From v20.53.0 onwards its Linux prebuilds are compiled on Ubuntu 24.04 and therefore
         * need GLIBC_2.38, which Ubuntu 22.04 (glibc 2.35) does not have. On such hosts the
         * WebSocket server never starts:
         *      Error: /lib/x86_64-linux-gnu/libc.so.6: version `GLIBC_2.38' not found
         *             (required by .../node_modules/uWebSockets.js/uws_linux_x64_127.node)
         *
         * v20.52.0 is the newest release whose Linux prebuilds still link against an older glibc
         * (x64 -> 2.35, arm64 -> 2.34, arm -> 2.28) and it carries ABI 115/127/131/137
         * (Node 20/22/23/24). Its public API is a strict subset of the newer releases.
         */
        uWebSocketsMinGlibc: '2.38',
        uWebSocketsFallbackVersion: 'v20.52.0',

        // Falls back to the newest Caddy in the repo when this exact version is unavailable.
        caddyVersion: '2.6.4',

        CaddyfileName: 'Caddyfile',
        CaddyfileBackupFolder: 'bkp_caddyfile',

        envFileName: '.env',
        envBackupFolder: 'bkp_env',

        getLicenseCoreURL: `https://sava.be.apimaker.dev/api/custom-api/admin/am-cloud/license/get-license-core`,

        resetMACAddressOfLicenseURL: `https://sava.be.apimaker.dev/api/custom-api/admin/am-cloud/license/reset-mac-address-of-license`,
    };

    mongo = {
        port: 0,
        username: '',
        password: '',
    };

    redis = {
        port: 0,
        password: '',
    };

    am = {
        port: 0,
        wsPort: 0,
        fePort: 0, // API Maker FE port

        caddyAMPort: 8080,
        caddyAMWSPort: 8081,

        passCommunication: '',
        passJWT: '',
        passDBEncryptDecrypt: '',

        // for secondary server
        secondary: {
            serverName: '',
            connectionStrings: {
                mongodb: '',
                redisInternal: '',
                redisExternal: '',
            },
        },
    };

    config = {
        IP: '',
        installCaddyServer: true,
        installSSL: false,
        is_QA_UAT_PROD_ENV: false,
        keepPM2: false, // A server installed before systemd ran API Maker : PM2 keeps running it when the user says so.
        beHost: '',
        beWSHost: '',
        feHost: '',

        // skip some installations
        oldEnvExists: false,
        installMongo: true,
        installRedis: true,

        // calculated properties from caddyFile
        fullUrlOfBE: '',
        fullUrlOfWS: '',
        fullUrlOfFE: '',
        startAMCommand: '',
        stopAMCommand: '',
        startAMFECommand: '',
        stopAMFECommand: '',
        installType: EInstallationType.PRIMARY,
    };

    envFileD: any = {}; // env file data parsed in JSON.

    os = {
        Ubuntu20: false,
        Ubuntu22: false,
        Ubuntu24: false,
        Ubuntu26: false,
        versionId: '', // ex : 22.04
        glibc: '', // ex : 2.35
    };

    async main() {
        args.version = args.version || 'latest';

        console.time(`🍻 Installation completed in `);
        try {
            this.printInstallationArgs();
            this.registerProcessHooks();
            this.setNonInteractiveAptEnv();
            await this.isPrimaryOrSecondaryServer();

            // Set and validate system
            await this.printFlagsInfo();
            await this.isRootUserProvided();
            await this.setHome();
            await this.setNodeHome();
            await this.isUbuntu();
            await this.setProcessManager();
            await this.setGlibcVersion();
            await this.isAVXSupported();
            await this.isKernelGoodForMongoDB();
            await this.isDiskSizeEnough();

            await this.cleanOldInstallationAndCreateDefaultDirectories();
            await this.downloadAMTarFromNPM();
            await this.npmInstallForAPIMaker();
            await this.ensureUWebSocketsWorks(); // npm just (re)installed it, so check it against this host's glibc.

            await this.loadExistingEnvironments();
            await this.getIPAddressOfServer();
            await this.wantToInstallCaddyServer();
            if (this.config.installCaddyServer) {
                await this.wantToInstallSSL();
            }
            await this.is_QA_UAT_PROD_ENV();
            await this.setSwapPartition();
            await this.createDefaultDirectories();
            await this.isDockerInstalled();

            // Get user inputs in advance
            if (this.config.installType === EInstallationType.PRIMARY) await this.installInPrimaryServer();
            else if (this.config.installType === EInstallationType.SECONDARY) await this.installInSecondaryServer();

            if (args.extLicenseKey) await this.resetMACAddressOfLicense();
            console.timeEnd(`🍻 Installation completed in `);

            await this.cleanTemporaryThings();

            console.log('\n');
            console.log('❤️  Thank you for using API Maker, Enjoy !! ❤️');
            console.log('\n');
            process.exit(0); // Need to exit because one promise of caddy is not done yet.
        } catch (e) {
            console.error(e);
            process.exit(1);
        }
    }

    private async installInPrimaryServer() {
        await this.getSSLHosts(); // IP is used in this
        await this.getMongoInputsFromUser();
        await this.getRedisInputsFromUser();
        await this.getAPIMakerUserInputs();

        // Begin installation
        await this.aptUpdate();
        await this.installMake();
        if (!this.config.keepPM2) await this.installLogrotate();
        await this.installD2DiagramLibrary();
        await this.installDockerIfNotInstalled();
        await this.installFreshMongoDB();
        await this.installFreshRedis();
        // await this.printPostInstallCommands();
        // await this.userExecutedMongoCommand();
        await this.installOracleClient();
        this.calculateURLs();
        const calculatedStrings = await this.calculateMongoAndRedisConnectionStrings();
        await this.writeEnvFileInConfigDirectory(
            'primary',
            calculatedStrings.mongoDBConnectionString,
            calculatedStrings.redisConnectionStringInternal,
            calculatedStrings.redisConnectionStringExternal,
        );
        await this.syncEnvDataInFrontend();

        // Start processes
        await this.startAPIMakerBackendProcess();
        await this.startAPIMakerFrontendProcess();

        // Caddy server & it's file processing.
        if (this.config.installCaddyServer) {
            await this.stopCaddy(true);
            await this.sleep(2000);
            await this.isPort80Free();
            await this.installCaddyIfNotInstalled();
            await this.writeCaddyFile();
            await this.restartCaddy();
        }

        await this.printAPIMakerProcesses();

        // Print section
        this.printAllSetupConfigurations();
        this.printEndpointSummary();
        this.printDefaultUsers();
        this.printStartAndStopCommands();
    }

    private async installInSecondaryServer() {
        await this.getSSLHosts(); // IP is used in this
        await this.getAPIMakerUserInputs();

        // Begin installation
        await this.aptUpdate();
        await this.installMake();
        if (!this.config.keepPM2) await this.installLogrotate();
        await this.installD2DiagramLibrary();
        await this.installDockerIfNotInstalled();
        await this.installOracleClient();
        this.calculateURLs();
        await this.writeEnvFileInConfigDirectory(
            this.am.secondary.serverName,
            this.am.secondary.connectionStrings.mongodb,
            this.am.secondary.connectionStrings.redisInternal,
            this.am.secondary.connectionStrings.redisExternal,
        );

        // Start processes
        await this.startAPIMakerBackendProcess();
        await this.startAPIMakerFrontendProcess();

        // Caddy server & it's file processing.
        if (this.config.installCaddyServer) {
            await this.stopCaddy(true);
            await this.sleep(2000);
            await this.isPort80Free();
            await this.installCaddyIfNotInstalled();
            await this.writeCaddyFile();
            await this.restartCaddy();
        }

        await this.printAPIMakerProcesses();

        // Print section
        this.printAllSetupConfigurations();
        this.printEndpointSummary();
        this.printStartAndStopCommands();
        this.printSecondaryServerAttachInformation();
    }

    registerProcessHooks() {
        // eslint-disable-next-line n/handle-callback-err
        process.on('unhandledRejection', (error: Error, promise) => {
            // console.log('Oh Lord! We forgot to handle a promise rejection here: ', promise);
            // console.log('The error was: ', error);
            // console.log(error);
        });
        // eslint-disable-next-line n/handle-callback-err
        process.on('uncaughtException', function (error, origin) {
            // console.log(error);
        });
    }

    /**
     * Every apt command of this installer runs through child_process.exec, so there is no TTY.
     *
     * - DEBIAN_FRONTEND=noninteractive : dpkg never opens a configuration dialog (ex : "a new
     *   version of /etc/... is available"), which would otherwise wait for an answer forever.
     * - NEEDRESTART_SUSPEND : Ubuntu 22.04 and newer ship "needrestart", which after every
     *   apt-get install pops up the "Which services should be restarted?" / "kernel upgrade"
     *   dialog. Without a TTY that dialog is exactly where an install hangs. Suspending it also
     *   means no service on the server is restarted behind the user's back.
     *
     * Both are plain environment variables inherited by all child processes.
     */
    setNonInteractiveAptEnv() {
        process.env.DEBIAN_FRONTEND = 'noninteractive';
        process.env.NEEDRESTART_SUSPEND = '1';
    }

    async loadExistingEnvironments() {
        const envPath = path.join(this.HOME, 'config', '.env');
        if (fs.existsSync(envPath)) {
            this.config.oldEnvExists = true;
            const dotenv = require('dotenv');
            this.envFileD = dotenv.parse(fs.readFileSync(envPath, { encoding: 'utf8' }));
            console.log(`🔶  Using existing environment variable settings from : ${envPath}`);
        }
    }

    async printFlagsInfo() {
        if (isDefaultInstallation) console.log(`🟦  Default Installation selected`);
    }

    async setHome() {
        this.HOME = (await this.runCommandSilent(`echo $HOME`, '/')).trim();
        console.log(`✅  HOME : ${this.HOME}`);
    }

    printInstallationArgs() {
        console.log(`———— # Setup Arguments ——————————————————————————————————`);
        if (args.default) console.log(`✅  Installation Type : Default`);
        else console.log(`✅  Installation Type : Customized`);
        console.log(`✅  Installing API Maker version : ${args.version}`);

        if (args.extLicenseKey) console.log(`✅  License key provided`);
        console.log(`✅  Mongo Version : ${args.mongoVersion || DEFAULT_MONGO_VERSION}`);
        console.log(`—————————————————————————————————————————————————————————`);
    }

    async cleanOldInstallationAndCreateDefaultDirectories() {
        this.showLoading('Cleanup old setup');
        (await this.runCommandSilent([
            // Take backup of node_modules & package.json
            `mkdir -p ~/projects/sava_api_maker_temp`,
            ``,
            `[ -d "${this.HOME}/projects/sava_api_maker/node_modules" ] && mv ${this.HOME}/projects/sava_api_maker/node_modules ${this.HOME}/projects/sava_api_maker_temp/node_modules`,
            ``,
            `[ -f "${this.HOME}/projects/sava_api_maker/package.json" ] && mv ${this.HOME}/projects/sava_api_maker/package.json ${this.HOME}/projects/sava_api_maker_temp/package.json`,

            `rm -rf ~/projects/sava_api_maker`,
            `mkdir -p ~/projects/sava_api_maker`,
            `mkdir -p ~/logs`,
            `mkdir -p ~/Downloads`,
            `mkdir -p ~/config/${this.c.CaddyfileBackupFolder}`,
            `mkdir -p ~/config/${this.c.envBackupFolder}`,
        ].join('\n'), '/')).trim();
        this.hideLoading();
    }

    async downloadAMTarFromNPM() {
        this.showLoading('Downloading API Maker tar');

        let apiMakerVersion = '@sava-info-systems/api-maker';
        if (args.extLicenseKey) {
            apiMakerVersion += '-with-extensions';
        }

        (await this.runCommandSilent([
            `cd ~/Downloads`,
            `AM_EXTRACT_FILE=\`npm pack ${apiMakerVersion}@${args.version}\``,
            `tar -zxf $AM_EXTRACT_FILE`,
            `mv /root/Downloads/package/* ~/projects/sava_api_maker`,
            `mv /root/Downloads/package/.* ~/projects/sava_api_maker 2>/dev/null`,
            `rm -rf /root/Downloads/package`,
            `rm -rf /root/Downloads/$AM_EXTRACT_FILE`,
        ].join('\n'), '/') || '').trim();
        this.hideLoading();

        // Write license key
        if (args.extLicenseKey) {
            const apiResp = await this.hitAPI(
                this.c.getLicenseCoreURL,
                'POST',
                {
                    'Content-Type': 'application/json',
                },
                {
                    t: 'hKfIVfndQjOLBGJqoAIPtsXFAzQ_p_tkn',
                    key: args.extLicenseKey
                }
            );

            if (apiResp && apiResp.data) {
                await fs.promises.writeFile(`/root/projects/sava_api_maker/license.txt`, apiResp.data, { encoding: 'utf8' });
                console.log(`✅  License file written to path : /root/projects/sava_api_maker/license.txt`);
            } else {
                console.log(`❌  License key not found.`);
                process.exit(0);
            }
        }
    }

    async npmInstallForAPIMaker() {
        console.time(`⏳  npm install completed in `);
        this.showLoading('NPM Install');

        let doNpmInstall = true;
        const oldPackageJSONPath = path.join(this.HOME, 'projects', 'sava_api_maker_temp', 'package.json');
        const newPackageJSONPath = path.join(this.HOME, 'projects', 'sava_api_maker', 'package.json');

        if (fs.existsSync(oldPackageJSONPath)) {
            const oldPackageJSONContent = fs.readFileSync(oldPackageJSONPath, { encoding: 'utf8' });
            const newPackageJSONContent = fs.readFileSync(newPackageJSONPath, { encoding: 'utf8' });

            const oldPackageJSONParsed: any = JSON.parse(oldPackageJSONContent);
            const newPackageJSONParsed: any = JSON.parse(newPackageJSONContent);

            if (JSON.stringify(oldPackageJSONParsed.dependencies) === JSON.stringify(newPackageJSONParsed.dependencies)) {
                doNpmInstall = false;
                (await this.runCommandSilent([
                    `[ -d "${this.HOME}/projects/sava_api_maker_temp/node_modules" ] && mv ${this.HOME}/projects/sava_api_maker_temp/node_modules ${this.HOME}/projects/sava_api_maker/node_modules`,
                ].join('\n'), '/') || '').trim();
                console.log('✅  node_modules directory used from old installation.');
            }
        }

        if (doNpmInstall) {
            (await this.runCommandSilent([
                // --prefer-offline trusts the package metadata already in the npm cache (~/.npm). When that metadata is
                // older than a version package.json asks for, npm fails with ETARGET (No matching version found)
                // without asking the registry. So on failure, run it again with --prefer-online to refresh the metadata.
                `cd ~/projects/sava_api_maker`,
                `(npm install --no-audit --prefer-offline || npm install --no-audit --prefer-online)`,
                `(npm install --no-audit --prefer-offline oracledb@${this.c.oracleVersion} || npm install --no-audit --prefer-online oracledb@${this.c.oracleVersion})`,
            ].join('\n'), '/') || '').trim();
        }
        this.hideLoading();
        console.timeEnd(`⏳  npm install completed in `);
    }

    /**
     * uWebSockets.js (the WebSocket server behind API Maker) ships prebuilt native addons only.
     * Since v20.53.0 its Linux prebuilds require GLIBC_2.38, so on Ubuntu 22.04 (glibc 2.35)
     * every prebuild in the package fails to load - whatever Node version is used - and the
     * backend starts without a WebSocket server:
     *
     *      ❌ WebSocket server NOT started: unable to load 'uWebSockets.js' native addon.
     *      Error: /lib/x86_64-linux-gnu/libc.so.6: version `GLIBC_2.38' not found
     *
     * On such hosts we swap in c.uWebSocketsFallbackVersion, the newest release still built
     * against an older glibc. On Ubuntu 24.04 / 26.04 this is a no-op.
     *
     * Never fatal: API Maker itself still runs without the WebSocket server, so a failure here
     * is reported loudly instead of aborting the installation.
     */
    async ensureUWebSocketsWorks() {
        const uWebSocketsPath = path.join(globalData.appRoot, 'node_modules', 'uWebSockets.js');
        if (!fs.existsSync(uWebSocketsPath)) return; // This API Maker version does not use uWebSockets.js.

        if (await this.canLoadUWebSockets()) {
            console.log(`✅  uWebSockets.js native addon loads correctly.`);
            return;
        }

        const nodeABI = process.versions.modules; // Same Node runs this installer and API Maker.
        const prebuildFileName = `uws_linux_${process.arch}_${nodeABI}.node`;
        console.log(`⚠️  uWebSockets.js native addon failed to load.  [glibc : ${this.os.glibc || 'unknown'}]  [Node : ${process.version}, ABI ${nodeABI}]  [arch : ${process.arch}]`);

        if (!this.os.glibc) {
            console.log(`❌  glibc was not detected. uWebSockets.js needs glibc (musl / Alpine is not supported).`);
            console.log(`👉  WebSocket server will not start.`);
            return;
        }

        if (this.isVersionGTE(this.os.glibc, this.c.uWebSocketsMinGlibc)) {
            console.log(`❌  glibc ${this.os.glibc} is already >= ${this.c.uWebSocketsMinGlibc}, so this is not a glibc problem. Leaving uWebSockets.js untouched.`);
            await this.printUWebSocketsLoadError();
            return;
        }

        const fallbackVersion = this.c.uWebSocketsFallbackVersion;
        const downloadDir = path.join(this.HOME, 'Downloads', 'uws');
        const tarPath = path.join(this.HOME, 'Downloads', 'uws.tar.gz');

        console.log(`👉  glibc ${this.os.glibc} is older than ${this.c.uWebSocketsMinGlibc}, installing uWebSockets.js ${fallbackVersion} instead.`);
        this.showLoading(`Installing uWebSockets.js ${fallbackVersion}...`);

        try {
            await this.runCommandSilent([
                `rm -rf ${downloadDir} ${tarPath}`,
                `mkdir -p ${downloadDir}`,
                `curl -fsSL "https://codeload.github.com/uNetworking/uWebSockets.js/tar.gz/refs/tags/${fallbackVersion}" -o ${tarPath}`,
                `tar -zxf ${tarPath} -C ${downloadDir} --strip-components=1`,
            ].join('\n'), '/');

            if (!fs.existsSync(path.join(downloadDir, prebuildFileName))) {
                this.hideLoading();
                console.log(`❌  uWebSockets.js ${fallbackVersion} has no prebuild "${prebuildFileName}".`);
                console.log(`👉  Node 26 (ABI 147) is only prebuilt against glibc >= ${this.c.uWebSocketsMinGlibc}. Install on Ubuntu 24.04 / 26.04, or keep Node 22 / 24 on Ubuntu 22.04.`);
                await this.runCommandSilent(`rm -rf ${downloadDir} ${tarPath}`, '/');
                return;
            }

            await this.runCommandSilent([
                `rm -rf ${uWebSocketsPath}`,
                `mkdir -p ${uWebSocketsPath}`,
                `cp -a ${downloadDir}/. ${uWebSocketsPath}/`,
                `rm -rf ${downloadDir} ${tarPath}`,
            ].join('\n'), '/');
            this.hideLoading();
        } catch (e) {
            this.hideLoading();
            console.log(`❌  Could not install uWebSockets.js ${fallbackVersion} : ${(e && e.message) || e}`);
            console.log(`👉  WebSocket server will not start.`);
            return;
        }

        if (await this.canLoadUWebSockets()) {
            console.log(`✅  uWebSockets.js ${fallbackVersion} installed, native addon loads correctly.`);
        } else {
            console.log(`❌  uWebSockets.js still does not load after installing ${fallbackVersion}.`);
            await this.printUWebSocketsLoadError();
        }
    }

    /**
     * Loaded in a child process so a broken native addon cannot take down this installer.
     */
    async canLoadUWebSockets(): Promise<boolean> {
        try {
            await this.runCommandSilent(`node -e "require('uWebSockets.js')"`, globalData.appRoot);
            return true;
        } catch (e) {
            return false;
        }
    }

    async printUWebSocketsLoadError() {
        try {
            // 2>&1 makes the loader error arrive on stdout, so it has to be printed explicitly.
            const loadError = await this.runCommandSilent(`node -e "require('uWebSockets.js')" 2>&1 | head -n 5`, globalData.appRoot);
            if (loadError && loadError.trim()) console.log(loadError.trim());
        } catch (e) {
            console.log((e && e.message) || e);
        }
        console.log(`👉  WebSocket server will not start.`);
    }

    /**
     * Compares dotted numeric versions, ex : isVersionGTE('2.35', '2.38') -> false
     */
    isVersionGTE(version: string, compareWith: string): boolean {
        const left = (version || '').split('.').map(part => Number(part) || 0);
        const right = (compareWith || '').split('.').map(part => Number(part) || 0);
        for (let i = 0; i < Math.max(left.length, right.length); i++) {
            const l = left[i] || 0;
            const r = right[i] || 0;
            if (l !== r) return l > r;
        }
        return true;
    }

    async setNodeHome() {
        const fullNodePath = (await this.runCommandSilent(`which node`, '/')).trim();
        this.NODE_HOME = path.dirname(fullNodePath.trim());
        console.log(`✅  NODE_HOME : ${this.NODE_HOME}`);
    }

    async isUbuntu() {
        const output = await this.runCommandSilent(`cat /etc/os-release`, '/');
        if (output.indexOf('NAME="Ubuntu"') < 0) throw `❌ Operating System is not Ubuntu.`;

        // Parse VERSION_ID once instead of matching each release separately, so a new Ubuntu
        // release is recognised as "supported" rather than falling into the unknown branch.
        const versionMatch = output.match(/VERSION_ID="?([0-9]+(\.[0-9]+)?)"?/);
        this.os.versionId = versionMatch ? versionMatch[1] : '';
        const majorVersion = Number((this.os.versionId || '').split('.')[0]);

        this.os.Ubuntu20 = majorVersion === 20;
        this.os.Ubuntu22 = majorVersion === 22;
        this.os.Ubuntu24 = majorVersion === 24;
        this.os.Ubuntu26 = majorVersion === 26;

        if (this.os.Ubuntu20 || this.os.Ubuntu22 || this.os.Ubuntu24 || this.os.Ubuntu26) {
            console.log(`✅  Ubuntu ${this.os.versionId}`);
        } else {
            console.log(`⚠️  Ubuntu ${this.os.versionId || 'unknown'} is not verified [Ubuntu 22 | 24 | 26 are], but you can try.`);
            console.log(`👉  If docker installation fails, try installing docker manually and try again.`);
        }
    }

    /**
     * systemd runs API Maker : it starts it when the server boots, and again whenever it stops.
     * A server installed before that runs API Maker with PM2 : there, the user chooses whether systemd
     * takes over or PM2 keeps running it. A server without PM2 gets no question.
     */
    async setProcessManager() {
        const pm2 = await this.findPM2OfAPIMaker();
        if (pm2) {
            console.log('');
            console.log(colors.cyan(`PM2 runs API Maker on this server. New installations run it with systemd.`));
            console.log(colors.red(`true :`), colors.cyan(`systemd runs API Maker from now on. It is taken out of PM2, whatever else PM2 runs stays.`));
            console.log(colors.red(`false :`), colors.cyan(`PM2 keeps running API Maker, like before.`));
            const prompt = new BooleanPrompt({
                message: ' Do you want to switch API Maker to systemd?',
                initial: true,
            });
            this.config.keepPM2 = !(await prompt.run());
        }

        if (this.config.keepPM2) {
            this.PM2_HOME = path.dirname(pm2);
            console.log(`✅  PM2_HOME : ${this.PM2_HOME}`);
        } else await this.isSystemdRunning();
    }

    /**
     * /run/systemd/system only exists when systemd is the init system of the server, which it is on
     * every Ubuntu server, but not in a plain Docker container.
     */
    async isSystemdRunning() {
        if (!fs.existsSync('/run/systemd/system')) throw `❌  systemd is not running on this server. It is what runs API Maker.`;

        const output = await this.runCommandSilent(`systemctl --version`, '/');
        const versionMatch = (output || '').match(/systemd\s+([0-9]+)/);
        this.systemdVersion = versionMatch ? Number(versionMatch[1]) : 0;
        console.log(`✅  systemd ${this.systemdVersion || ''}`.trimEnd());
    }

    /**
     * The glibc version decides which prebuilt native addons can be loaded on this host,
     * see ensureUWebSocketsWorks(). Ubuntu 22.04 -> 2.35, Ubuntu 24.04 -> 2.39, Ubuntu 26.04 -> 2.4x.
     */
    async setGlibcVersion() {
        try {
            let output = await this.runCommandSilent(`ldd --version`, '/');
            let match = (output || '').split('\n')[0].match(/([0-9]+\.[0-9]+)\s*$/);
            if (!match) {
                output = await this.runCommandSilent(`getconf GNU_LIBC_VERSION`, '/');
                match = (output || '').match(/([0-9]+\.[0-9]+)\s*$/);
            }
            this.os.glibc = match ? match[1] : '';
        } catch (e) {
            this.os.glibc = '';
        }

        if (this.os.glibc) console.log(`✅  glibc : ${this.os.glibc}`);
        else console.log(`⚠️  glibc version could not be detected.`);
    }

    async isAVXSupported() {
        const output = await this.runCommandSilent(`cat /proc/cpuinfo`, '/');
        if (output.toLowerCase().indexOf('avx') >= 0) console.log(`✅  AVX Supported`);
        else console.log(`⚠️  AVX is not supported. It is required by MongoDB`);
    }

    /**
     * MongoDB 8 and newer stop at start on Linux 6.19 to 7.0.13 (https://jira.mongodb.org/browse/SERVER-121912 : the
     * per-CPU caches of their memory allocator) : the first kernels of Ubuntu 26.04, before 7.0.0-31 (September 2026).
     * The version that counts is the upstream release an Ubuntu kernel is made from (/proc/version_signature :
     * "Ubuntu 7.0.0-43.43-generic 7.0.14"), else the release of the kernel. '' : MongoDB starts on this kernel, or the
     * MongoDB asked is older than 8.
     */
    async kernelStopsMongoDB(): Promise<string> {
        const version = String(args.mongoVersion || DEFAULT_MONGO_VERSION);
        if (Number(version.split('.')[0]) < 8) return '';
        const release = (await this.tryCommand('uname -r')).trim();
        const signature = (await this.tryCommand('cat /proc/version_signature')).trim().split(/\s+/).pop() || '';
        const upstream = (/^\d+\.\d+(\.\d+)?$/.test(signature) ? signature : (release.match(/^\d+\.\d+(\.\d+)?/) || [''])[0]);
        if (!upstream) return '';
        const n = upstream.split('.').map(Number);
        const compare = (b: number[]) => {
            for (let i = 0; i < 3; i++) if ((n[i] || 0) !== b[i]) return (n[i] || 0) - b[i];
            return 0;
        };
        if (compare([6, 19, 0]) < 0 || compare([7, 0, 14]) >= 0) return '';
        return `Linux ${release} (${upstream}) stops MongoDB ${version} at start (Linux 6.19 to 7.0.13, https://jira.mongodb.org/browse/SERVER-121912).`;
    }

    /** Says it before anything is installed, when MongoDB would stop at start on this kernel (installFreshMongoDB stops). */
    async isKernelGoodForMongoDB() {
        const why = await this.kernelStopsMongoDB();
        if (!why) return;
        console.log(`⚠️  ${why}`);
        console.log(`👉  Update the kernel first : apt update && apt full-upgrade -y, then reboot, then run this installer again.`);
    }

    /**
     * df -hP
     * ---- Output ----
     * Filesystem      Size  Used Avail Use% Mounted on
     * tmpfs            96M  1.2M   95M   2% /run
     * /dev/sda         25G  8.2G   15G  36% /
     * tmpfs           479M     0  479M   0% /dev/shm
     * tmpfs           5.0M     0  5.0M   0% /run/lock
     * tmpfs            96M  4.0K   96M   1% /run/user/0
     * overlay          25G  8.2G   15G  36% /var/lib/docker/overlay2/cfc9fc672e96ac1ab40940bb4eaef996362a7c77713296f62dac58f2b7dc570d/merged
     * overlay          25G  8.2G   15G  36% /var/lib/docker/overlay2/83a4b1be8586d950f818f6e8fb1db7d7aa4095c1827cd4b00ee437f6c905b82a/merged
     */
    async isDiskSizeEnough() {
        try {
            const output = await this.runCommandSilent(`df -hP`, '/');
            const lines = output.split('\n');
            for (const line of lines) {
                const words = line.split(' ').map(w => (w || '').trim()).filter(w => !!w);
                const lastWord = words[words.length - 1];
                if (lastWord === '/') {
                    const totalDiskSize = this.diskSizeToGB(words[1]);
                    if (totalDiskSize >= 20) console.log(`✅  Disk size is good enough : ${words[1]}`);
                    else console.log(`✴️  Disk size is not good enough : ${words[1]}`);
                    break;
                }
            }
        } catch (e) {
            console.log(`✴️  Please make sure disk size is greater than 20GB`);
            // console.log(e);
        }
    }

    /**
     * "df -hP" prints a unit suffix : 25G, 1.9T, 900M ... Everything is converted to GB, otherwise
     * a 1.9T disk parses as NaN and gets reported as "not good enough".
     */
    diskSizeToGB(size: string): number {
        const match = (size || '').match(/^([0-9.]+)\s*([KMGTP]?)/i);
        if (!match) return 0;

        const value = Number(match[1]) || 0;
        switch ((match[2] || '').toUpperCase()) {
            case 'P':
                return value * 1024 * 1024;
            case 'T':
                return value * 1024;
            case 'G':
                return value;
            case 'M':
                return value / 1024;
            case 'K':
                return value / (1024 * 1024);
            default:
                return value / (1024 * 1024 * 1024); // Plain bytes.
        }
    }

    async isRootUserProvided() {
        const output = await this.runCommandSilent(`whoami`, '/');
        if (output.indexOf('root') >= 0) console.log(`✅  Root user provided`);
        else throw `❌  Please provide root user.`;
    }

    async isPrimaryOrSecondaryServer() {
        const prompt = new Input({
            message: ' Is this primary[P]|secondary[S] server (P|S)?',
            initial: 'P',
            validate: (userInput: string) => {
                const upper: 'P' | 'S' = <any>(userInput || '').toUpperCase();
                if (upper === 'P') {
                    this.config.installType = EInstallationType.PRIMARY;
                    return true;
                } else if (upper === 'S') {
                    this.config.installType = EInstallationType.SECONDARY;
                    return true;
                } else return 'P = Primary,  S = Secondary';
            },
        });
        await prompt.run();
    }

    async getIPAddressOfServer() {
        let getIPAddress: string;
        try {
            getIPAddress = await this.runCommandSilent(`curl -s https://ipinfo.io/ip`, '/');
            getIPAddress = getIPAddress.trim();
            if (this.isValidIpAddress(getIPAddress)) {
                this.config.IP = getIPAddress;
                // return; // Do not return. Take it from user also because for some severs it can be value of gateway IP address.
            }
        } catch (e) {
        }

        const prompt = new Input({
            message: ' Please enter public IP address of this server',
            initial: getIPAddress,
            validate: (userInput: string) => {
                if (this.isValidIpAddress(userInput)) return true;
                else return 'Please provide valid IP address.';
            },
        });
        this.config.IP = await prompt.run();
    }

    async wantToInstallSSL() {
        const prompt = new BooleanPrompt({
            message: ' Do you want to install SSL?',
            initial: false,
        });
        this.config.installSSL = await prompt.run();
    }

    async wantToInstallCaddyServer() {
        console.log('');
        console.log(colors.red(`true :`), colors.cyan(`When you are installing API Maker on blank VPS, with/without SSL.`));
        console.log(colors.red(`false :`), colors.cyan(`Installing API Maker on existing VPS which has port 80 & 443 already used by Nginx,Apache etc.`));
        const prompt = new BooleanPrompt({
            message: ' Do you want to install caddy server?',
            initial: true,
        });
        this.config.installCaddyServer = await prompt.run();
    }

    async is_QA_UAT_PROD_ENV() {
        const prompt = new BooleanPrompt({
            message: ' Are you setting up server for QA | UAT | PROD environment?',
            initial: false,
        });
        this.config.is_QA_UAT_PROD_ENV = await prompt.run();
    }

    async wantToReInstallMongoDB() {
        const prompt = new BooleanPrompt({
            message: ' Do you want to re-install MongoDB?',
            initial: false,
        });
        this.config.installMongo = await prompt.run();
    }

    async wantToReInstallRedis() {
        const prompt = new BooleanPrompt({
            message: ' Do you want to re-install Redis?',
            initial: false,
        });
        this.config.installRedis = await prompt.run();
    }

    async getSSLHosts() {
        if (!this.config.installCaddyServer) return;
        if (!this.config.installSSL) return;

        console.log('');
        console.log('Do not include protocols. ex: dev.apimaker.dev');
        const promptBE = new Input({
            message: ' Please enter domain for backend',
            validate: async (userInput: string) => {
                return await this.getValidHostFromUser(userInput);
            },
        });
        this.config.beHost = await promptBE.run();

        const promptWS = new Input({
            message: ' Please enter domain for backend WebSocket',
            validate: async (userInput: string) => {
                return await this.getValidHostFromUser(userInput);
            },
        });
        this.config.beWSHost = await promptWS.run();

        if (this.config.installType === EInstallationType.PRIMARY) {
            const promptFE = new Input({
                message: ' Please enter domain for frontend admin panel',
                validate: async (userInput: string) => {
                    return await this.getValidHostFromUser(userInput);
                },
            });
            this.config.feHost = await promptFE.run();
        }
    }

    // <editor-fold desc="Set swap partition">
    async setSwapPartition() {
        const MIN_SWAP_SIZE = 2000 * os.cpus().length;
        const output = await this.runCommandSilent(`free --mebi`, '/');
        const currentSwapSize = this.getSwapMemorySizeFromCommandOutput(output);
        if (currentSwapSize <= MIN_SWAP_SIZE) {
            const prompt = new NumberPrompt({
                message: ' Please enter swap size',
                initial: MIN_SWAP_SIZE,
                validate: (userInput: number) => {
                    if (userInput < MIN_SWAP_SIZE) return `Minimum swap size should be ${MIN_SWAP_SIZE}`;
                    return true;
                },
            });

            const userSwapSize = isDefaultInstallation ? MIN_SWAP_SIZE : await prompt.run();
            this.showLoading(`Setting swap partition of size ${userSwapSize}...`);

            // Just in case old swap is running, so stop it and create new one.
            try {
                await this.runCommandSilent(`swapoff /var/swap.img`, '/');
            } catch (e) {
            }

            await this.runCommandSilent([
                `cd /var`,
                `touch swap.img`,
                `chmod 600 swap.img`,
                `dd if=/dev/zero of=/var/swap.img bs=1024k count=${userSwapSize + 200}`, // So we can avoid less then greater than issues..
                `mkswap /var/swap.img`,
                `swapon /var/swap.img`,
                // Only add the fstab entry once, otherwise every re-run of this installer appends
                // a duplicate line and "swapon -a" / boot then reports "swapon: /var/swap.img: already active".
                `grep -qs "^/var/swap.img[[:space:]]" /etc/fstab || echo "/var/swap.img none swap sw 0 0" >> /etc/fstab`,
            ].join('\n'), '/');
            this.hideLoading();

            this.swapSize = userSwapSize;
            console.log(`✅  Swap size set to ${userSwapSize}`);
        } else {
            this.swapSize = currentSwapSize;
            console.log(`✅  Swap size is ${currentSwapSize}`);
        }
    }

    // Duplicate code
    getSwapMemorySizeFromCommandOutput(output: string) {
        const lines = output.split('\n');
        let totalSwap = 0;
        for (let line of lines) {
            line = (line || '').trim().toLowerCase();
            if (line.startsWith('swap')) {
                const lineSections: string[] = line.split(' ');
                let index = 0;
                for (const section of lineSections) {
                    if (!section) continue;
                    if (index === 1) {
                        totalSwap += Number(section.trim());
                        break;
                    }
                    index++;
                }
            }
        }
        return totalSwap;
    }

    // </editor-fold>

    async createDefaultDirectories() {
        await fs.promises.mkdir(path.join(this.HOME, 'config'), { recursive: true });
        await fs.promises.mkdir(path.join(this.HOME, 'logs'), { recursive: true });
        await fs.promises.mkdir(path.join(this.HOME, 'docker-data'), { recursive: true });
    }

    async isDockerInstalled() {
        try {
            const dockerVersion = await this.runCommandSilent(`docker --version`, '/');
            console.log(`✅  Docker found : ${dockerVersion.trim()}`);
            this.isDocker = true;
            return;
        } catch (e) {
        }
        this.isDocker = false;
    }

    async aptUpdate() {
        try {
            this.showLoading('apt update...');
            // apt-get, not apt : "apt" prints "WARNING: apt does not have a stable CLI interface"
            // on stderr, which this installer treats as a failed command.
            await this.runCommandSilent(`apt-get update`, '/');
            this.hideLoading();
            console.log(`✅  apt update`);
        } catch (e) {
        }
    }

    async installMake() {
        try {
            const makeVersion = await this.runCommandSilent(`make -version`, '/');
            console.log(`✅  Make : ${makeVersion.trim().split('\n')[0]}`);
        } catch (e) {
            this.showLoading('Installing make...');
            await this.runCommandSilent(`apt-get install -y make`, '/');
            const makePath = await this.runCommandSilent(`which make`, '/');
            this.hideLoading();
            console.log(`✅  make installed on path: ${makePath.trim()}`);
        }
    }

    async installD2DiagramLibrary() {
        try {
            const d2LibVersion = await this.runCommandSilent(`d2 --version`, '/');
            console.log(`✅  D2 : ${d2LibVersion.trim()}`);
        } catch (e) {
            this.showLoading('Installing D2 0.6.8 ...');
            await this.runCommandSilent(`curl -fsSL https://d2lang.com/install.sh | sh -s -- --version=v0.6.8`, '/');
            const d2Path = await this.runCommandSilent(`which d2`, '/');
            this.hideLoading();
            console.log(`✅  D2 diagram library installed on path: ${d2Path.trim()}`);
        }
    }

    async installDockerIfNotInstalled() {
        try {
            const dockerVersion = await this.runCommandSilent(`docker --version`, '/');
            console.log(`✅  ${dockerVersion.trim()}`);
            const dockerComposeVersion = await this.runCommandSilent(`docker compose version`, '/');
            console.log(`✅  ${dockerComposeVersion.trim()}`);
        } catch (e) {
            this.showLoading('Installing Docker...');

            // These commands are supported in Ubuntu 20 & 22 & 24 & 26. Tested properly with full installation.
            await this.runCommandSilent([
                `for pkg in docker.io docker-doc docker-compose docker-compose-v2 podman-docker containerd runc; do apt-get remove -y $pkg; done`,
                `apt-get update`,
                `apt-get install -y ca-certificates curl gnupg`,
                `install -m 0755 -d /etc/apt/keyrings`,
                `curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc`,
                `chmod a+r /etc/apt/keyrings/docker.asc`,
                `AM_UBUNTU_CODENAME=$(. /etc/os-release && echo "$VERSION_CODENAME")`,
                ``,
                `# Docker publishes one apt repository per Ubuntu codename, and a brand new release`,
                `# (ex : Ubuntu 26.04) exists before Docker publishes a repository for it. When the`,
                `# repository of this codename is missing, fall back to the newest LTS one - those`,
                `# packages install and run on the newer release as well.`,
                `curl -fsL -o /dev/null "https://download.docker.com/linux/ubuntu/dists/$AM_UBUNTU_CODENAME/Release" || AM_UBUNTU_CODENAME=noble`,
                ``,
                `echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $AM_UBUNTU_CODENAME stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null`,
                `apt-get update`,
                `apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin`,
                `apt-get autoremove -y`,
            ].join('\n'), '/');

            this.hideLoading();
            console.log(`✅  Docker installed`);
        }
    }

    // <editor-fold desc="MongoDB Installation">

    async getMongoInputsFromUser() {
        if (this.config.oldEnvExists && this.envFileD[EInstallEnv.am__mongo_db_connection]) {
            await this.wantToReInstallMongoDB();
        }
        if (!this.config.installMongo) {
            console.log(`👍  MongoDB install skipped. Old connection string will be used. Data will not lost.`);
            return;
        }

        if (this.isDocker) {
            try {
                await this.runCommandSilent(`docker compose --project-name api_maker -f ${this.HOME}/config/mongodb_api_maker.yml stop`, '/');
                console.log(`✅  MongoDB container stopped`);
            } catch (e) {
            }
        }
        if (!isDefaultInstallation) console.log(`———— #MongoDB Section ————`);
        this.mongo.port = await this.getMongoPortFromUser();
        this.mongo.username = await this.getMongoUsernameFromUser();
        this.mongo.password = await this.getMongoPasswordFromUser();
        if (!isDefaultInstallation) console.log(`——————————————————————————`);
    }

    async installFreshMongoDB() {
        if (!this.config.installMongo) return;

        // (before the MongoDB of before is touched : it stays as it is)
        const kernel = await this.kernelStopsMongoDB();
        if (kernel) throw `❌  ${kernel} Update the kernel first : apt update && apt full-upgrade -y, then reboot, then run this installer again.`;

        console.log(`⏳  MongoDB Installing...`);
        const oldDataFolder = path.join(this.HOME, 'docker-data', 'mongodb_api_maker');

        this.showLoading('Installing MongoDB');
        await this.writeMongoDBKeyFile();
        await this.writeDCFileForMongoDB(this.mongo.port, this.mongo.username, this.mongo.password);

        await this.runCommandSilent(`docker compose --project-name api_maker -f ${this.HOME}/config/mongodb_api_maker.yml stop`, '/');

        const mongodbContainerID = await this.findContainerIDContainingName(MONGODB_CONTAINER_NAME);
        if (mongodbContainerID) {
            await this.runCommandSilent(`docker container remove ${mongodbContainerID} && sleep 1s`, '/');
        }

        await this.runCommandSilent(`rm -rf ${oldDataFolder}`, '/');
        await this.runCommandSilent(`docker compose --project-name api_maker -f ${this.HOME}/config/mongodb_api_maker.yml up -d`, '/');

        this.hideLoading();
        console.log(`    ✔ [Remove] : ${oldDataFolder}`);
        if (mongodbContainerID) console.log(`✅  Removed stopped mongodb container : ${mongodbContainerID}`);

        // If we don't wait or replica set init, backend will check only once and stops checking and throwing replica set error and nothing happens.
        this.showLoading('Waiting for MongoDB replica set init');
        await this.initMongoReplicaSet();
        this.hideLoading();
        console.log(`✅  MongoDB Installed`);

    }

    /**
     * Starts the replica set and waits until this MongoDB accepts writes.
     *
     * The healthcheck of the compose file cannot be relied on for this. Docker runs it about 5 seconds after the
     * container starts and then only after its interval, a day later. On a slow server MongoDB is still creating
     * its root user at that moment, so that one run fails with "Authentication failed" and nothing starts the
     * replica set. So the installer does it here, and tries again until it works.
     */
    async initMongoReplicaSet() {
        const script = [
            `try { rs.status() } catch (err) { rs.initiate({_id:'rs0',members:[{_id:0,host:'127.0.0.1:27017'}]}) }`,
            `print(db.hello().isWritablePrimary ? 'AM_RS_PRIMARY' : 'AM_RS_WAITING')`,
        ].join('; ');
        // "timeout" : a stuck docker exec must not stop the installer from trying again.
        const command = `timeout 60 docker exec ${MONGODB_CONTAINER_NAME} mongosh -u "${this.mongo.username}" -p "${this.mongo.password}" --authenticationDatabase admin --quiet --eval "${script}"`;

        const deadline = Date.now() + 10 * 60 * 1000;
        while (Date.now() < deadline) {
            const output = await this.tryCommand(command);
            if (output.indexOf('AM_RS_PRIMARY') >= 0) return;
            await this.sleep(2000);
        }

        this.hideLoading();
        const containerState = await this.tryCommand(`docker inspect --format '{{.State.Status}}' ${MONGODB_CONTAINER_NAME}`);
        const containerLogs = await this.tryCommand(`docker logs --tail 30 ${MONGODB_CONTAINER_NAME} 2>&1`);
        console.log(containerLogs);
        throw `❌  MongoDB replica set did not start in 10 minutes. Container state : ${containerState.trim() || 'not found'}. The last logs of container ${MONGODB_CONTAINER_NAME} are above.`;
    }

    async findContainerIDContainingName(name: string) {
        const allContainers = await this.runCommandSilent(`docker container ls -a --format=json`, '/') || '';
        const lines = allContainers.split('\n');
        for (const line of lines) {
            try {
                if (!line || !line.trim()) continue;
                const obj = JSON.parse(line);
                const nameTemp: string = obj.Names || '';
                if (typeof nameTemp === 'string' && nameTemp.indexOf(name) >= 0) return obj.ID;
            } catch (e) {
                console.log(e);
            }
        }
    }

    async writeMongoDBKeyFile() {
        const keyFilePath = path.join(this.HOME, 'config', 'keyfile');
        // A new random key on every server : the members of a replica set know each other by it, and whoever has it
        // signs in as the internal user of MongoDB, with every right. (Earlier versions wrote one fixed key here, the
        // same on every server; the installer of v4 and API Maker Launchpad replace it.)
        const key = crypto.randomBytes(756).toString('base64').match(/.{1,64}/g).join('\n');
        await fs.promises.writeFile(keyFilePath, key, { encoding: 'utf8', mode: 0o600 });

        // Giving below permissions is required in linux environment.
        await this.runCommandSilent(`chmod 600 ${keyFilePath} && chown 999 ${keyFilePath} && chgrp 999 ${keyFilePath}`, '/');

        console.log(`    ✔ [Write] : ${keyFilePath}`);
    }

    async writeDCFileForMongoDB(mongoPort: number, mongoUsername: string, mongoPassword: string) {
        const mongodbDCFilePath = path.join(this.HOME, 'config', 'mongodb_api_maker.yml');
        // No "version:" key : Docker Compose v2 (the only one installed here) ignores it and
        // prints "the attribute `version` is obsolete" on stderr, which this installer treats
        // as a failed command.
        await fs.promises.writeFile(mongodbDCFilePath, `
services:
    am_mongodb:
        image: mongo:${args.mongoVersion || DEFAULT_MONGO_VERSION}
        restart: always
        container_name: ${MONGODB_CONTAINER_NAME}
        command: [ "--replSet", "rs0", "--bind_ip_all", "--port", "27017", "--keyFile", "/opt/keyfile" ]
        ports:
            - ${mongoPort}:27017
        environment:
            - MONGO_INITDB_ROOT_USERNAME=${mongoUsername}
            - MONGO_INITDB_ROOT_PASSWORD=${mongoPassword}
            - MONGO_REPLICA_SET_NAME=rs0
        healthcheck:
            test: echo "try { rs.status() } catch (err) { rs.initiate({_id:'rs0',members:[{_id:0,host:'127.0.0.1:27017'}]}) }" | mongosh -u "${mongoUsername}" -p "${mongoPassword}" --port 27017 --quiet
            interval: 86400s
            timeout: 30s
            start_period: 5s
            retries: 10
        volumes:
            - ${this.HOME}/docker-data/mongodb_api_maker/data:/data/db
            - ${this.HOME}/docker-data/mongodb_api_maker/configdb:/data/configdb
            - ./keyfile:/opt/keyfile
        logging:
            driver: "json-file"
            options:
                max-size: "5m"
                max-file: "3"
        `.trim(), { encoding: 'utf8' });
        console.log(`    ✔ [Write] : ${mongodbDCFilePath}`);
    }

    async getMongoPortFromUser(): Promise<number> {
        const prompt = new NumberPrompt({
            message: ' Please enter MongoDB port',
            initial: DEFAULT_MONGO_PORT,
            validate: async (userInput: number) => {
                if (userInput < 2000) return 'Port should be greater than 2000-60000';
                else if (userInput > 60000) return 'Port should be between 2000-60000';

                const isPortFree = await this.isGivenPortFree(userInput);
                if (isPortFree) return true;
                else return `Port ${userInput} is not free.`;
            },
        });
        return isDefaultInstallation ? DEFAULT_MONGO_PORT : await prompt.run();
    }

    async getMongoUsernameFromUser(): Promise<string> {
        const prompt = new Input({
            message: ' Please enter MongoDB username',
            initial: DEFAULT_MONGO_USER,
            validate: (userInput: string) => {
                if (userInput.length < 4) return 'Username length should be between 4-32';
                else if (userInput.length > 32) return 'Username length should be between 4-32';
                return true;
            },
        });
        return isDefaultInstallation ? DEFAULT_MONGO_USER : await prompt.run();
    }

    async getMongoPasswordFromUser(): Promise<string> {
        const mongoPass = this.getRandomString(20);
        const prompt = new Input({
            message: ' Please enter MongoDB password',
            initial: mongoPass,
            validate: (userInput: string) => {
                if (userInput.length < 4) return 'Password length should be between 4-32';
                else if (userInput.length > 32) return 'Password length should be between 4-32';

                if (this.isAlphaNumericalValidPass(userInput)) return true;
                return 'Password can only contain [a-z, A-Z, 0-9, _], special characters creates issue in setup automation process.';
            },
        });
        return isDefaultInstallation ? mongoPass : await prompt.run();
    }

    // </editor-fold>

    // <editor-fold desc="Redis Installation">
    async getRedisInputsFromUser() {
        if (this.config.oldEnvExists && this.envFileD[EInstallEnv.am__redisInternal]) {
            await this.wantToReInstallRedis();
        }
        if (!this.config.installRedis) {
            console.log(`👍  Redis install skipped. Old connection string will be used. Data will not lost.`);
            return;
        }

        if (this.isDocker) {
            try {
                await this.runCommandSilent(`docker compose --project-name api_maker -f ${this.HOME}/config/redis_api_maker.yml stop`, '/');
                console.log(`✅  Redis container stopped`);
            } catch (e) {
            }
        }

        if (!isDefaultInstallation) console.log(`———— #Redis Section ——————`);
        this.redis.port = await this.getRedisPortFromUser();
        this.redis.password = await this.getRedisPasswordFromUser();
        if (!isDefaultInstallation) console.log(`——————————————————————————`);
    }

    async installFreshRedis() {
        if (!this.config.installRedis) return;

        console.log(`⏳  Redis Installing...`);
        const oldDataFolder = path.join(this.HOME, 'docker-data', 'redis_api_maker');

        this.showLoading('Installing Redis');
        await this.writeDCFileForRedis(this.redis.port, this.redis.password);

        await this.runCommandSilent(`docker compose --project-name api_maker -f ${this.HOME}/config/redis_api_maker.yml stop`, '/');

        const redisContainerID = await this.findContainerIDContainingName(REDIS_CONTAINER_NAME);
        if (redisContainerID) {
            await this.runCommandSilent(`docker container remove ${redisContainerID} && sleep 1s`, '/');
        }

        await this.runCommandSilent(`rm -rf ${oldDataFolder}`, '/');
        await this.runCommandSilent(`docker compose --project-name api_maker -f ${this.HOME}/config/redis_api_maker.yml up -d`, '/');

        this.hideLoading();
        console.log(`   ✔ [Remove] : ${oldDataFolder}`);
        if (redisContainerID) console.log(`✅  Removed stopped redis container : ${redisContainerID}`);
        console.log(`✅  Redis Installed`);
    }

    async getRedisPortFromUser(): Promise<number> {
        const prompt = new NumberPrompt({
            message: ' Please enter Redis port',
            initial: DEFAULT_REDIS_PORT,
            validate: async (userInput: number) => {
                if (userInput < 2000) return 'Port should be greater than 2000-60000';
                else if (userInput > 60000) return 'Port should be between 2000-60000';
                else if (this.mongo.port === userInput) return 'It should not be same as MongoDB port.';

                const isPortFree = await this.isGivenPortFree(userInput);
                if (isPortFree) return true;
                else return `Port ${userInput} is not free.`;
            },
        });
        return isDefaultInstallation ? DEFAULT_REDIS_PORT : await prompt.run();
    }

    async getRedisPasswordFromUser(): Promise<string> {
        const redisPass = this.getRandomString(20);
        const prompt = new Input({
            message: ' Please enter Redis password',
            initial: redisPass,
            validate: (userInput: string) => {
                if (userInput.length < 4) return 'Password length should be between 4-32';
                else if (userInput.length > 32) return 'Password length should be between 4-32';

                if (this.isAlphaNumericalValidPass(userInput)) return true;
                return 'Password can only contain [a-z, A-Z, 0-9, _], special characters creates issue in setup automation process.';
            },
        });
        return isDefaultInstallation ? redisPass : await prompt.run();
    }

    async writeDCFileForRedis(redisPort: number, redisPassword: string) {
        const redisDCFilePath = path.join(this.HOME, 'config', 'redis_api_maker.yml');
        // No "version:" key, see writeDCFileForMongoDB().
        await fs.promises.writeFile(redisDCFilePath, [
            `networks:`,
            `    redis_api_maker-network:`,
            `        driver: bridge`,
            `services:`,
            `    redis_api_maker:`,
            `        image: 'redis:7.0.5-alpine'`,
            `        restart: always`,
            `        container_name: ${REDIS_CONTAINER_NAME}`,
            `        environment:`,
            `            - REDIS_PORT_NUMBER=${redisPort}`,
            `        ports:`,
            `            - '${redisPort}:6379'`,
            `        command: redis-server --loglevel warning --requirepass ${redisPassword}`,
            `        volumes:`,
            `            - ${this.HOME}/docker-data/redis_api_maker:/data`,
            `        networks:`,
            `            - redis_api_maker-network`,
            `        logging:`,
            `            driver: "json-file"`,
            `            options:`,
            `                max-size: "5m"`,
            `                max-file: "3"`,
            ``,
        ].join('\n'), { encoding: 'utf8' });
        console.log(`    ✔ [Write] : ${redisDCFilePath}`);
    }

    // </editor-fold>

    async installOracleClient() {
        if (fs.existsSync(`/opt/oracle/instantclient`)) {
            console.log(`👍  Oracle Client Exists`);
            return;
        }

        this.showLoading('Oracle Client Installing...');
        await this.runCommandSilent([
            `apt-get -yq install unzip`,
            `apt-get -yq install make`,
            // wget & ca-certificates are not part of a minimal Ubuntu 24.04 / 26.04 image,
            // and the Instant Client below is downloaded with wget over https.
            `apt-get -yq install wget ca-certificates`,
            ``,
            `# Install oracledb prerequisites`,
            `rm -rf /opt/oracle`,
            `mkdir -p /opt/oracle`,
            `cd /opt/oracle`,
            `wget -q https://images.apimaker.dev/prod/am-cloud/binaries/oracle-clients/21.8.0/instantclient-basic-linuxx64.zip`,
            `unzip instantclient-basic-linuxx64.zip`,
            ``,
            `# Oracle Instant Client needs libaio. Ubuntu 22.04 ships it as "libaio1", Ubuntu 24.04 /`,
            `# 26.04 renamed it to "libaio1t64" (64-bit time_t transition), so fall back by name.`,
            `apt-get install -y libaio1=0.3.112-13build1 || apt-get install -y libaio1 || apt-get install -y libaio1t64`,
            ``,
            `# libaio1t64 only provides libaio.so.1t64, while Instant Client links against libaio.so.1.`,
            `for AM_LIBAIO in $(ls /usr/lib/*/libaio.so.1t64 2>/dev/null); do`,
            `    ln -sf $AM_LIBAIO $(dirname $AM_LIBAIO)/libaio.so.1`,
            `done`,
            ``,
            `sh -c "echo /opt/oracle/instantclient > /etc/ld.so.conf.d/oracle-instantclient.conf"`,
            `ldconfig`,
        ].join('\n'), '/');
        this.hideLoading();
        console.log(`✅  Oracle Client Installed`);
    }

    // <editor-fold desc="Write .env file">

    async getAPIMakerUserInputs() {
        // Stop API Maker and its admin panel if they run : their ports are asked for below.
        if (this.config.keepPM2) {
            await this.removeAPIMakerFromSystemd();
            for (const name of PM2_PROCESSES) await this.tryCommand(`${this.PM2_HOME}/pm2 delete ${name}`);
        } else {
            await this.stopAPIMakerServices();
            await this.removeAPIMakerFromPM2();
        }

        if (!isDefaultInstallation) console.log(`———— #API Maker Section ———`);
        this.am.port = await this.getAPIMakerBackendPort();
        this.am.wsPort = await this.getAPIMakerWSPort();

        if (this.config.installType === EInstallationType.PRIMARY) this.am.fePort = await this.getAPIMakerFrontendPort();

        this.am.passCommunication = await this.getPassCommunication();
        this.am.passJWT = await this.getPassJWT();
        this.am.passDBEncryptDecrypt = await this.getPassDBEncryptDecrypt();

        if (this.config.installType === EInstallationType.SECONDARY) {
            this.am.secondary.serverName = await this.getSecondaryServerName();
            this.am.secondary.connectionStrings.mongodb = await this.getSecondaryMongoDBConnectionString();
            this.am.secondary.connectionStrings.redisInternal = await this.getSecondaryRedisInternalConnectionString();
            this.am.secondary.connectionStrings.redisExternal = await this.getSecondaryRedisExternalConnectionString();
        }

        if (!isDefaultInstallation) console.log(`——————————————————————————`);
    }

    async calculateMongoAndRedisConnectionStrings() {
        let mongoDBConnectionString: string;
        let redisConnectionStringInternal: string;
        let redisConnectionStringExternal: string;

        if (this.config.installMongo) {
            mongoDBConnectionString = `mongodb://${this.mongo.username}:${this.mongo.password}@127.0.0.1:${this.mongo.port}/api_maker_db?authSource=admin&replicaSet=rs0&directConnection=true`;
        } else mongoDBConnectionString = this.envFileD[EInstallEnv.am__mongo_db_connection];

        if (this.config.installRedis) {
            redisConnectionStringInternal = `{"nodes": [{port:${this.redis.port}, host:"127.0.0.1", pass: "${this.redis.password}"}]}`;
            redisConnectionStringExternal = `{"nodes": [{port:${this.redis.port}, host:"127.0.0.1", pass: "${this.redis.password}"}], redisValueExpireInSeconds: 7200, maxCharsResToCache: 1000000}`;
        } else {
            redisConnectionStringInternal = this.envFileD[EInstallEnv.am__redisInternal];
            redisConnectionStringExternal = this.envFileD[EInstallEnv.am__redisExternal];
        }

        return {
            mongoDBConnectionString,
            redisConnectionStringInternal,
            redisConnectionStringExternal,
        };
    }

    async writeEnvFileInConfigDirectory(
        serverName: string,
        mongoDBConnectionString: string,
        redisConnectionStringInternal: string,
        redisConnectionStringExternal: string,
    ) {
        const envFilePath = path.join(this.HOME, 'config', this.c.envFileName);

        // Take backup of .env
        const envFileBackupPath = path.join(this.HOME, 'config', this.c.envBackupFolder, `${this.c.envFileName}__${this.getCurrentDateTime()}`);
        if (fs.existsSync(envFilePath)) {
            const envFileContent = await fs.promises.readFile(envFilePath, { encoding: 'utf8' });
            await fs.promises.writeFile(envFileBackupPath, envFileContent, { encoding: 'utf8' });
            console.log(`✅  [Env Backup] : ${envFileBackupPath}`);
        }

        let fullExternalString = ``;
        if (redisConnectionStringExternal) fullExternalString = `am__redisExternal='${redisConnectionStringExternal}'`;

        await fs.promises.writeFile(envFilePath, [
            `# You can set environment variables in this file to override package.json "am" object values.`,
            `# Docs Link : https://www.npmjs.com/package/dotenv/v/16.0.3`,
            ``,
            `# Do not remove below environment variables.`,
            `NODE_PRESERVE_SYMLINKS=1`,
            `NODE_ENV=production`,
            ``,
            `# API Maker admin panel frontend will try to connect to backend on this host and "am__port" will be appended automatically.`,
            `BE_HOST_PORT="${this.config.fullUrlOfBE}" # 👈 http://127.0.0.1:38246 or https://example.com`,
            `BE_WS_HOST_PORT="${this.config.fullUrlOfWS}" # 👈 ws://127.0.0.1:38245 or wss://example.com`,
            ``,
            `# Required environment variables. You can set them in package.json also and remove from here.`,
            `am__serverName=${serverName} # To go inside the object in package.json am, you can use "__" double underscore.`,
            `am__processTitle=api_maker_be`,
            `am__logFilePath=/root/logs/api_maker_be.txt`,
            `am__port=${this.am.port}`,
            `am__wsPort=${this.am.wsPort}`,
            `am__cpuCount=AUTO`,
            `am__mongo_db_connection="${mongoDBConnectionString}"`,
            `am__redisInternal='${redisConnectionStringInternal}'`,
            `${fullExternalString}`,
            `am__passCommunication="${this.am.passCommunication}"`,
            `am__passJWT="${this.am.passJWT}"`,
            `am__passDBEncryptDecrypt="${this.am.passDBEncryptDecrypt}" # 👈 Set this random of 32 characters, it is used to encrypt/decrypt database & repository data.`,
            ``,
        ].join('\n'), { encoding: 'utf8' });
        console.log(`✅  Env file written to ${envFilePath}`);
    }

    async getAPIMakerBackendPort(): Promise<number> {
        const prompt = new NumberPrompt({
            message: ' Please enter port number to run API Maker backend service',
            initial: this.envFileD[EInstallEnv.am__port] || DEFAULT_BE_PORT,
            validate: async (userInput: number) => {
                if (userInput < 2000) return 'Port should be greater than 2000-60000';
                else if (userInput > 60000) return 'Port should be between 2000-60000';
                else if (this.mongo.port === userInput) return 'It should not be same as MongoDB port.';
                else if (this.redis.port === userInput) return 'It should not be same as Redis port.';

                const isPortFree = await this.isGivenPortFree(userInput);
                if (isPortFree) return true;
                else return `Port ${userInput} is not free.`;
            },
        });
        return isDefaultInstallation ? (this.envFileD[EInstallEnv.am__port] || DEFAULT_BE_PORT) : await prompt.run();
    }

    async getAPIMakerWSPort(): Promise<number> {
        const prompt = new NumberPrompt({
            message: ' Please enter port number to run API Maker backend WebSocket service',
            initial: this.envFileD[EInstallEnv.am__wsPort] || DEFAULT_WS_PORT,
            validate: async (userInput: number) => {
                if (userInput < 2000) return 'Port should be greater than 2000-60000';
                else if (userInput > 60000) return 'Port should be between 2000-60000';
                else if (this.mongo.port === userInput) return 'It should not be same as MongoDB port.';
                else if (this.redis.port === userInput) return 'It should not be same as Redis port.';
                else if (this.am.port === userInput || this.am.caddyAMPort === userInput || this.am.caddyAMWSPort === userInput || DEFAULT_BE_PORT === userInput) return 'It should not be same as API Maker backend service port.';

                const isPortFree = await this.isGivenPortFree(userInput);
                if (isPortFree) return true;
                else return `Port ${userInput} is not free.`;
            },
        });
        return isDefaultInstallation ? (this.envFileD[EInstallEnv.am__wsPort] || DEFAULT_WS_PORT) : await prompt.run();
    }

    async getAPIMakerFrontendPort(): Promise<number> {
        const prompt = new NumberPrompt({
            message: ' Please enter port number to run API Maker frontend (admin panel) service',
            initial: DEFAULT_FE_PORT,
            validate: async (userInput: number) => {
                if (userInput < 2000) return 'Port should be greater than 2000-60000';
                else if (userInput > 60000) return 'Port should be between 2000-60000';
                else if (this.mongo.port === userInput) return 'It should not be same as MongoDB port.';
                else if (this.redis.port === userInput) return 'It should not be same as Redis port.';
                else if (this.am.port === userInput || this.am.caddyAMPort === userInput || this.am.caddyAMWSPort === userInput || DEFAULT_BE_PORT === userInput) return 'It should not be same as API Maker backend service port.';
                else if (this.am.wsPort === userInput) return 'It should not be same as API Maker web socket service port.';

                const isPortFree = await this.isGivenPortFree(userInput);
                if (isPortFree) return true;
                else return `Port ${userInput} is not free.`;
            },
        });
        return isDefaultInstallation ? DEFAULT_FE_PORT : await prompt.run();
    }

    async getPassCommunication(): Promise<string> {
        let passCommunication: string;
        let appendText: string = '';
        if (this.config.installType === EInstallationType.PRIMARY) {
            passCommunication = this.envFileD[EInstallEnv.am__passCommunication] || this.getRandomString(20);
        } else if (this.config.installType === EInstallationType.SECONDARY) {
            passCommunication = this.envFileD[EInstallEnv.am__passCommunication];
            appendText = ' (Use value of primary server)';
        }

        const prompt = new Input({
            message: ` Please provide passCommunication${appendText}`,
            initial: passCommunication,
            validate: (userInput: string) => {
                if (userInput.length < 20) return 'Minimum length should be 20';

                if (this.isAlphaNumericalValidPass(userInput)) return true;
                return 'Password can only contain [a-z, A-Z, 0-9, _], special characters creates issue in setup automation process.';
            },
        });

        if (this.config.installType === EInstallationType.PRIMARY) {
            return isDefaultInstallation ? passCommunication : await prompt.run();
        } else if (this.config.installType === EInstallationType.SECONDARY) {
            return await prompt.run();
        }
    }

    async getPassJWT(): Promise<string> {
        let passJWT: string;
        let appendText: string = '';
        if (this.config.installType === EInstallationType.PRIMARY) {
            passJWT = this.envFileD[EInstallEnv.am__passJWT] || this.getRandomString(20);
        } else if (this.config.installType === EInstallationType.SECONDARY) {
            passJWT = this.envFileD[EInstallEnv.am__passJWT];
            appendText = ' (Use value of primary server)';
        }

        const prompt = new Input({
            message: ` Please provide passJWT${appendText}`,
            initial: passJWT,
            validate: (userInput: string) => {
                if (userInput.length < 20) return 'Minimum length should be 20';

                if (this.isAlphaNumericalValidPass(userInput)) return true;
                return 'Password can only contain [a-z, A-Z, 0-9, _], special characters creates issue in setup automation process.';
            },
        });

        if (this.config.installType === EInstallationType.PRIMARY) {
            return isDefaultInstallation ? passJWT : await prompt.run();
        } else if (this.config.installType === EInstallationType.SECONDARY) {
            return await prompt.run();
        }
    }

    async getPassDBEncryptDecrypt(): Promise<string> {
        let passDB: string;
        let appendText: string = '';
        if (this.config.installType === EInstallationType.PRIMARY) {
            if (this.config.is_QA_UAT_PROD_ENV) appendText = ' (Use value of DEV environment PRIMARY server)';
            passDB = this.envFileD[EInstallEnv.am__passDBEncryptDecrypt] || this.getRandomString(32);
        } else if (this.config.installType === EInstallationType.SECONDARY) {
            passDB = this.envFileD[EInstallEnv.am__passDBEncryptDecrypt];
            appendText = ' (Use value of primary server)';
        }

        const prompt = new Input({
            message: ` Please provide passDBEncryptDecrypt 32 chars${appendText}`,
            initial: passDB,
            validate: (userInput: string) => {
                if (userInput.length !== 32) return 'Length should be 32 characters';

                if (this.isAlphaNumericalValidPass(userInput)) return true;
                return 'Password can only contain [a-z, A-Z, 0-9, _], special characters creates issue in setup automation process.';
            },
        });

        if (this.config.installType === EInstallationType.PRIMARY) {
            if (this.config.is_QA_UAT_PROD_ENV) {
                this.printNoteOfPassDBEncryptDecrypt();
                return await prompt.run();
            } else {
                if (!isDefaultInstallation) this.printNoteOfPassDBEncryptDecrypt();
                return isDefaultInstallation ? passDB : await prompt.run();
            }
        } else if (this.config.installType === EInstallationType.SECONDARY) {
            this.printNoteOfPassDBEncryptDecrypt();
            return await prompt.run();
        }
    }

    printNoteOfPassDBEncryptDecrypt() {
        console.log(colors.red(`Note :`), colors.cyan(`Value of passDBEncryptDecrypt should be same for all environments of one git repository project.`));
    }

    async getSecondaryServerName(): Promise<string> {
        const serverName = 'secondary_1';
        const prompt = new Input({
            message: ` Please provide secondary server name`,
            initial: serverName,
            validate: (userInput: string) => {
                if (!userInput || userInput.length < 2) return 'Please provide valid server name.';
                return true;
            },
        });
        return await prompt.run();
    }

    async getSecondaryMongoDBConnectionString(): Promise<string> {
        const mongoConnectionString = this.envFileD[EInstallEnv.am__mongo_db_connection];
        const prompt = new Input({
            message: ` Please provide API Maker's mongodb connection string`,
            initial: mongoConnectionString,
            validate: async (userInput: string) => {
                const isValid = await this.validateMongoDBConnectionString(userInput);
                if (userInput.startsWith('mongo')) return isValid;
                else {
                    console.log(colors.blue(`\nUnable to connect to MongoDB. The user may have provided an encrypted connection string. Proceeding with the installation.`));
                    return true;
                }
            },
        });
        return await prompt.run();
    }

    async getSecondaryRedisInternalConnectionString(): Promise<string> {
        const internalRedisConnectionString = this.envFileD[EInstallEnv.am__redisInternal];
        const prompt = new Input({
            message: ` Please provide API Maker's internal redis connection string`,
            initial: internalRedisConnectionString,
            validate: async (userInput: string) => {
                // canConnectToRedis() answers true, or the reason it could not connect : the string is taken either way.
                const isValid = await this.canConnectToRedis(userInput);
                if (isValid !== true) {
                    console.log(colors.blue(`\nUnable to connect to Redis. The user may have provided an encrypted credentials. Proceeding with the installation.`));
                }
                return true;
            },
        });
        return await prompt.run();
    }

    async getSecondaryRedisExternalConnectionString(): Promise<string> {
        const internalRedisConnectionString = this.envFileD[EInstallEnv.am__redisExternal];
        const prompt = new Input({
            message: ` Please provide External redis connection string (Optional)`,
            initial: internalRedisConnectionString,
            validate: async (userInput: string) => {
                if (!userInput || !userInput.trim()) return true; // It is optional.
                const isValid = await this.canConnectToRedis(userInput);
                if (isValid !== true) {
                    console.log(colors.blue(`\nUnable to connect to Redis. The user may have provided an encrypted credentials. Proceeding with the installation.`));
                }
                return true;
            },
        });
        return await prompt.run();
    }

    // </editor-fold>

    async syncEnvDataInFrontend() {
        await SetEnvInFrontend.main(globalData.appRoot, path.join(this.HOME, 'config', '.env'));
    }

    /**
     * systemd runs API Maker as the service api_maker_be : it starts it now, when the server boots, and again
     * whenever it stops. main.js runs the workers of API Maker (cluster module) and starts again those that exit.
     */
    async startAPIMakerBackendProcess() {
        if (this.config.keepPM2) return await this.startAPIMakerBackendProcessWithPM2();
        this.showLoading('Starting API Maker backend...');

        // Start command duplicate // Stop command duplicate
        this.config.startAMCommand = `systemctl start ${SERVICE_BE}`;
        this.config.stopAMCommand = `systemctl stop ${SERVICE_BE}`;

        await this.writeAPIMakerServiceFiles();
        await this.tryCommand(this.config.stopAMCommand);
        await this.runCommandSilent([
            `set -e`,
            `rm -rf ${this.HOME}/logs/api_maker_be.txt`,
            `systemctl daemon-reload`,
            `systemctl enable --quiet ${SERVICE_BE}`,
            `systemctl restart ${SERVICE_BE}`,
            `systemctl enable --quiet ${SERVICE_LOGROTATE}.timer`,
            `systemctl restart ${SERVICE_LOGROTATE}.timer`,
        ].join('\n'), '/');

        this.hideLoading();
        console.log(`🚀  API Maker backend process started.`);
    }

    /**
     * What systemd runs API Maker with : its unit and its environment, the preload that puts the time in front
     * of every line of its log, and the rotation of that log (logrotate, run by a timer). The files below
     * ~/config are written again on every installation, so change the settings of API Maker in ~/config/.env.
     */
    async writeAPIMakerServiceFiles() {
        const serviceDir = path.join(this.HOME, 'config', this.c.serviceFolder);
        const envFilePath = path.join(serviceDir, `${SERVICE_BE}.env`);
        const logTimePath = path.join(serviceDir, 'log-time.js');
        const logrotateConfPath = path.join(serviceDir, 'logrotate.conf');
        const logFilePath = path.join(this.HOME, 'logs', 'api_maker_be.txt');
        await fs.promises.mkdir(serviceDir, { recursive: true });

        const execStart = [
            path.join(this.NODE_HOME, 'node'),
            `--max-old-space-size=${this.getNodejsMaxOldSpaceValue()}`,
            '--require', logTimePath,
            'main.js',
            `--envPath=${path.join(this.HOME, 'config', this.c.envFileName)}`,
            `--logFilePath=${logFilePath}`,
        ].map(arg => this.systemdArg(arg)).join(' ');

        // systemd 254 and newer (Ubuntu 24.04) wait longer after each crash in a row. Older ones wait RestartSec every time.
        const restartBackOff = this.systemdVersion >= 254 ? [
            `# After each crash in a row it waits a bit longer, up to 30 seconds.`,
            `RestartSteps=10`,
            `RestartMaxDelaySec=30s`,
        ] : [];

        await fs.promises.writeFile(path.join(SYSTEMD_DIR, `${SERVICE_BE}.service`), [
            `# Written by the API Maker installer : API Maker, run by systemd. It starts when the server boots and`,
            `# again whenever it stops; what it prints goes to ${logFilePath}.`,
            `# The installer writes this file again every time it runs : the settings of API Maker are in ${path.join(this.HOME, 'config', this.c.envFileName)}.`,
            ``,
            `[Unit]`,
            `Description=API Maker`,
            `Documentation=https://docs.apimaker.dev`,
            `Wants=network-online.target`,
            `After=network-online.target docker.service`,
            `# It never gives up : a database that is down for a while must not leave API Maker stopped.`,
            `StartLimitIntervalSec=0`,
            ``,
            `[Service]`,
            `Type=exec`,
            `User=root`,
            `WorkingDirectory=${globalData.appRoot}`,
            `EnvironmentFile=${envFilePath}`,
            `# main.js runs the workers of API Maker, one per processor core (cluster module), and starts again those that stop.`,
            `ExecStart=${execStart}`,
            `StandardOutput=append:${logFilePath}`,
            `StandardError=append:${logFilePath}`,
            `Restart=always`,
            `RestartSec=1s`,
            ...restartBackOff,
            `# Every process gets SIGTERM : the workers flush their logs and leave Redis. What still runs then is killed.`,
            `KillMode=control-group`,
            `TimeoutStopSec=30s`,
            `# A worker the kernel kills for its memory is started again by API Maker, the others keep serving.`,
            `OOMPolicy=continue`,
            `LimitNOFILE=infinity`,
            `LimitNPROC=infinity`,
            ``,
            `[Install]`,
            `WantedBy=multi-user.target`,
            ``,
        ].join('\n'), { encoding: 'utf8' });

        // The language and time zone of the shell this installer runs in go with API Maker, so dates and numbers
        // formatted by custom code stay what they were on a server that ran it from that shell before.
        const env: { [name: string]: string } = { HOME: this.HOME, PATH: this.getServicePath() };
        for (const name of ['LANG', 'LANGUAGE', 'LC_ALL', 'LC_CTYPE', 'LC_NUMERIC', 'LC_TIME', 'LC_COLLATE', 'LC_MONETARY', 'LC_MESSAGES', 'TZ']) {
            if (process.env[name]) env[name] = process.env[name];
        }
        await fs.promises.writeFile(envFilePath, [
            `# Written by the API Maker installer : the environment of ${SERVICE_BE}.service.`,
            `# The settings of API Maker are in ${path.join(this.HOME, 'config', this.c.envFileName)}.`,
            ...Object.keys(env).map(name => `${name}=${this.systemdEnvValue(env[name])}`),
            ``,
        ].join('\n'), { encoding: 'utf8', mode: 0o600 });

        await fs.promises.writeFile(logTimePath, LOG_TIME_JS, { encoding: 'utf8' });

        await fs.promises.writeFile(logrotateConfPath, [
            `# Written by the API Maker installer : the log of API Maker is rotated past ${this.c.logMaxMB} MB, the last ${this.c.logKeep}`,
            `# are kept compressed. systemd keeps it open : it is copied, then emptied (copytruncate).`,
            `${logFilePath} {`,
            `    size ${this.c.logMaxMB}M`,
            `    rotate ${this.c.logKeep}`,
            `    compress`,
            `    copytruncate`,
            `    missingok`,
            `    notifempty`,
            `    su root root`,
            `}`,
            ``,
        ].join('\n'), { encoding: 'utf8' });

        await fs.promises.writeFile(path.join(SYSTEMD_DIR, `${SERVICE_LOGROTATE}.service`), [
            `# Written by the API Maker installer : rotates the log of API Maker, run by ${SERVICE_LOGROTATE}.timer.`,
            ``,
            `[Unit]`,
            `Description=Rotate the log of API Maker`,
            ``,
            `[Service]`,
            `Type=oneshot`,
            `ExecStart=${this.systemdArg(this.logrotatePath)} --state ${this.systemdArg(path.join(serviceDir, 'logrotate.status'))} ${this.systemdArg(logrotateConfPath)}`,
            ``,
        ].join('\n'), { encoding: 'utf8' });

        await fs.promises.writeFile(path.join(SYSTEMD_DIR, `${SERVICE_LOGROTATE}.timer`), [
            `# Written by the API Maker installer : checks the size of the log of API Maker every 5 minutes.`,
            ``,
            `[Unit]`,
            `Description=Rotate the log of API Maker`,
            ``,
            `[Timer]`,
            `OnCalendar=*:0/5`,
            `AccuracySec=30s`,
            ``,
            `[Install]`,
            `WantedBy=timers.target`,
            ``,
        ].join('\n'), { encoding: 'utf8' });
    }

    /**
     * The PATH of API Maker : Node.js first (the one this installer runs with), the Oracle client, then the
     * PATH of this installer, so what API Maker starts (npm, docker, d2...) is found.
     */
    getServicePath(): string {
        const dirs = [
            this.NODE_HOME,
            '/opt/oracle/instantclient',
            ...(process.env.PATH || '').split(':'),
            '/usr/local/sbin', '/usr/local/bin', '/usr/sbin', '/usr/bin', '/sbin', '/bin',
        ];
        return dirs.filter((dir, index) => dir && path.isAbsolute(dir) && dirs.indexOf(dir) === index).join(':');
    }

    /**
     * A word of a systemd command line : % and $ are systemd's own, and a word with spaces is quoted.
     */
    systemdArg(arg: string): string {
        const escaped = arg.replace(/%/g, '%%').replace(/\$/g, '$$$$');
        if (escaped && !/[\s"'\\]/.test(escaped)) return escaped;
        return `"${escaped.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
    }

    /**
     * A value of a systemd environment file.
     */
    systemdEnvValue(value: string): string {
        return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ')}"`;
    }

    /**
     * The admin panel is a folder of files. Caddy serves it when it is installed. Without Caddy, a small server
     * of its own does, run by systemd as the service api_maker_fe. A secondary server has no admin panel.
     */
    async startAPIMakerFrontendProcess() {
        if (this.config.keepPM2) return await this.startAPIMakerFrontendProcessWithPM2();
        const unitPath = path.join(SYSTEMD_DIR, `${SERVICE_FE}.service`);
        const serverPath = path.join(this.HOME, 'config', this.c.serviceFolder, 'admin-panel-server.js');
        const logFilePath = path.join(this.HOME, 'logs', 'api_maker_fe.txt');
        this.config.startAMFECommand = `systemctl start ${SERVICE_FE}`;
        this.config.stopAMFECommand = `systemctl stop ${SERVICE_FE}`;

        if (!this.hasAdminPanelService()) {
            // The server of an earlier installation, on which Caddy was not installed, goes.
            if (fs.existsSync(unitPath)) {
                await this.tryCommand(`systemctl disable --quiet --now ${SERVICE_FE}`);
                await fs.promises.rm(unitPath, { force: true });
                await fs.promises.rm(serverPath, { force: true });
                await this.tryCommand(`systemctl daemon-reload`);
            }
            return;
        }

        this.showLoading('Starting API Maker frontend...');
        await fs.promises.mkdir(path.dirname(serverPath), { recursive: true });
        await fs.promises.writeFile(serverPath, ADMIN_PANEL_SERVER_JS, { encoding: 'utf8' });

        const execStart = [path.join(this.NODE_HOME, 'node'), serverPath, path.join(globalData.appRoot, 'dist'), String(this.am.fePort)]
            .map(arg => this.systemdArg(arg)).join(' ');
        await fs.promises.writeFile(unitPath, [
            `# Written by the API Maker installer : the admin panel of API Maker, served on port ${this.am.fePort}. systemd starts it`,
            `# when the server boots and again whenever it stops. The installer writes this file again every time it runs.`,
            ``,
            `[Unit]`,
            `Description=API Maker admin panel`,
            `Documentation=https://docs.apimaker.dev`,
            `Wants=network-online.target`,
            `After=network-online.target`,
            `StartLimitIntervalSec=0`,
            ``,
            `[Service]`,
            `Type=exec`,
            `User=root`,
            `ExecStart=${execStart}`,
            `StandardOutput=append:${logFilePath}`,
            `StandardError=append:${logFilePath}`,
            `Restart=always`,
            `RestartSec=1s`,
            ``,
            `[Install]`,
            `WantedBy=multi-user.target`,
            ``,
        ].join('\n'), { encoding: 'utf8' });

        await this.tryCommand(this.config.stopAMFECommand);
        await this.runCommandSilent([
            `set -e`,
            `systemctl daemon-reload`,
            `systemctl enable --quiet ${SERVICE_FE}`,
            `systemctl restart ${SERVICE_FE}`,
        ].join('\n'), '/');
        this.hideLoading();

        console.log(`🚀  API Maker frontend process started.`);
    }

    hasAdminPanelService(): boolean {
        return this.config.installType === EInstallationType.PRIMARY && !this.config.installCaddyServer;
    }

    /**
     * Stops API Maker and the server of its admin panel when they run. A service that does not exist yet is not an error.
     */
    async stopAPIMakerServices() {
        for (const service of [SERVICE_BE, SERVICE_FE]) {
            await this.tryCommand(`systemctl stop ${service}`);
        }
    }

    /**
     * A server installed before systemd ran API Maker runs it with PM2. API Maker is taken out of PM2, here
     * and in the list PM2 starts when the server boots : its ports are free for the systemd services, and
     * PM2 does not start it a second time after a reboot. When PM2 has nothing else to run, it is stopped
     * and no longer starts at boot. Whatever else it runs stays as it is.
     */
    async removeAPIMakerFromPM2() {
        const dumpFilePath = path.join(this.HOME, '.pm2', 'dump.pm2');
        const pm2 = await this.findPM2();
        const isDaemonRunning = await this.isPM2DaemonRunning();
        const saved = this.readPM2SavedProcesses();
        const isSaved = saved.some(one => PM2_PROCESSES.includes(one && one.name));

        let left: string[] | null; // What PM2 still has to run, null when it can not be told.
        if (pm2 && isDaemonRunning) {
            let removed = false;
            for (const name of PM2_PROCESSES) {
                removed = (await this.commandSucceeds(`${pm2} delete ${name}`)) || removed; // Fails when PM2 does not run it.
            }
            if (!removed && !isSaved) return;

            await this.tryCommand(`${pm2} save --force`);
            left = this.parsePM2ProcessNames(await this.tryCommand(`${pm2} jlist`));
            if (left && left.length === 0) await this.tryCommand(`${pm2} kill`);
        } else {
            // PM2 does not run : only its saved list can start API Maker, at the next boot.
            if (!isSaved) return;

            const kept = saved.filter(one => !PM2_PROCESSES.includes(one && one.name));
            await fs.promises.writeFile(dumpFilePath, JSON.stringify(kept, null, 2), { encoding: 'utf8' });
            left = kept.map(one => one && one.name);
        }

        if (left && left.length === 0) {
            // "pm2 startup" names its unit after the user : pm2-root.service.
            const units = (await this.tryCommand(`systemctl list-unit-files --no-legend 'pm2-*.service'`))
                .split('\n').map(line => line.trim().split(/\s+/)[0]).filter(unit => !!unit);
            for (const unit of units) await this.tryCommand(`systemctl disable --quiet --now ${unit}`);
        }
        console.log(`✅  API Maker taken out of PM2 : systemd runs it from now on.${left && left.length ? ` PM2 keeps what else it runs : ${left.join(', ')}` : ''}`);
    }

    /**
     * Where pm2 is, empty when it is not installed. The installer used to install it with Volta.
     */
    async findPM2(): Promise<string> {
        return (await this.tryCommand(`command -v pm2 || ls ${this.HOME}/.volta/bin/pm2`)).trim().split('\n')[0];
    }

    async isPM2DaemonRunning(): Promise<boolean> {
        return !!(await this.tryCommand(`pgrep -f "PM2 v[0-9.]*: God Daemon"`)).trim();
    }

    /**
     * The processes PM2 starts when the server boots ("pm2 save"), empty when it saved nothing.
     */
    readPM2SavedProcesses(): any[] {
        try {
            const saved = JSON.parse(fs.readFileSync(path.join(this.HOME, '.pm2', 'dump.pm2'), { encoding: 'utf8' }));
            return Array.isArray(saved) ? saved : [];
        } catch (e) {
            return [];
        }
    }

    /**
     * Where pm2 is when it runs API Maker on this server, or starts it at the next boot. Empty otherwise.
     */
    async findPM2OfAPIMaker(): Promise<string> {
        const pm2 = await this.findPM2();
        if (!pm2) return '';

        if (this.readPM2SavedProcesses().some(one => PM2_PROCESSES.includes(one && one.name))) return pm2;
        if (!(await this.isPM2DaemonRunning())) return '';
        const running = this.parsePM2ProcessNames(await this.tryCommand(`${pm2} jlist`)) || [];
        return running.some(name => PM2_PROCESSES.includes(name)) ? pm2 : '';
    }

    /**
     * PM2 keeps running API Maker : the systemd services of an installation that used them go, so API Maker
     * is not started twice.
     */
    async removeAPIMakerFromSystemd() {
        const units = [`${SERVICE_BE}.service`, `${SERVICE_FE}.service`, `${SERVICE_LOGROTATE}.timer`, `${SERVICE_LOGROTATE}.service`];
        let removed = false;
        for (const unit of units) {
            const unitPath = path.join(SYSTEMD_DIR, unit);
            if (!fs.existsSync(unitPath)) continue;
            await this.tryCommand(`systemctl disable --quiet --now ${unit}`);
            await fs.promises.rm(unitPath, { force: true });
            removed = true;
        }
        if (removed) await this.tryCommand(`systemctl daemon-reload`);
    }

    // <editor-fold desc="PM2 keeps running API Maker : a server installed before systemd ran it, where the user chose to keep PM2">
    async startAPIMakerBackendProcessWithPM2() {
        this.showLoading('Starting API Maker backend...');
        const nodeProcessSizeShouldBe = this.getNodejsMaxOldSpaceValue();

        // Start command duplicate // Stop command duplicate
        this.config.stopAMCommand = `${this.PM2_HOME}/pm2 delete api_maker_be`;
        this.config.startAMCommand = `cd ${globalData.appRoot} && export PATH=${this.NODE_HOME}:/opt/oracle/instantclient:$PATH && ${this.PM2_HOME}/pm2 -a start main.js --no-pmx --no-vizion --node-args="--max-old-space-size=${nodeProcessSizeShouldBe}" --name api_maker_be --log "${this.HOME}/logs/api_maker_be.txt" --log-date-format 'DD-MM-YYYY HH:mm:ss Z' -- --envPath=${this.HOME}/config/.env --logFilePath=${this.HOME}/logs/api_maker_be.txt`;

        await this.runCommandSilent([
            `cd ${globalData.appRoot}`,
            `${this.PM2_HOME}/pm2 kill`,
            `rm -rf ${this.HOME}/.pm2`,
            `export PATH=${this.NODE_HOME}:/opt/oracle/instantclient:$PATH`,

            this.config.stopAMCommand, // It will kill itself
            `rm -rf ${this.HOME}/logs/api_maker_be.txt`,
            `${this.PM2_HOME}/pm2 update`,
            this.config.startAMCommand,
        ].join('\n'), '/');

        this.hideLoading();
        console.log(`🚀  API Maker backend process started.`);
    }

    /**
     * Caddy serves the admin panel when it is installed. Without it, PM2 does. A secondary server has no admin panel.
     */
    async startAPIMakerFrontendProcessWithPM2() {
        this.showLoading('Starting API Maker frontend...');
        this.config.stopAMFECommand = `${this.PM2_HOME}/pm2 delete api_maker_fe`;
        this.config.startAMFECommand = `cd ${globalData.appRoot}/dist && ${this.PM2_HOME}/pm2 serve --spa --port ${this.am.fePort} --name api_maker_fe --log "~/logs/api_maker_fe.txt"`;

        await this.runCommandSilent([
            this.config.stopAMFECommand, // It will kill itself
            this.hasAdminPanelService() ? this.config.startAMFECommand : '',
            `${this.PM2_HOME}/pm2 update`
        ].join('\n'), '/');
        this.hideLoading();

        if (this.hasAdminPanelService()) console.log(`🚀  API Maker frontend process started.`);
    }

    async startPM2ProcessOnRestart() {
        await this.runCommandSilent([
            `export PATH=${this.NODE_HOME}:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:/usr/local/games:/snap/bin`,
            `${this.PM2_HOME}/pm2 startup`,
            `systemctl enable pm2-root`,
            `${this.PM2_HOME}/pm2 save`,
        ].join('\n'), '/');
    }

    async printPM2ProcessList() {
        const pm2List = await this.runCommandSilent([
            `${this.PM2_HOME}/pm2 list`,
        ].join('\n'), '/');
        console.log('');
        console.log(pm2List);
    }

    // </editor-fold>

    /**
     * Names of the processes "pm2 jlist" lists, null when its output can not be read. PM2 may print notices before its JSON.
     */
    parsePM2ProcessNames(output: string): string[] | null {
        const jsonLine = (output || '').split('\n').map(line => line.trim()).filter(line => line.startsWith('[')).pop();
        try {
            return JSON.parse(jsonLine).map((one: any) => one && one.name).filter((name: string) => !!name);
        } catch (e) {
            return null;
        }
    }

    async isPort80Free() {
        const isPort80FreeOut = await this.isGivenPortFree(80);
        if (isPort80FreeOut) console.log(`✅  Port 80 is available.`);
        else {
            try {
                await this.runCommandSilent(`caddy version`, '/');
                await this.stopCaddy(false);
            } catch (e) {
            }
            const isPort80FreeOutTemp = await this.isGivenPortFree(80);
            if (!isPort80FreeOutTemp) throw `❌ Port 80 is not free.`;
            else console.log(`✅  Port 80 is available.`);
        }
    }

    async installCaddyIfNotInstalled() {
        try {
            const caddyVersionOutput = await this.runCommandSilent(`caddy version`, '/');
            console.log(`✅  ${caddyVersionOutput.trim()}`);
        } catch (e) {
            this.showLoading('Installing Caddy...');
            // The pinned package versions below only exist on Ubuntu 22.04, so install them
            // unpinned - Ubuntu 24.04 / 26.04 ship different versions of the same packages.
            await this.runCommandSilent([
                // "gnupg" provides the gpg binary used below, it is not part of a minimal
                // Ubuntu 24.04 / 26.04 image.
                `apt-get install -y debian-keyring debian-archive-keyring apt-transport-https ca-certificates curl gnupg`,
                ``,
                `curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --batch --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg`,
                `curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list > /dev/null`,
                `apt-get update -yq`,
                ``,
                `apt-get install -y caddy=${this.c.caddyVersion} || apt-get install -y caddy`,
            ].join('\n'), '/');
            this.hideLoading();
            console.log(`✅  Caddy installed`);
        }
    }

    calculateURLs() {
        // They are used to print at the end.
        if (this.config.installCaddyServer) {
            if (this.config.installSSL) {
                this.config.fullUrlOfBE = `https://${this.config.beHost}`;
                this.config.fullUrlOfWS = `wss://${this.config.beWSHost}`;
            } else {
                this.config.fullUrlOfBE = `http://${this.config.IP}:${this.am.caddyAMPort}`;
                this.config.fullUrlOfWS = `ws://${this.config.IP}:${this.am.caddyAMWSPort}`;
            }
        } else {
            this.config.fullUrlOfBE = `http://${this.config.IP}:${this.am.port}`;
            this.config.fullUrlOfWS = `ws://${this.config.IP}:${this.am.wsPort}`;
        }

        if (this.config.installType === EInstallationType.PRIMARY) {
            if (this.config.installCaddyServer) {
                if (this.config.installSSL) this.config.fullUrlOfFE = `https://${this.config.feHost}`;
                else this.config.fullUrlOfFE = `http://${this.config.IP}:80`;
            } else this.config.fullUrlOfFE = `http://${this.config.IP}:${DEFAULT_FE_PORT}`;
        }
    }

    /**
     * Installation process overrides Caddyfile.
     *
     * Get JSON from caddyfile using below tool
     * https://caddapto.vercel.app/
     *
     * caddy adapt —config Caddyfile —adapter Caddyfile
     *  -- It will print JSON output of Caddyfile.
     *  caddy adapt --config /path/to/Caddyfile --pretty
     *
     */
    async writeCaddyFile() {
        const caddyFilePath = path.join(this.HOME, 'config', this.c.CaddyfileName);

        // Take backup of caddyfile
        const caddyFileBackupPath = path.join(this.HOME, 'config', this.c.CaddyfileBackupFolder, `${this.c.CaddyfileName}__${this.getCurrentDateTime()}`);
        if (fs.existsSync(caddyFilePath)) {
            const caddyFileContent = await fs.promises.readFile(caddyFilePath, { encoding: 'utf8' });
            await fs.promises.writeFile(caddyFileBackupPath, caddyFileContent, { encoding: 'utf8' });
            console.log(`    ✔ [Backup] : ${caddyFileBackupPath}`);
        }

        let feSection = [];
        const secondaryBackends = await this.getExistingSecondaryServers(this.am.port);
        const secondaryBackendsWS = await this.getExistingSecondaryServers(this.am.wsPort);

        if (this.config.installType === EInstallationType.PRIMARY) {
            feSection = [
                `${this.config.fullUrlOfFE} {`,
                `    root * ${globalData.appRoot}/dist`,
                `    file_server`,
                `    encode zstd gzip`,
                `    try_files {path} /`,
                `}`,
            ];
        }

        let fullUrlOfWSForCaddy: string = this.config.fullUrlOfWS;
        fullUrlOfWSForCaddy = fullUrlOfWSForCaddy
            .replace('ws://', 'http://')
            .replace('wss://', 'https://');

        await fs.promises.writeFile(caddyFilePath, [
            ``,
            `{`,
            `    # Disable admin API`,
            `    admin off`,
            ``,
            `    log {`,
            `        level ERROR`,
            `        output discard`,
            `    }`,
            `}`,
            ``,
            `${this.config.fullUrlOfBE} {`,
            `    reverse_proxy 127.0.0.1:${this.am.port} ${secondaryBackends}`,
            `}`,
            ``,
            `${fullUrlOfWSForCaddy} {`,
            `    reverse_proxy 127.0.0.1:${this.am.wsPort} ${secondaryBackendsWS}`,
            `}`,
            ``,
            ...feSection,
            ``,
            ``,
        ].join('\n'), { encoding: 'utf8' });
        console.log(`    ✔ [Write] : ${caddyFilePath}`);
        if (secondaryBackends) console.log(`        ✔ [Secondary Servers BE] : ${secondaryBackends}`);
        if (secondaryBackends) console.log(`        ✔ [Secondary Servers WS] : ${secondaryBackendsWS}`);
    }

    async getExistingSecondaryServers(port: number) {
        const caddyFilePath = path.join(this.HOME, 'config', this.c.CaddyfileName);
        let secondaryServers = '';
        const reverseProxyLine = `reverse_proxy 127.0.0.1:${port}`;

        if (fs.existsSync(caddyFilePath)) {
            const content = fs.readFileSync(caddyFilePath, { encoding: 'utf8' });
            const lines = content.split('\n');
            for (const line of lines) {
                if (line.indexOf(reverseProxyLine) >= 0) {
                    secondaryServers = line.replace(reverseProxyLine, '').trim();
                }
            }
        }

        return secondaryServers;
    }

    async restartCaddy() {
        const caddyConfigPath = path.join(this.HOME, 'config', this.c.CaddyfileName);
        await this.stopCaddy(false);
        // caddy run --config caddyfile.json // this is working fine for json file no need to pass jsonc adapter.
        this.runCommandSilent([
            `/usr/bin/caddy start --config ${caddyConfigPath}`,
        ].join('\n'), '/').then();
        console.log(`✅  ${caddyConfigPath}`);
    }

    async stopCaddy(printStopLog: boolean) {
        try {
            await this.runCommandSilent([
                `/usr/bin/caddy stop > /dev/null`,
                `/usr/bin/systemctl stop caddy > /dev/null`,
                `pkill caddy`,
            ].join('\n'), '/');
            await this.sleep(2000);
            if (printStopLog) console.log(`✅  Caddy service stopped and ports released.`);
        } catch (e) {
        }
    }

    async printAPIMakerProcesses() {
        if (this.config.keepPM2) {
            await this.startPM2ProcessOnRestart();
            await this.printPM2ProcessList();
        } else await this.printAPIMakerServices();
    }

    /**
     * What systemd says about API Maker : whether it runs, and whether it starts when the server boots.
     */
    async printAPIMakerServices() {
        const services = this.hasAdminPanelService() ? [SERVICE_BE, SERVICE_FE] : [SERVICE_BE];
        const table: { [service: string]: { [column: string]: string } } = {};
        let isBackendRunning = false;

        for (const service of services) {
            const output = await this.tryCommand(`systemctl show ${service} --property=ActiveState,SubState,UnitFileState,MainPID,NRestarts`);
            const info: { [property: string]: string } = {};
            for (const line of output.split('\n')) {
                const index = line.indexOf('=');
                if (index > 0) info[line.substring(0, index)] = line.substring(index + 1).trim();
            }
            if (service === SERVICE_BE) isBackendRunning = info.ActiveState === 'active';
            table[`${service}.service`] = {
                'Status': `${info.ActiveState || 'unknown'} (${info.SubState || 'unknown'})`,
                'Starts at boot': info.UnitFileState || 'unknown',
                'PID': info.MainPID || '',
                'Restarts': info.NRestarts || '0',
            };
        }

        console.log('');
        console.log(colors.cyan('———— # API Maker, run by systemd ————'));
        console.table(table);
        if (!isBackendRunning) {
            console.log(`⚠️  API Maker is not running. See : systemctl status ${SERVICE_BE}  and  tail -n 50 ${this.HOME}/logs/api_maker_be.txt`);
        }
    }

    /**
     * logrotate rotates the log of API Maker. Ubuntu servers come with it, minimal images may not.
     */
    async installLogrotate() {
        let logrotatePath = (await this.tryCommand(`command -v logrotate`)).trim();
        if (logrotatePath) {
            console.log(`✅  logrotate`);
        } else {
            this.showLoading('Installing logrotate...');
            await this.runCommandSilent(`apt-get install -y logrotate`, '/');
            logrotatePath = (await this.tryCommand(`command -v logrotate`)).trim();
            this.hideLoading();
            console.log(`✅  logrotate installed`);
        }
        if (logrotatePath) this.logrotatePath = logrotatePath;
    }

    printAllSetupConfigurations() {
        console.log('\n');
        console.log(colors.cyan(`———— # Setup Configurations (Saved in ${this.HOME}/config/.env file) ————`));

        let onlyPrimaryFields = {};
        if (this.config.installType === EInstallationType.PRIMARY) {
            let fePort: number;
            if (this.config.installCaddyServer) {
                if (this.config.installSSL) fePort = 443;
                else fePort = 80;
            } else fePort = this.am.fePort;

            onlyPrimaryFields = {
                'MongoDB Port': this.mongo.port || '',
                'MongoDB Username': this.mongo.username || '',
                'MongoDB Password': this.mongo.password || '',
                'Redis Port': this.redis.port || '',
                'Redis Password': this.redis.password || '',
                'AM Frontend Port': fePort.toString(),
            };
        }

        console.table({
            'Installation Directory': globalData.appRoot,
            'Config Directory': `${this.HOME}/config`,
            'Logs Directory': `${this.HOME}/logs`,
            'Docker Data Directory': `${this.HOME}/docker-data`,
            '—————————————————————————————': `—————————————————————————————`,
            IP: this.config.IP,
            ...onlyPrimaryFields,
            'AM Port': this.am.port,
            'AM WebSocket Port': this.am.wsPort,
            'Caddy AM Port': this.am.caddyAMPort,
            'Caddy AM WebSocket Port': this.am.caddyAMWSPort,
            'Pass Communication': this.am.passCommunication,
            'Password JWT': this.am.passJWT,
            'Password DB Encrypt Decrypt': this.am.passDBEncryptDecrypt,
        });
    }

    printEndpointSummary() {
        console.log('');
        console.log(colors.cyan('———— # Important URLs ————'));

        let onlyPrimaryFields = {};
        if (this.config.installType === EInstallationType.PRIMARY) {
            onlyPrimaryFields = {
                'Frontend Admin Panel': this.config.fullUrlOfFE,
            };
        }

        console.table({
            ...onlyPrimaryFields,
            'Backend APIs': this.config.fullUrlOfBE,
            'Backend WebSocket endpoint': this.config.fullUrlOfWS,
        });
    }

    printDefaultUsers() {
        console.log('\n');
        console.log(colors.cyan('———— # Default User Credentials ————'));
        console.table({
            'root@root.com': `R00t_123456789`,
            'admin@admin.com': `Admin_123456789`,
        });
    }

    printStartAndStopCommands() {
        console.log('\n');
        console.log(colors.cyan('———— # Commands to start/stop API Maker processes ————'));
        console.log('————————————————————————————————————————————————————————————————');
        console.log(`[START] : ${this.config.startAMCommand}`);
        console.log('');
        console.log(`[STOP] : ${this.config.stopAMCommand}`);
        if (!this.config.keepPM2) {
            console.log('');
            console.log(`[RESTART] : systemctl restart ${SERVICE_BE}`);
            console.log('');
            console.log(`[STATUS] : systemctl status ${SERVICE_BE}`);
            console.log('');
            console.log(`[LOGS] : tail -f ${this.HOME}/logs/api_maker_be.txt`);
            if (this.hasAdminPanelService()) {
                console.log('');
                console.log(`[ADMIN PANEL START] : ${this.config.startAMFECommand}`);
                console.log('');
                console.log(`[ADMIN PANEL STOP] : ${this.config.stopAMFECommand}`);
            }
        }
        console.log('————————————————————————————————————————————————————————————————');
    }

    printSecondaryServerAttachInformation() {
        let beHostPort: string, wsHostPort: string;
        if (this.config.installCaddyServer) {
            if (this.config.installSSL) {
                beHostPort = `${this.config.beHost}:${this.am.port}`;
                wsHostPort = `${this.config.beWSHost}:${this.am.wsPort}`;
            } else {
                beHostPort = `${this.config.IP}:${this.am.port}`;
                wsHostPort = `${this.config.IP}:${this.am.wsPort}`;
            }
        } else {
            beHostPort = `${this.config.IP}:${this.am.port}`;
            wsHostPort = `${this.config.IP}:${this.am.wsPort}`;
        }

        const caddyConfigPath = path.join(this.HOME, 'config', this.c.CaddyfileName);
        const caddyStartCommand = `/usr/bin/caddy start --config ${caddyConfigPath}`;
        const caddyStartCommandForeground = `/usr/bin/caddy run --config ${caddyConfigPath}`;

        console.log('\n');
        console.log(colors.red('———— # Attach secondary server to primary server ————'));
        console.log('————————————————————————————————————————————————————————————————');
        console.log(`👉  You can directly hit APIs of this secondary server.`);
        console.log(`    Although if you want to keep one endpoint for all APIs, modify one line in "~/config/Caddyfile" of primary server as below.`);
        console.log(`[CHANGE] : "reverse_proxy 127.0.0.1:38246" -> "reverse_proxy 127.0.0.1:38246 __all_secondary_servers_list__"`);
        console.log(`[CHANGE] : "reverse_proxy 127.0.0.1:38245" -> "reverse_proxy 127.0.0.1:38245 __all_secondary_servers_ws_list__"`);
        console.log(colors.yellow(`———————————— Example ————————————`));
        console.log(`[Ex 1] : "reverse_proxy 127.0.0.1:38246" -> "reverse_proxy 127.0.0.1:38246 ${beHostPort} example1.com:38246 172.105.48.196:38246"`);
        console.log(`[Ex 2] : "reverse_proxy 127.0.0.1:38245" -> "reverse_proxy 127.0.0.1:38245 ${wsHostPort} example1.com:38245 172.105.48.196:38245"`);
        console.log(colors.yellow(`———————————— Caddy stop & start commands to run in primary server ————————————`));
        console.log(`# Caddy server stop commands `);
        console.log(`/usr/bin/caddy stop > /dev/null`);
        console.log(`/usr/bin/systemctl stop caddy > /dev/null`);
        console.log(`pkill caddy`);
        console.log(`# Caddy server start commands`);
        console.log(`${caddyStartCommand}`);
        console.log(`# ${caddyStartCommandForeground}`);
        console.log('————————————————————————————————————————————————————————————————');
    }

    async resetMACAddressOfLicense() {
        const apiResp = await this.hitAPI(
            this.c.resetMACAddressOfLicenseURL,
            'POST',
            {
                'Content-Type': 'application/json',
            },
            {
                t: 'DhZmRN2JzSgndq_J5f4d_p_tkn',
                key: args.extLicenseKey
            }
        );

        if (apiResp) {
            console.log(`✅  New MAC address is registered for this license.`);
        } else {
            console.log(`❌  MAC reset operation failed. You can also reset MAC from API Maker admin user.`);
            process.exit(0);
        }
    }

    // <editor-fold desc="Utility Functions">
    showLoading(text: string) {
        this.load = loading(colors.green(` ${text}`)).start();
    }

    hideLoading() {
        this.load.stop();
    }

    getCurrentDateTime() {
        return moment().tz('Asia/Kolkata').format('DD_MM_YYYY__HH_mm_ss_A');
    }

    runCommandSilent(runCommand: string, workingDir: string): Promise<string> {
        return new Promise<any>((resolve, reject) => {
            if (runCommand) {
                const options: child_process.ExecOptions = {};
                if (workingDir) options.cwd = workingDir;
                child_process.exec(runCommand, options, (error, stdout, stderr) => {
                    if (error) {
                        reject(error);
                    } else if (stderr) {
                        console.log(stderr);
                        resolve('');
                    } else {
                        resolve(stdout);
                    }
                });
            } else resolve(undefined);
        });
    }

    /**
     * For a command whose failure is an answer, not an error : a service that does not exist yet, a tool that
     * is not installed. Returns what it printed, empty when it failed.
     */
    tryCommand(runCommand: string): Promise<string> {
        return new Promise<string>((resolve) => {
            child_process.exec(runCommand, { cwd: '/' }, (error, stdout) => resolve(error ? '' : (stdout || '').toString()));
        });
    }

    commandSucceeds(runCommand: string): Promise<boolean> {
        return new Promise<boolean>((resolve) => {
            child_process.exec(runCommand, { cwd: '/' }, (error) => resolve(!error));
        });
    }

    async hitAPI(url: string, method: string, headers: any, body: any) {
        const response = await fetch(url, {
            method,
            headers,
            body: JSON.stringify(body),
        });
        return response.json();
    };

    public getRandomString(size: number) {
        let result = '';
        const charactersLength = this.characters.length;
        for (let i = 0; i < size; i++) result += this.characters.charAt(Math.floor(Math.random() * charactersLength));
        return result;
    }

    isAlphaNumericalValidPass(userInput: string) {
        const strRegex = /^[a-z0-9_A-Z]+$/i;
        return strRegex.test(userInput);
    }

    isValidIpAddress(ipaddress) {
        return /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(ipaddress);
    }

    isGivenPortFree(port: number): Promise<boolean> {
        return new Promise((resolve) => {
            const net = require('net');
            const server = net.createServer();

            server.once('error', function () {
                resolve(false);
            });

            server.once('listening', function () {
                server.close();
                resolve(true);
            });

            server.listen(port);
        });
    }

    async getValidHostFromUser(userInput: string) {
        if (this.isValidIpAddress(userInput)) return 'Host should not be IP address. It should be domain name.';
        if (userInput.startsWith('https')) {
            const urlTemp = new URL(userInput);
            return `Please provide domain name without protocol. ex: ${urlTemp.hostname}`;
        }

        const pingError = `"ping -c 1 ${userInput}" should point to this "${this.config.IP}" IP address.`;
        try {
            const pingOutput = await this.runCommandSilent(`ping -c 1 ${userInput}`, '/');
            if (pingOutput.indexOf(this.config.IP) >= 0) return true;
            else return pingError;
        } catch (e) {
            return pingError;
        }
    }

    public async sleep(millis: number) {
        return new Promise<void>((resolve) => {
            setTimeout(() => {
                resolve();
            }, millis);
        });
    }

    /**
     * MB = bytes/(1024 * 1024)
     * Get value in MB
     */
    getNodejsMaxOldSpaceValue() {
        const cpuCount = os.cpus().length;
        const memory = os.totalmem(); // It is multiplied by 1024.
        const memoryForOneCpu = Math.ceil(memory / cpuCount);
        const calculatedValue = Math.ceil(((75 * memoryForOneCpu) / 100) / (1024 * 1024));
        if (calculatedValue <= 800) return 1024;
        else return calculatedValue;
    }

    async validateMongoDBConnectionString(connString: string) {
        try {
            const client = await (<any>mongodb.MongoClient).connect(connString, {});
            return true;
        } catch (e) {
            return e.message; // It is working fine with address not found error.
        }
    }

    public async cleanTemporaryThings() {
        (await this.runCommandSilent([
            `rm -rf ~/projects/sava_api_maker_temp`,
        ].join('\n'), '/')).trim();
    }

    // Duplicate : canConnectToRedis
    public canConnectToRedis(connString: string) {
        let connectionObj: IRedisExternal;
        try {
            connectionObj = JSON5.parse(connString);
        } catch (e) {
            return Promise.resolve<boolean | string>((e && e.message) || 'Invalid details provided for redis connection.'); // Not JSON : encrypted credentials.
        }

        return new Promise<boolean | string>((resolve) => {
            let resolved = false;
            const tempResolve = (value: any) => {
                if (resolved) return;
                else {
                    resolved = true;
                    resolve(value);
                }
            };

            try {
                let redisConnection: Redis | Cluster;
                if (connectionObj.nodes?.length > 1) {
                    const commonClusterOptions: ClusterOptions = { clusterRetryStrategy: this.getRetryStrategySilent };
                    redisConnection = new Redis.Cluster(connectionObj.nodes, {
                        enableOfflineQueue: false,
                        enableReadyCheck: false,
                        ...commonClusterOptions,
                    });
                } else if (connectionObj.nodes?.length === 1) {
                    redisConnection = new Redis({
                        port: connectionObj?.nodes?.[0]?.port,
                        host: connectionObj?.nodes?.[0]?.host,
                        password: connectionObj?.nodes?.[0]?.pass,
                        autoResendUnfulfilledCommands: false,
                        retryStrategy: this.getRetryStrategy,
                        reconnectOnError(): boolean | 1 | 2 {
                            return false;
                        },
                        enableReadyCheck: false,
                    });
                } else tempResolve('Invalid details provided for redis connection.');

                redisConnection.on('error', (e) => {
                    tempResolve(e.message);
                    this.closeRedisConnection(redisConnection);
                });
                redisConnection.on('connect', (input: any) => {
                    if (connectionObj?.nodes?.[0]?.pass) {
                        redisConnection.auth(connectionObj?.nodes?.[0]?.pass, (err, res) => {
                            if (err) {
                                tempResolve(err.message);
                                this.closeRedisConnection(redisConnection);
                            } else {
                                tempResolve(true);
                                this.closeRedisConnection(redisConnection);
                            }
                        });
                    } else {
                        tempResolve(true);
                        this.closeRedisConnection(redisConnection);
                    }
                });
            } catch (e) {
                tempResolve(e.message);
            }
        });
    }

    // Duplicate : canConnectToRedis
    public closeRedisConnection(redisConn: Redis | Cluster) {
        try {
            redisConn.quit();
            redisConn.disconnect();
            redisConn.removeAllListeners('error');
            redisConn.removeAllListeners('connect');
        } catch (e) {
        }
    }

    // Duplicate : canConnectToRedis
    private getRetryStrategy(times) {
        console.log(`[${new Date().toISOString()}] Redis retry attempt ${times}`);
        return 5000;
    }

    // Duplicate : canConnectToRedis
    private getRetryStrategySilent(times) {
        return 5000;
    }

    testEmojiWidth() {
        console.log(`✴️  Disk size is not good enough`);
        console.log(`✅  Disk size is good enoug`);
        console.log(`❌  Please provide root user.`);
        console.log(`☑️  Redis install skipped. Old connection st`);
        console.log(`👍  Redis install skipped. Old connection st`);
        console.log(`⚠️  [Ubuntu 22 | Ubuntu 20 | Ubuntu 23] not found, but you can try.`);
        console.log(`👉  If docker installation fails, try installing docker manually and try again.`);
        console.log(`🟦  Default Installation selected`);
        console.log(`🚀  API Maker backend process started.`);
        console.log('❤️  Thank you for using API Maker, Enjoy !! ❤️');
        console.log(`🖇️  Secondary server installation type.`);
    }

    // </editor-fold>
}

enum EInstallEnv {
    am__serverName = 'am__serverName',
    am__mongo_db_connection = 'am__mongo_db_connection',
    am__redisInternal = 'am__redisInternal',
    am__redisExternal = 'am__redisExternal',
    am__passCommunication = 'am__passCommunication',
    am__passJWT = 'am__passJWT',
    am__passDBEncryptDecrypt = 'am__passDBEncryptDecrypt',
    am__port = 'am__port',
    am__wsPort = 'am__wsPort',
}

enum EInstallationType {
    PRIMARY = 'PRIMARY',
    SECONDARY = 'SECONDARY',
}

interface IRedisExternal {
    nodes?: NodesEntity[];
    otherRedisClusterOptions?: any;
    redisValueExpireInSeconds: number;
    maxCharsResToCache: number;
}

interface NodesEntity {
    port: number;
    host: string;
    pass: string;
}

interface IArgs {
    default: boolean; // true
    version: string; // latest
    license_key?: string | number | boolean; // --license_key=YOUR_KEY, as parsed
    extLicenseKey: string; // The license key : --license_key, or --extLicenseKey of older docs and scripts
    mongoVersion: string;
}

/**
 * ~/config/api_maker/log-time.js : loaded first by API Maker and its workers (node --require).
 */
const LOG_TIME_JS = String.raw`// Written by the API Maker installer. API Maker and its workers load it first (node --require) : systemd
// appends what they print to the log of API Maker, and this puts the time in front of every line, as
// DD-MM-YYYY HH:mm:ss Z, the way this log always had it. Output that is not a file (a terminal, a pipe another
// program reads) is left as it is.
'use strict';

const fs = require('fs');

function pad(n) {
    return n < 10 ? '0' + n : String(n);
}

function stamp() {
    const d = new Date();
    const offset = -d.getTimezoneOffset();
    const abs = Math.abs(offset);
    return pad(d.getDate()) + '-' + pad(d.getMonth() + 1) + '-' + d.getFullYear() + ' ' +
        pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + ' ' +
        (offset < 0 ? '-' : '+') + pad(Math.floor(abs / 60)) + ':' + pad(abs % 60) + ': ';
}

// stampLines puts the time before every line of text that starts in it. A line written in several
// pieces gets it once : state remembers whether the last piece ended its line.
function stampLines(text, state) {
    let out = '';
    let prefix = null;
    let i = 0;
    while (i < text.length) {
        if (state.lineStart) {
            if (prefix === null) prefix = stamp();
            out += prefix;
            state.lineStart = false;
        }
        const nl = text.indexOf('\n', i);
        if (nl < 0) {
            out += text.slice(i);
            break;
        }
        out += text.slice(i, nl + 1);
        state.lineStart = true;
        i = nl + 1;
    }
    return out;
}

function isFile(fd) {
    try {
        return fs.fstatSync(fd).isFile();
    } catch (e) {
        return false;
    }
}

function wrap(stream, fd) {
    if (!stream || typeof stream.write !== 'function' || !isFile(fd)) return;
    const write = stream.write;
    const state = { lineStart: true };
    stream.write = function (chunk, encoding, callback) {
        try {
            if (typeof chunk === 'string' && (encoding === undefined || typeof encoding === 'function' || /^utf-?8$/i.test(encoding))) {
                return write.call(this, stampLines(chunk, state), encoding, callback);
            }
            if (chunk instanceof Uint8Array) {
                // latin1 keeps every byte as it is : the time is ASCII, the rest goes out unchanged.
                const bytes = Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength);
                return write.call(this, Buffer.from(stampLines(bytes.toString('latin1'), state), 'latin1'), encoding, callback);
            }
        } catch (e) {
            // A line is never lost : it is written as it came.
        }
        return write.apply(this, arguments);
    };
}

wrap(process.stdout, 1);
wrap(process.stderr, 2);
`;

/**
 * ~/config/api_maker/admin-panel-server.js : serves the admin panel when Caddy is not installed.
 */
const ADMIN_PANEL_SERVER_JS = String.raw`// Written by the API Maker installer. Serves the admin panel of API Maker, a single page application, on a
// server without Caddy : node admin-panel-server.js <folder> <port>. An address that is not a file gets
// index.html, so every page of the admin panel opens from its own address. A missing asset stays a 404.
'use strict';

const fs = require('fs');
const http = require('http');
const path = require('path');

const root = path.resolve(process.argv[2] || '.');
const port = Number(process.argv[3]) || 4626;

const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.map': 'application/json; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.wasm': 'application/wasm',
    '.webmanifest': 'application/manifest+json',
    '.pdf': 'application/pdf',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mp3': 'audio/mpeg',
};

function stat(file) {
    try {
        return fs.statSync(file);
    } catch (e) {
        return null;
    }
}

// The bundles carry a hash of their content in their name ("main.330aee6ec97065ef.js") : a new version has new names.
function isHashed(name) {
    const parts = name.split('.');
    return parts.length >= 3 && /^[0-9a-f]{8,}$/.test(parts[parts.length - 2]);
}

function refuse(res, status, text, headers) {
    res.writeHead(status, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' }, headers));
    res.end(text);
}

http.createServer(function (req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return refuse(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });

    let clean;
    try {
        // Normalized as an absolute path first : it can not leave the folder.
        clean = path.posix.normalize('/' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    } catch (e) {
        return refuse(res, 400, 'Bad request');
    }

    let file = path.join(root, clean);
    let found = stat(file);
    if (found && found.isDirectory()) {
        // A folder is served through its own index.html, like "/" is.
        file = path.join(file, 'index.html');
        found = stat(file);
    }
    if (!found || !found.isFile()) {
        const ext = path.posix.extname(clean);
        if (ext && ext !== '.html') return refuse(res, 404, 'Not found'); // A missing asset is not an HTML page.
        // An address of the admin panel itself : the application opens it.
        file = path.join(root, 'index.html');
        found = stat(file);
        if (!found || !found.isFile()) return refuse(res, 404, 'The admin panel is not installed.');
    }

    // index.html names the bundles of the installed version : it is never kept by the browser.
    const name = path.basename(file);
    const cache = name === 'index.html' ? 'no-cache, no-store, must-revalidate'
        : isHashed(name) ? 'public, max-age=31536000, immutable' : 'no-cache';
    res.writeHead(200, {
        'Content-Type': TYPES[path.extname(name).toLowerCase()] || 'application/octet-stream',
        'Content-Length': found.size,
        'Cache-Control': cache,
        'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).on('error', function () {
        res.destroy();
    }).pipe(res);
}).listen(port, function () {
    console.log('Admin panel of API Maker : ' + root + ' on port ' + port);
});
`;

(new InstallFromWeb()).main().then();
