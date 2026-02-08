import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { generateFluxionCode, SceneState } from '../generators/codeGenerator';
import { FluxionRunner } from '../utils/fluxionRunner';

export class VisualEditorPanel {
    public static currentPanel: VisualEditorPanel | undefined;
    private readonly panel: vscode.WebviewPanel;
    private readonly extensionUri: vscode.Uri;
    private disposables: vscode.Disposable[] = [];
    private readonly runner: FluxionRunner;

    private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri, runner: FluxionRunner) {
        this.panel = panel;
        this.extensionUri = extensionUri;
        this.runner = runner;

        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);

        this.panel.webview.html = this.getHtmlForWebview(this.panel.webview);

        this.panel.webview.onDidReceiveMessage(
            async message => {
                switch (message.command) {
                    case 'generateAndRun':
                        await this.handleGenerateAndRun(message.data);
                        return;
                }
            },
            null,
            this.disposables
        );
    }

    public static createOrShow(extensionUri: vscode.Uri, runner: FluxionRunner) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;

        if (VisualEditorPanel.currentPanel) {
            VisualEditorPanel.currentPanel.panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'fluxionVisualEditor',
            'Fluxion Visual Editor',
            column || vscode.ViewColumn.One,
            {
                enableScripts: true,
                localResourceRoots: [
                    vscode.Uri.joinPath(extensionUri, 'out'),
                    vscode.Uri.joinPath(extensionUri, 'media')
                ],
                retainContextWhenHidden: true
            }
        );

        VisualEditorPanel.currentPanel = new VisualEditorPanel(panel, extensionUri, runner);
    }

    private async handleGenerateAndRun(state: SceneState) {
        try {
            vscode.window.showInformationMessage('Generating Fluxion code...');
            const code = generateFluxionCode(state);

            // 1. Write code to a temporary file in the workspace
            if (!vscode.workspace.workspaceFolders) {
                vscode.window.showErrorMessage('Please open a workspace folder to run the simulation.');
                return;
            }

            const workspaceRoot = vscode.workspace.workspaceFolders[0].uri.fsPath;
            const filePath = path.join(workspaceRoot, 'visual_scene.py');
            fs.writeFileSync(filePath, code);

            // 2. Open the file (optional, but good for user to see)
            const doc = await vscode.workspace.openTextDocument(filePath);
            await vscode.window.showTextDocument(doc, { preview: false, viewColumn: vscode.ViewColumn.Beside });

            // 3. Run the scene
            await this.runner.runScene(filePath, 'VisualScene'); // 'VisualScene' is class name from generator

        } catch (error: any) {
            vscode.window.showErrorMessage(`Error: ${error.message}`);
        }
    }

    private getHtmlForWebview(webview: vscode.Webview): string {
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'out', 'webview.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'media', 'reset.css')); // Optional

        // Use a nonce to only allow specific scripts to be run
        const nonce = getNonce();

        return `<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Fluxion Visual Editor</title>
            </head>
            <body>
                <div id="root"></div>
                <script nonce="${nonce}" src="${scriptUri}"></script>
            </body>
            </html>`;
    }

    public dispose() {
        VisualEditorPanel.currentPanel = undefined;
        this.panel.dispose();
        while (this.disposables.length) {
            const disposable = this.disposables.pop();
            if (disposable) {
                disposable.dispose();
            }
        }
    }
}

function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
