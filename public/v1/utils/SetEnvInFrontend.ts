import * as fs from 'fs';
import * as path from 'path';
import { IAMSettings } from '../interfaces/IAMSettings';
const { Input } = require('enquirer');

// Duplicate with api_maker_be
class SetEnvInFrontend {
    mainBakFileName = 'main__bak.js';

    async main(appRoot: string, envPathFromParent: string) {
        const defaultEnvPathFromAppRoot = path.join(appRoot, '.env');
        console.log(`[SYS] : [Ex.] APP Root Env : ${defaultEnvPathFromAppRoot}`);
        const defaultEnvPath = '/root/config/.env';
        const envPath = envPathFromParent || await this.getEnvPath(defaultEnvPath);
        const mainFilePath = await this.findMainFileName(path.join(appRoot, 'dist'));
        const mainBackupFilePath = path.join(appRoot, 'dist', this.mainBakFileName);
        const packageJsonPath = path.join(appRoot, 'package.json');
        const envFilePath = envPath || path.join(appRoot, '.env');
        const amSettings: IAMSettings = JSON.parse(await fs.promises.readFile(packageJsonPath, { encoding: 'utf8' })).am;

        if (!fs.existsSync(envFilePath)) throw new Error(`Unable to find .env file on path '${envFilePath}'.`);

        /**
         * It gives priority to docker container variables over file variables.
         */
        require('dotenv').config({ path: envFilePath });
        await this.createBackupOfMainFileIfNotExists(mainFilePath, mainBackupFilePath);

        const am__passCommunication = this.getPassCommunication(amSettings);
        const am__version = this.getVersion(amSettings);
        const hostAndPort = this.getHostAndPort();
        const hostAndPortWS = this.getHostAndPortWS();

        let mainFileContent = await fs.promises.readFile(mainBackupFilePath, { encoding: 'utf8' });
        mainFileContent = mainFileContent.replaceAll('____passCommunication____', am__passCommunication);
        mainFileContent = mainFileContent.replaceAll('____VERSION____', am__version);
        mainFileContent = mainFileContent.replaceAll('____BE_HOST_PORT____', hostAndPort);
        mainFileContent = mainFileContent.replaceAll('____BE_WS_HOST_PORT____', hostAndPortWS);

        await fs.promises.writeFile(mainFilePath, mainFileContent, { encoding: 'utf8' });
        if (!envPathFromParent) console.log(`[SYS] : ✅ .env variables are written successfully in dist folder frontend...!!!\n`);
    }

    private async findMainFileName(dirPath: string) {
        let mainFileName = 'main.js';
        const fileNames = await fs.promises.readdir(dirPath);
        for (const fileName of fileNames) {
            if (fileName.startsWith('main.') && fileName.endsWith('.js')) {
                mainFileName = fileName;
                break;
            }
        }
        return path.join(dirPath, mainFileName);
    }

    private async createBackupOfMainFileIfNotExists(mainFilePath: string, mainBackupFilePath: string) {
        if (!fs.existsSync(mainBackupFilePath)) {
            await fs.promises.copyFile(mainFilePath, mainBackupFilePath);
        }
    }

    private getPassCommunication(amSettings: IAMSettings) {
        let am__passCommunication = process.env.am__passCommunication;
        if (!am__passCommunication) {
            am__passCommunication = amSettings.passCommunication;
            if (!am__passCommunication) throw new Error(`Please provide 'am__passCommunication' in .env file.`);
        }
        return am__passCommunication;
    }

    private getVersion(amSettings: IAMSettings) {
        let am__version = process.env.am__version;
        if (!am__version) {
            am__version = amSettings.version;
            if (!am__version) throw new Error(`Please provide 'am__version' in .env file or set in package.json file.`);
        }
        return am__version;
    }

    private getHostAndPort() {
        const hostAndPort = process.env.BE_HOST_PORT;
        if (!hostAndPort) {
            throw new Error(`Please provide 'BE_HOST_PORT' in .env file.`);
        }
        return hostAndPort;
    }

    private getHostAndPortWS() {
        const hostAndPortWS = process.env.BE_WS_HOST_PORT;
        if (!hostAndPortWS) {
            throw new Error(`Please provide 'BE_WS_HOST_PORT' in .env file.`);
        }
        return hostAndPortWS;
    }

    private async getEnvPath(defaultEnvPath: string): Promise<string> {
        const prompt = new Input({
            message: `Specify .env path or press enter for default`,
            initial: defaultEnvPath,
            validate: (userInput: string) => {
                if (!fs.existsSync(userInput)) return `Unable to find .env file on path '${userInput}'.`;
                return true;
            },
        });
        return await prompt.run();
    }
}

const temp = new SetEnvInFrontend();
export = temp;
