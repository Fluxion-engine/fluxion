# Fluxion VS Code Extension - Development Guide

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- VS Code (v1.85.0 or higher)
- Fluxion Engine installed (`pip install fluxion-engine`)

### Installation

1. **Navigate to the extension directory:**
```bash
cd fluxion-vscode-extension
```

2. **Install dependencies:**
```bash
npm install
```

3. **Compile the extension:**
```bash
npm run compile
```

### Running the Extension in Development Mode

1. Open the `fluxion-vscode-extension` folder in VS Code
2. Press `F5` or go to Run → Start Debugging
3. A new "Extension Development Host" window will open with the extension loaded

### Testing

While in the Extension Development Host window:
1. Open or create a Python file
2. Type `flux` to see snippets
3. Press `Ctrl+Shift+P` and run "Fluxion: Create New Project"
4. Test the "Run Current Scene" command with `Ctrl+Shift+R`

## 📦 Building for Distribution

### Create VSIX Package

```bash
# Install vsce (VS Code Extension Manager)
npm install -g @vscode/vsce

# Package the extension
npm run package
vsce package
```

This creates a `.vsix` file you can:
- Install locally: `code --install-extension fluxion-vscode-0.1.0.vsix`
- Share with others
- Publish to the marketplace

### Publishing to VS Code Marketplace

1. Create a publisher account at https://marketplace.visualstudio.com/
2. Get a Personal Access Token from Azure DevOps
3. Login with vsce:
```bash
vsce login <publisher-name>
```
4. Publish:
```bash
vsce publish
```

## 🛠️ Development Commands

| Command | Description |
|---------|-------------|
| `npm run compile` | Compile TypeScript to JavaScript |
| `npm run watch` | Compile and watch for changes |
| `npm run package` | Build production bundle with webpack |
| `npm run lint` | Run ESLint |
| `npm test` | Run tests (if implemented) |

## 📁 Project Structure

```
fluxion-vscode-extension/
├── src/
│   ├── extension.ts              # Main entry point
│   ├── commands/
│   │   ├── createProject.ts      # Project generator
│   │   └── runScene.ts           # Run scene command
│   ├── features/
│   │   └── previewPanel.ts       # Preview webview
│   └── utils/
│       └── fluxionRunner.ts      # CLI wrapper
├── snippets/
│   └── fluxion.json              # Code snippets
├── media/
│   └── icon.png                  # Extension icon
├── package.json                  # Extension manifest
├── tsconfig.json                 # TypeScript config
├── webpack.config.js             # Webpack config
├── .eslintrc.json               # ESLint config
├── .vscodeignore                # Package excludes
├── README.md                     # User documentation
└── CHANGELOG.md                  # Version history
```

## 🔧 Configuration

The extension contributes these settings (configured in `package.json`):
- `fluxion.executablePath`
- `fluxion.defaultQuality`
- `fluxion.autoPreview`
- `fluxion.previewInEditor`
- `fluxion.additionalFlags`
- `fluxion.pythonPath`

## 🧪 Adding New Features

### Adding a New Command

1. Create command file in `src/commands/`:
```typescript
import * as vscode from 'vscode';

export function registerMyCommand(context: vscode.ExtensionContext) {
    return vscode.commands.registerCommand('fluxion.myCommand', () => {
        // Command implementation
    });
}
```

2. Register in `src/extension.ts`:
```typescript
import { registerMyCommand } from './commands/myCommand';

export function activate(context: vscode.ExtensionContext) {
    context.subscriptions.push(
        registerMyCommand(context)
    );
}
```

3. Add to `package.json` contributes section:
```json
{
    "command": "fluxion.myCommand",
    "title": "Fluxion: My Command",
    "category": "Fluxion"
}
```

### Adding New Snippets

Edit `snippets/fluxion.json`:
```json
{
    "My Snippet": {
        "prefix": "fluxMySnippet",
        "body": [
            "line 1",
            "line 2 with ${1:placeholder}"
        ],
        "description": "Description of snippet"
    }
}
```

## 🐛 Debugging

### Debug Extension Code

1. Set breakpoints in TypeScript files
2. Press `F5` to start debugging
3. Extension Development Host will pause at breakpoints

### View Debug Output

- Open Debug Console in VS Code
- Check "Fluxion" output channel in Extension Development Host
- Use `console.log()` in extension code

### Common Issues

**Extension not loading:**
- Check Debug Console for errors
- Verify `package.json` syntax
- Run `npm run compile` to check for TypeScript errors

**Commands not showing:**
- Check `contributes.commands` in `package.json`
- Verify command registration in `extension.ts`
- Check activation events

**Snippets not appearing:**
- Verify file is `.py` and language is Python
- Check snippet syntax in `snippets/fluxion.json`
- Reload Extension Development Host

## 📚 Resources

- [VS Code Extension API](https://code.visualstudio.com/api)
- [Extension Samples](https://github.com/microsoft/vscode-extension-samples)
- [Publishing Extensions](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)
- [Webview API](https://code.visualstudio.com/api/extension-guides/webview)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details
