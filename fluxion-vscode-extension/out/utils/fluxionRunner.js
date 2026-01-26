"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.FluxionRunner = void 0;
const vscode = __importStar(require("vscode"));
const child_process_1 = require("child_process");
const util_1 = require("util");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const execAsync = (0, util_1.promisify)(child_process_1.exec);
class FluxionRunner {
    constructor(outputChannel) {
        this.outputChannel = outputChannel;
    }
    getConfig() {
        const config = vscode.workspace.getConfiguration('fluxion');
        return {
            executablePath: config.get('executablePath', 'fluxion'),
            defaultQuality: config.get('defaultQuality', 'low'),
            autoPreview: config.get('autoPreview', true),
            previewInEditor: config.get('previewInEditor', true),
            additionalFlags: config.get('additionalFlags', ''),
            pythonPath: config.get('pythonPath', 'python')
        };
    }
    async checkFluxionInstalled() {
        const config = this.getConfig();
        try {
            await execAsync(`${config.executablePath} --version`);
            return true;
        }
        catch (error) {
            return false;
        }
    }
    getQualityFlag(quality) {
        switch (quality) {
            case 'low': return '-ql';
            case 'medium': return '-qm';
            case 'high': return '-qh';
            case 'production': return '-qp';
            default: return '-ql';
        }
    }
    async detectScenes(filePath) {
        try {
            const content = fs.readFileSync(filePath, 'utf-8');
            const sceneRegex = /class\s+(\w+)\s*\(\s*(?:Scene|VoiceOverScene|ThreeDScene|MovingCameraScene)/g;
            const scenes = [];
            let match;
            while ((match = sceneRegex.exec(content)) !== null) {
                scenes.push(match[1]);
            }
            return scenes;
        }
        catch (error) {
            this.outputChannel.appendLine(`Error detecting scenes: ${error}`);
            return [];
        }
    }
    async runScene(filePath, sceneName, quality) {
        const config = this.getConfig();
        const qualityFlag = this.getQualityFlag(quality || config.defaultQuality);
        // Build command
        const additionalFlags = config.additionalFlags.trim();
        const flags = [qualityFlag, additionalFlags].filter(f => f).join(' ');
        const command = `${config.executablePath} ${flags} "${filePath}" ${sceneName}`;
        this.outputChannel.clear();
        this.outputChannel.show(true);
        this.outputChannel.appendLine(`Running: ${command}`);
        this.outputChannel.appendLine('---'.repeat(20));
        try {
            const { stdout, stderr } = await execAsync(command, {
                cwd: path.dirname(filePath),
                maxBuffer: 1024 * 1024 * 10 // 10MB buffer
            });
            this.outputChannel.appendLine(stdout);
            if (stderr) {
                this.outputChannel.appendLine('STDERR:');
                this.outputChannel.appendLine(stderr);
            }
            // Try to extract output path from stdout
            const outputPath = this.extractOutputPath(stdout, filePath);
            return {
                success: true,
                outputPath,
                stdout,
                stderr
            };
        }
        catch (error) {
            const errorMessage = error.message || 'Unknown error';
            const stderr = error.stderr || '';
            const stdout = error.stdout || '';
            this.outputChannel.appendLine('ERROR:');
            this.outputChannel.appendLine(errorMessage);
            if (stdout) {
                this.outputChannel.appendLine('STDOUT:');
                this.outputChannel.appendLine(stdout);
            }
            if (stderr) {
                this.outputChannel.appendLine('STDERR:');
                this.outputChannel.appendLine(stderr);
            }
            // Even if there's an error, try to find output path
            const outputPath = this.extractOutputPath(stdout + stderr, filePath);
            return {
                success: false,
                error: errorMessage,
                stderr,
                stdout,
                outputPath
            };
        }
    }
    extractOutputPath(output, sourceFile) {
        // Look for common patterns in Fluxion output
        const patterns = [
            /File ready at '([^']+)'/,
            /Played file at '([^']+)'/,
            /File ready at (.+\.mp4)/,
            /File ready at (.+\.gif)/,
            /File ready at (.+\.png)/,
        ];
        for (const pattern of patterns) {
            const match = output.match(pattern);
            if (match) {
                return match[1].trim();
            }
        }
        // Fallback: try to find media folder
        const mediaDir = path.join(path.dirname(sourceFile), 'media');
        if (fs.existsSync(mediaDir)) {
            // Find the most recent video file
            try {
                const files = this.findLatestMediaFile(mediaDir);
                if (files.length > 0) {
                    return files[0];
                }
            }
            catch (error) {
                this.outputChannel.appendLine(`Error finding media files: ${error}`);
            }
        }
        return undefined;
    }
    findLatestMediaFile(dir) {
        const extensions = ['.mp4', '.gif', '.png'];
        let latestFile = null;
        let latestTime = 0;
        const walkDir = (currentPath) => {
            const files = fs.readdirSync(currentPath);
            for (const file of files) {
                const filePath = path.join(currentPath, file);
                const stat = fs.statSync(filePath);
                if (stat.isDirectory()) {
                    walkDir(filePath);
                }
                else if (extensions.some(ext => file.endsWith(ext))) {
                    if (stat.mtimeMs > latestTime) {
                        latestTime = stat.mtimeMs;
                        latestFile = filePath;
                    }
                }
            }
        };
        walkDir(dir);
        return latestFile ? [latestFile] : [];
    }
    async showInstallInstructions() {
        const install = 'Install Fluxion';
        const result = await vscode.window.showErrorMessage('Fluxion Engine is not installed or not in PATH. Please install it to use this extension.', install, 'Cancel');
        if (result === install) {
            const terminal = vscode.window.createTerminal('Install Fluxion');
            terminal.show();
            terminal.sendText('pip install fluxion-engine');
        }
    }
}
exports.FluxionRunner = FluxionRunner;
//# sourceMappingURL=fluxionRunner.js.map