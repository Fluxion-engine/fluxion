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
exports.PreviewPanel = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
class PreviewPanel {
    constructor(panel, extensionUri) {
        this.disposables = [];
        this.panel = panel;
        // Set up event listeners
        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
        // Update content when visible
        this.panel.onDidChangeViewState(() => {
            if (this.panel.visible && this.currentMediaPath) {
                this.updatePreview(this.currentMediaPath);
            }
        }, null, this.disposables);
    }
    static createOrShow(extensionUri) {
        const column = vscode.ViewColumn.Two;
        // If we already have a panel, show it
        if (PreviewPanel.currentPanel) {
            PreviewPanel.currentPanel.panel.reveal(column);
            return PreviewPanel.currentPanel;
        }
        // Otherwise, create a new panel
        const panel = vscode.window.createWebviewPanel('fluxionPreview', 'Fluxion Preview', column, {
            enableScripts: true,
            retainContextWhenHidden: true,
            localResourceRoots: [extensionUri]
        });
        PreviewPanel.currentPanel = new PreviewPanel(panel, extensionUri);
        return PreviewPanel.currentPanel;
    }
    updatePreview(mediaPath) {
        this.currentMediaPath = mediaPath;
        if (!fs.existsSync(mediaPath)) {
            this.showError(`File not found: ${mediaPath}`);
            return;
        }
        const ext = path.extname(mediaPath).toLowerCase();
        const mediaUri = this.panel.webview.asWebviewUri(vscode.Uri.file(mediaPath));
        if (ext === '.mp4' || ext === '.webm') {
            this.panel.webview.html = this.getVideoHtml(mediaUri, mediaPath);
        }
        else if (ext === '.gif' || ext === '.png' || ext === '.jpg' || ext === '.jpeg') {
            this.panel.webview.html = this.getImageHtml(mediaUri, mediaPath);
        }
        else {
            this.showError(`Unsupported file type: ${ext}`);
        }
        this.panel.title = `Preview: ${path.basename(mediaPath)}`;
    }
    showError(message) {
        this.panel.webview.html = this.getErrorHtml(message);
    }
    showLoading() {
        this.panel.webview.html = this.getLoadingHtml();
    }
    getVideoHtml(videoUri, filePath) {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Fluxion Preview</title>
    <style>
        body {
            margin: 0;
            padding: 20px;
            background-color: var(--vscode-editor-background);
            color: var(--vscode-editor-foreground);
            font-family: var(--vscode-font-family);
            display: flex;
            flex-direction: column;
            align-items: center;
            min-height: 100vh;
        }
        .container {
            max-width: 100%;
            width: 100%;
        }
        .header {
            margin-bottom: 20px;
            padding: 10px;
            background-color: var(--vscode-editor-inactiveSelectionBackground);
            border-radius: 4px;
        }
        .file-path {
            font-size: 12px;
            color: var(--vscode-descriptionForeground);
            word-break: break-all;
        }
        video {
            width: 100%;
            max-width: 1920px;
            height: auto;
            border-radius: 4px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
        }
        .controls {
            margin-top: 20px;
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }
        button {
            padding: 8px 16px;
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-family: var(--vscode-font-family);
        }
        button:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        .info {
            margin-top: 10px;
            padding: 10px;
            background-color: var(--vscode-textBlockQuote-background);
            border-left: 4px solid var(--vscode-textBlockQuote-border);
            border-radius: 4px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>🎬 Fluxion Animation Preview</h2>
            <div class="file-path">${filePath}</div>
        </div>
        <video controls autoplay loop>
            <source src="${videoUri}" type="video/mp4">
            Your browser does not support the video tag.
        </video>
        <div class="controls">
            <button onclick="document.querySelector('video').play()">▶ Play</button>
            <button onclick="document.querySelector('video').pause()">⏸ Pause</button>
            <button onclick="document.querySelector('video').currentTime = 0">⏮ Restart</button>
        </div>
        <div class="info">
            <strong>Tip:</strong> Use the video controls to play, pause, or scrub through the animation.
        </div>
    </div>
</body>
</html>`;
    }
    getImageHtml(imageUri, filePath) {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Fluxion Preview</title>
    <style>
        body {
            margin: 0;
            padding: 20px;
            background-color: var(--vscode-editor-background);
            color: var(--vscode-editor-foreground);
            font-family: var(--vscode-font-family);
            display: flex;
            flex-direction: column;
            align-items: center;
            min-height: 100vh;
        }
        .container {
            max-width: 100%;
            width: 100%;
        }
        .header {
            margin-bottom: 20px;
            padding: 10px;
            background-color: var(--vscode-editor-inactiveSelectionBackground);
            border-radius: 4px;
        }
        .file-path {
            font-size: 12px;
            color: var(--vscode-descriptionForeground);
            word-break: break-all;
        }
        img {
            width: 100%;
            max-width: 1920px;
            height: auto;
            border-radius: 4px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>🖼️ Fluxion Image Preview</h2>
            <div class="file-path">${filePath}</div>
        </div>
        <img src="${imageUri}" alt="Fluxion render">
    </div>
</body>
</html>`;
    }
    getErrorHtml(message) {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Error</title>
    <style>
        body {
            margin: 0;
            padding: 20px;
            background-color: var(--vscode-editor-background);
            color: var(--vscode-editor-foreground);
            font-family: var(--vscode-font-family);
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
        }
        .error {
            padding: 20px;
            background-color: var(--vscode-inputValidation-errorBackground);
            border: 1px solid var(--vscode-inputValidation-errorBorder);
            border-radius: 4px;
            max-width: 600px;
        }
        h2 {
            margin-top: 0;
            color: var(--vscode-errorForeground);
        }
    </style>
</head>
<body>
    <div class="error">
        <h2>❌ Error</h2>
        <p>${message}</p>
    </div>
</body>
</html>`;
    }
    getLoadingHtml() {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Loading</title>
    <style>
        body {
            margin: 0;
            padding: 20px;
            background-color: var(--vscode-editor-background);
            color: var(--vscode-editor-foreground);
            font-family: var(--vscode-font-family);
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
        }
        .loading {
            text-align: center;
        }
        .spinner {
            border: 4px solid var(--vscode-editor-inactiveSelectionBackground);
            border-top: 4px solid var(--vscode-button-background);
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 20px auto;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    </style>
</head>
<body>
    <div class="loading">
        <div class="spinner"></div>
        <p>Rendering animation...</p>
    </div>
</body>
</html>`;
    }
    dispose() {
        PreviewPanel.currentPanel = undefined;
        this.panel.dispose();
        while (this.disposables.length) {
            const disposable = this.disposables.pop();
            if (disposable) {
                disposable.dispose();
            }
        }
    }
}
exports.PreviewPanel = PreviewPanel;
//# sourceMappingURL=previewPanel.js.map