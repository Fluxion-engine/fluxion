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
exports.registerRunSceneCommand = registerRunSceneCommand;
const vscode = __importStar(require("vscode"));
const previewPanel_1 = require("../features/previewPanel");
function registerRunSceneCommand(context, runner, outputChannel) {
    return vscode.commands.registerCommand('fluxion.runScene', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active Python file');
            return;
        }
        const filePath = editor.document.uri.fsPath;
        if (!filePath.endsWith('.py')) {
            vscode.window.showErrorMessage('Current file is not a Python file');
            return;
        }
        // Check if Fluxion is installed
        const isInstalled = await runner.checkFluxionInstalled();
        if (!isInstalled) {
            await runner.showInstallInstructions();
            return;
        }
        // Detect scenes in the file
        const scenes = await runner.detectScenes(filePath);
        if (scenes.length === 0) {
            vscode.window.showWarningMessage('No Fluxion scenes found in this file. Make sure your class inherits from Scene, VoiceOverScene, or another Scene type.');
            return;
        }
        // If multiple scenes, let user choose
        let sceneName;
        if (scenes.length > 1) {
            const selected = await vscode.window.showQuickPick(scenes, {
                placeHolder: 'Select a scene to render',
                title: 'Fluxion Scenes'
            });
            if (!selected) {
                return; // User cancelled
            }
            sceneName = selected;
        }
        else {
            sceneName = scenes[0];
        }
        // Ask for quality if desired
        const config = runner.getConfig();
        const qualityOptions = [
            { label: '⚡ Low (Fast)', quality: 'low', description: 'Quick preview quality' },
            { label: '🎬 Medium', quality: 'medium', description: 'Balanced quality' },
            { label: '✨ High', quality: 'high', description: 'High quality render' },
            { label: '🎯 Production', quality: 'production', description: 'Maximum quality' }
        ];
        const defaultQuality = qualityOptions.find(opt => opt.quality === config.defaultQuality);
        const selectedQuality = await vscode.window.showQuickPick(qualityOptions, {
            placeHolder: `Select quality preset (default: ${config.defaultQuality})`,
            title: 'Render Quality'
        });
        const quality = selectedQuality ? selectedQuality.quality : config.defaultQuality;
        // Show preview panel with loading state
        if (config.previewInEditor) {
            const panel = previewPanel_1.PreviewPanel.createOrShow(context.extensionUri);
            panel.showLoading();
        }
        // Show progress notification
        await vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: `Rendering ${sceneName}...`,
            cancellable: false
        }, async (progress) => {
            progress.report({ message: 'Executing Fluxion CLI...' });
            const result = await runner.runScene(filePath, sceneName, quality);
            if (result.success) {
                vscode.window.showInformationMessage(`✅ Scene "${sceneName}" rendered successfully!`);
                // Show preview if enabled and output path found
                if (config.previewInEditor && result.outputPath) {
                    const panel = previewPanel_1.PreviewPanel.createOrShow(context.extensionUri);
                    panel.updatePreview(result.outputPath);
                }
                else if (result.outputPath) {
                    vscode.window.showInformationMessage(`Output: ${result.outputPath}`, 'Open File').then(action => {
                        if (action === 'Open File') {
                            vscode.env.openExternal(vscode.Uri.file(result.outputPath));
                        }
                    });
                }
            }
            else {
                vscode.window.showErrorMessage(`❌ Rendering failed. Check the Fluxion output channel for details.`);
                // Still try to show preview if output was generated
                if (config.previewInEditor && result.outputPath) {
                    const panel = previewPanel_1.PreviewPanel.createOrShow(context.extensionUri);
                    panel.updatePreview(result.outputPath);
                }
            }
            return result;
        });
    });
}
//# sourceMappingURL=runScene.js.map