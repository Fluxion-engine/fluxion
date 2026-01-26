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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const fluxionRunner_1 = require("./utils/fluxionRunner");
const previewPanel_1 = require("./features/previewPanel");
const createProject_1 = require("./commands/createProject");
const runScene_1 = require("./commands/runScene");
let outputChannel;
function activate(context) {
    console.log('Fluxion extension is now active');
    // Create output channel
    outputChannel = vscode.window.createOutputChannel('Fluxion');
    context.subscriptions.push(outputChannel);
    // Initialize Fluxion runner
    const runner = new fluxionRunner_1.FluxionRunner(outputChannel);
    // Register commands
    context.subscriptions.push((0, createProject_1.registerCreateProjectCommand)(context), (0, runScene_1.registerRunSceneCommand)(context, runner, outputChannel), registerPreviewSceneCommand(context), registerSelectQualityCommand(), registerOpenDocsCommand());
    // Check if Fluxion is installed and show welcome message
    runner.checkFluxionInstalled().then((isInstalled) => {
        if (!isInstalled) {
            showWelcomeMessage(runner);
        }
    });
}
function registerPreviewSceneCommand(context) {
    return vscode.commands.registerCommand('fluxion.previewScene', async () => {
        const panel = previewPanel_1.PreviewPanel.createOrShow(context.extensionUri);
        // Try to find the most recent render in the current workspace
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            vscode.window.showWarningMessage('No workspace folder open');
            return;
        }
        // Look for media files in the workspace
        const pattern = new vscode.RelativePattern(workspaceFolder, '**/media/**/*.{mp4,gif,png}');
        const files = await vscode.workspace.findFiles(pattern, '**/node_modules/**', 10);
        if (files.length === 0) {
            panel.showError('No rendered media files found. Run a scene first using "Fluxion: Run Current Scene"');
            return;
        }
        // Show quick pick to select file
        const items = files.map(uri => ({
            label: vscode.workspace.asRelativePath(uri),
            uri: uri
        }));
        const selected = await vscode.window.showQuickPick(items, {
            placeHolder: 'Select a file to preview',
            title: 'Fluxion Media Files'
        });
        if (selected) {
            panel.updatePreview(selected.uri.fsPath);
        }
    });
}
function registerSelectQualityCommand() {
    return vscode.commands.registerCommand('fluxion.selectQuality', async () => {
        const qualities = [
            { label: '⚡ Low Quality', value: 'low', description: 'Fast rendering (-ql)' },
            { label: '🎬 Medium Quality', value: 'medium', description: 'Balanced (-qm)' },
            { label: '✨ High Quality', value: 'high', description: 'High quality (-qh)' },
            { label: '🎯 Production Quality', value: 'production', description: 'Maximum quality (-qp)' }
        ];
        const selected = await vscode.window.showQuickPick(qualities, {
            placeHolder: 'Select default quality preset',
            title: 'Fluxion Quality'
        });
        if (selected) {
            const config = vscode.workspace.getConfiguration('fluxion');
            await config.update('defaultQuality', selected.value, vscode.ConfigurationTarget.Global);
            vscode.window.showInformationMessage(`Default quality set to: ${selected.label}`);
        }
    });
}
function registerOpenDocsCommand() {
    return vscode.commands.registerCommand('fluxion.openDocs', () => {
        vscode.env.openExternal(vscode.Uri.parse('https://docs.fluxion-engine.com/'));
    });
}
async function showWelcomeMessage(runner) {
    const install = 'Install Fluxion';
    const dismiss = 'Dismiss';
    const result = await vscode.window.showInformationMessage('Welcome to the Fluxion VS Code Extension! To get started, you need to install Fluxion Engine.', install, dismiss);
    if (result === install) {
        await runner.showInstallInstructions();
    }
}
function deactivate() {
    if (outputChannel) {
        outputChannel.dispose();
    }
}
//# sourceMappingURL=extension.js.map