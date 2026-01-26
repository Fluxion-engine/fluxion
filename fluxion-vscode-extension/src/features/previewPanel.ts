import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export class PreviewPanel {
    private static currentPanel: PreviewPanel | undefined;
    private readonly panel: vscode.WebviewPanel;
    private disposables: vscode.Disposable[] = [];
    private currentMediaPath: string | undefined;

    private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
        this.panel = panel;

        // Set up event listeners
        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);

        // Handle messages from the webview
        this.panel.webview.onDidReceiveMessage(
            async (message: any) => {
                switch (message.command) {
                    case 'openExternal':
                        if (message.filePath) {
                            try {
                                // Normalize the path for Windows/Unix compatibility
                                const normalizedPath = path.normalize(message.filePath);
                                const fileUri = vscode.Uri.file(normalizedPath);

                                // Check if file exists before trying to open
                                if (fs.existsSync(normalizedPath)) {
                                    await vscode.env.openExternal(fileUri);
                                } else {
                                    vscode.window.showErrorMessage(`File not found: ${normalizedPath}`);
                                }
                            } catch (error: any) {
                                vscode.window.showErrorMessage(`Failed to open file: ${error.message}`);
                            }
                        }
                        return;
                }
            },
            null,
            this.disposables
        );

        // Update content when visible
        this.panel.onDidChangeViewState(
            () => {
                if (this.panel.visible && this.currentMediaPath) {
                    this.updatePreview(this.currentMediaPath);
                }
            },
            null,
            this.disposables
        );
    }

    public static createOrShow(extensionUri: vscode.Uri): PreviewPanel {
        const column = vscode.ViewColumn.Two;

        // If we already have a panel, show it
        if (PreviewPanel.currentPanel) {
            PreviewPanel.currentPanel.panel.reveal(column);
            return PreviewPanel.currentPanel;
        }

        // Otherwise, create a new panel
        const panel = vscode.window.createWebviewPanel(
            'fluxionPreview',
            'Fluxion Preview',
            column,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                enableCommandUris: true,
                localResourceRoots: [
                    extensionUri,
                    vscode.Uri.file('C:\\'),  // Allow access to C: drive
                    vscode.Uri.file('/'),      // Allow access to root (for Unix)
                ]
            }
        );

        PreviewPanel.currentPanel = new PreviewPanel(panel, extensionUri);
        return PreviewPanel.currentPanel;
    }

    public updatePreview(mediaPath: string) {
        this.currentMediaPath = mediaPath;

        if (!fs.existsSync(mediaPath)) {
            this.showError(`File not found: ${mediaPath}`);
            return;
        }

        const ext = path.extname(mediaPath).toLowerCase();

        // Convert file path to webview URI
        const mediaUri = this.panel.webview.asWebviewUri(vscode.Uri.file(mediaPath));

        // Log for debugging
        console.log('Original path:', mediaPath);
        console.log('Webview URI:', mediaUri.toString());

        if (ext === '.mp4' || ext === '.webm') {
            this.panel.webview.html = this.getVideoHtml(mediaUri, mediaPath);
        } else if (ext === '.gif' || ext === '.png' || ext === '.jpg' || ext === '.jpeg') {
            this.panel.webview.html = this.getImageHtml(mediaUri, mediaPath);
        } else {
            this.showError(`Unsupported file type: ${ext}`);
        }

        this.panel.title = `Preview: ${path.basename(mediaPath)}`;
    }

    public showError(message: string) {
        this.panel.webview.html = this.getErrorHtml(message);
    }

    public showLoading() {
        this.panel.webview.html = this.getLoadingHtml();
    }

    private getVideoHtml(videoUri: vscode.Uri, filePath: string): string {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; media-src vscode-webview-resource: https: data:; script-src 'unsafe-inline';">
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
            background: #000;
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
        .status {
            margin-top: 10px;
            padding: 8px;
            font-size: 12px;
            background-color: var(--vscode-input-background);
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
        <video controls loop muted id="videoPlayer">
            <source src="${videoUri}" type="video/mp4">
            Your browser does not support the video tag.
        </video>
        <div class="controls">
            <button onclick="playVideo()">▶ Play</button>
            <button onclick="pauseVideo()">⏸ Pause</button>
            <button onclick="restartVideo()">⏮ Restart</button>
            <button onclick="toggleMute()">🔊 Toggle Sound</button>
            <button onclick="openExternal()" style="background-color: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground);">🎬 Open in Media Player</button>
        </div>
        <div class="status" id="status">Loading video...</div>
        <div class="info" style="background-color: var(--vscode-inputValidation-warningBackground); border-left-color: var(--vscode-inputValidation-warningBorder);">
            <strong>⚠️ Audio Issue:</strong> If you can't hear audio in VS Code, click "Open in Media Player" above to watch with full audio in your system player.
        </div>
        <div class="info">
            <strong>Tip:</strong> Click the Play button if the video doesn't start automatically. Use video controls to scrub through the animation.
        </div>
    </div>
    <script>
        const video = document.getElementById('videoPlayer');
        const status = document.getElementById('status');
        const vscode = acquireVsCodeApi();
        
        function playVideo() {
            video.play().then(() => {
                status.textContent = '▶ Playing';
            }).catch(err => {
                status.textContent = '❌ Error playing video: ' + err.message;
                console.error('Play error:', err);
            });
        }
        
        function pauseVideo() {
            video.pause();
            status.textContent = '⏸ Paused';
        }
        
        function restartVideo() {
            video.currentTime = 0;
            playVideo();
        }
        
        function toggleMute() {
            video.muted = !video.muted;
            status.textContent = video.muted ? '🔇 Muted' : '🔊 Sound On';
        }
        
        function openExternal() {
            vscode.postMessage({
                command: 'openExternal',
                filePath: '${filePath}'
            });
            status.textContent = '🎬 Opening in external player...';
        }
        
        // Event listeners
        video.addEventListener('loadeddata', () => {
            status.textContent = '✅ Video loaded successfully';
            // Try to play automatically
            setTimeout(() => playVideo(), 100);
        });
        
        video.addEventListener('play', () => {
            status.textContent = '▶ Playing';
        });
        
        video.addEventListener('pause', () => {
            status.textContent = '⏸ Paused';
        });
        
        video.addEventListener('ended', () => {
            status.textContent = '✅ Playback complete (looping)';
        });
        
        video.addEventListener('error', (e) => {
            status.textContent = '❌ Error loading video. Click Play or open file externally.';
            console.error('Video error:', e);
        });
        
        // Try to load and play immediately
        video.load();
    </script>
</body>
</html>`;
    }

    private getImageHtml(imageUri: vscode.Uri, filePath: string): string {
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

    private getErrorHtml(message: string): string {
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

    private getLoadingHtml(): string {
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

    public dispose() {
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
