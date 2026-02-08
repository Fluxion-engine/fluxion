import * as vscode from 'vscode';
import { FluxionRunner } from './utils/fluxionRunner';
import { PreviewPanel } from './features/previewPanel';
import { registerCreateProjectCommand } from './commands/createProject';
import { registerRunSceneCommand } from './commands/runScene';
import { FluxionSidebarProvider } from './features/sidebarProvider';
import { VisualEditorPanel } from './features/VisualEditorPanel';

function registerOpenVisualEditorCommand(context: vscode.ExtensionContext, runner: FluxionRunner): vscode.Disposable {
    return vscode.commands.registerCommand('fluxion.openVisualEditor', () => {
        VisualEditorPanel.createOrShow(context.extensionUri, runner);
    });
}


let outputChannel: vscode.OutputChannel;

export function activate(context: vscode.ExtensionContext) {
    console.log('Fluxion extension is now active');

    // Create output channel
    outputChannel = vscode.window.createOutputChannel('Fluxion');
    context.subscriptions.push(outputChannel);

    // Initialize Fluxion runner
    const runner = new FluxionRunner(outputChannel);

    // Register sidebar provider
    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    const sidebarProvider = new FluxionSidebarProvider(workspaceRoot);
    vscode.window.registerTreeDataProvider('fluxionSidebar', sidebarProvider);

    // Register refresh command
    context.subscriptions.push(
        vscode.commands.registerCommand('fluxion.refreshSidebar', () => {
            sidebarProvider.refresh();
        })
    );

    // Register commands
    context.subscriptions.push(
        registerCreateProjectCommand(context),
        registerRunSceneCommand(context, runner, outputChannel),
        registerPreviewSceneCommand(context),
        registerSelectQualityCommand(),
        registerOpenDocsCommand(),
        registerOpenVisualEditorCommand(context, runner)
    );

    // Refresh sidebar when workspace changes
    vscode.workspace.onDidChangeWorkspaceFolders(() => {
        sidebarProvider.refresh();
    });

    // Check if Fluxion is installed and show welcome message
    runner.checkFluxionInstalled().then((isInstalled) => {
        if (!isInstalled) {
            showWelcomeMessage(runner);
        }
    });
}

function registerPreviewSceneCommand(context: vscode.ExtensionContext): vscode.Disposable {
    return vscode.commands.registerCommand('fluxion.previewScene', async () => {
        const panel = PreviewPanel.createOrShow(context.extensionUri);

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

function registerSelectQualityCommand(): vscode.Disposable {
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

function registerOpenDocsCommand(): vscode.Disposable {
    return vscode.commands.registerCommand('fluxion.openDocs', () => {
        vscode.env.openExternal(vscode.Uri.parse('https://fluxionengine.app/'));
    });
}

async function showWelcomeMessage(runner: FluxionRunner) {
    const install = 'Install Fluxion';
    const dismiss = 'Dismiss';

    const result = await vscode.window.showInformationMessage(
        'Welcome to the Fluxion VS Code Extension! To get started, you need to install Fluxion Engine.',
        install,
        dismiss
    );

    if (result === install) {
        await runner.showInstallInstructions();
    }
}

export function deactivate() {
    if (outputChannel) {
        outputChannel.dispose();
    }
}
