import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export class FluxionSidebarProvider implements vscode.TreeDataProvider<FluxionTreeItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<FluxionTreeItem | undefined | null | void> = new vscode.EventEmitter<FluxionTreeItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<FluxionTreeItem | undefined | null | void> = this._onDidChangeTreeData.event;

    constructor(private workspaceRoot: string | undefined) { }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: FluxionTreeItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: FluxionTreeItem): Thenable<FluxionTreeItem[]> {
        if (!this.workspaceRoot) {
            return Promise.resolve([]);
        }

        if (element) {
            // Return children of a specific element
            if (element.contextValue === 'fluxionFolder') {
                return Promise.resolve(this.getSceneFiles(element.resourceUri!));
            }
            return Promise.resolve([]);
        } else {
            // Return root items
            return Promise.resolve(this.getRootItems());
        }
    }

    private getRootItems(): FluxionTreeItem[] {
        const items: FluxionTreeItem[] = [];

        // Quick Actions
        items.push(new FluxionTreeItem(
            'Create New Project',
            vscode.TreeItemCollapsibleState.None,
            'createProject',
            {
                command: 'fluxion.createProject',
                title: 'Create New Project'
            }
        ));

        // Find Fluxion projects in workspace
        const sceneFolders = this.findSceneFolders(this.workspaceRoot!);

        if (sceneFolders.length > 0) {
            items.push(new FluxionTreeItem(
                'Fluxion Projects',
                vscode.TreeItemCollapsibleState.Expanded,
                'header'
            ));

            sceneFolders.forEach(folder => {
                const folderName = path.basename(path.dirname(folder));
                const item = new FluxionTreeItem(
                    folderName,
                    vscode.TreeItemCollapsibleState.Collapsed,
                    'fluxionFolder',
                    undefined,
                    vscode.Uri.file(folder)
                );
                item.iconPath = new vscode.ThemeIcon('folder');
                items.push(item);
            });
        }

        // Help & Resources
        items.push(new FluxionTreeItem(
            'Documentation',
            vscode.TreeItemCollapsibleState.None,
            'documentation',
            {
                command: 'fluxion.openDocs',
                title: 'Open Documentation'
            }
        ));

        return items;
    }

    private findSceneFolders(rootPath: string): string[] {
        const sceneFolders: string[] = [];

        const searchDir = (dir: string, depth: number = 0) => {
            if (depth > 3) return; // Limit search depth

            try {
                const entries = fs.readdirSync(dir, { withFileTypes: true });

                for (const entry of entries) {
                    if (entry.isDirectory()) {
                        const fullPath = path.join(dir, entry.name);

                        // Check if this is a "scenes" folder
                        if (entry.name === 'scenes') {
                            sceneFolders.push(fullPath);
                        } else if (!entry.name.startsWith('.') && entry.name !== 'node_modules') {
                            searchDir(fullPath, depth + 1);
                        }
                    }
                }
            } catch (err) {
                // Ignore permission errors
            }
        };

        searchDir(rootPath);
        return sceneFolders;
    }

    private getSceneFiles(sceneFolder: vscode.Uri): FluxionTreeItem[] {
        const items: FluxionTreeItem[] = [];

        try {
            const files = fs.readdirSync(sceneFolder.fsPath);

            files.forEach(file => {
                if (file.endsWith('.py')) {
                    const filePath = path.join(sceneFolder.fsPath, file);
                    const item = new FluxionTreeItem(
                        file,
                        vscode.TreeItemCollapsibleState.None,
                        'sceneFile',
                        {
                            command: 'vscode.open',
                            title: 'Open Scene',
                            arguments: [vscode.Uri.file(filePath)]
                        },
                        vscode.Uri.file(filePath)
                    );
                    item.iconPath = new vscode.ThemeIcon('file-code');
                    item.tooltip = `Open ${file}`;
                    items.push(item);
                }
            });
        } catch (err) {
            // Ignore errors
        }

        return items;
    }
}

class FluxionTreeItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly contextValue: string,
        public readonly command?: vscode.Command,
        public readonly resourceUri?: vscode.Uri
    ) {
        super(label, collapsibleState);
        this.contextValue = contextValue;
    }
}
