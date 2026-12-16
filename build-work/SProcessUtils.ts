class SProcessUtils {

    runCommand(runCommand: string, workingDir, getOutputInReturn: boolean): Promise<any> {
        return new Promise<any>((resolve, reject) => {
            if (runCommand) {
                const { exec } = require('child_process');
                exec(runCommand, { cwd: workingDir }, (error, stdout, stderr) => {
                    if (error) {
                        console.error(`[Error]: ${error.message}`);
                        console.info(stdout);
                        reject(error);
                    } else if (stderr) {
                        console.log(`[stderr]: ${stderr}`);
                        resolve(undefined);
                    } else {
                        console.log(stdout);
                        console.log(`[success] : ${runCommand}`);
                        resolve(getOutputInReturn ? stdout : undefined);
                    }
                });
            } else resolve(undefined);
        });
    }

    runCommandSpawn(runCommand: string, argsArr: string[], workingDir, environmentVariables: any, getOutputInReturn: boolean): Promise<{ stdOut: string, stdErr: string }> {
        return new Promise<any>((resolve, reject) => {
            if (runCommand) {
                const { spawn } = require('child_process');

                const ls = spawn(runCommand, argsArr); // If we pass { cwd: workingDir, env: environmentVariables } it gives error for `npm ls -a --json`
                let stdOut = '';
                let stdErr = '';

                ls.stdout.on('data', data => {
                    if (getOutputInReturn) stdOut += data;
                });

                ls.stderr.on('data', data => {
                    if (getOutputInReturn) stdErr += data;
                    else console.log(data.toString());
                });

                ls.on('error', (error) => {
                    console.error(`[Error]: ${error.message}`);
                    console.log(error);
                    stdErr += JSON.stringify(error);
                    resolve({ stdOut, stdErr });
                });

                ls.on('close', code => {
                    console.log(`[success] : ${runCommand}`);
                    resolve({ stdOut, stdErr });
                });
            } else resolve({ stdOut: '', stdErr: '' });
        });
    }

}

const temp = new SProcessUtils();
export = temp;
