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
exports.registerCreateProjectCommand = registerCreateProjectCommand;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function registerCreateProjectCommand(context) {
    return vscode.commands.registerCommand('fluxion.createProject', async () => {
        // Ask for project name
        const projectName = await vscode.window.showInputBox({
            prompt: 'Enter project name',
            placeHolder: 'my-fluxion-project',
            validateInput: (value) => {
                if (!value || value.trim().length === 0) {
                    return 'Project name cannot be empty';
                }
                if (!/^[a-zA-Z0-9-_]+$/.test(value)) {
                    return 'Project name can only contain letters, numbers, hyphens, and underscores';
                }
                return null;
            }
        });
        if (!projectName) {
            return; // User cancelled
        }
        // Ask for location
        const folders = await vscode.window.showOpenDialog({
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            openLabel: 'Select Parent Folder',
            title: 'Select where to create the project'
        });
        if (!folders || folders.length === 0) {
            return; // User cancelled
        }
        const parentPath = folders[0].fsPath;
        const projectPath = path.join(parentPath, projectName);
        // Check if folder already exists
        if (fs.existsSync(projectPath)) {
            vscode.window.showErrorMessage(`Folder "${projectName}" already exists in the selected location.`);
            return;
        }
        // Create project structure
        try {
            await createProjectStructure(projectPath, projectName, context);
            // Open the new project
            const openFolder = 'Open Project';
            const result = await vscode.window.showInformationMessage(`✅ Project "${projectName}" created successfully!`, openFolder, 'Cancel');
            if (result === openFolder) {
                const uri = vscode.Uri.file(projectPath);
                await vscode.commands.executeCommand('vscode.openFolder', uri);
            }
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to create project: ${error.message}`);
        }
    });
}
async function createProjectStructure(projectPath, projectName, context) {
    // Create directories
    fs.mkdirSync(projectPath, { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'scenes'), { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'media'), { recursive: true });
    // Create example scene file
    const exampleScene = `from fluxion import *

class WelcomeScene(Scene):
    """A simple welcome animation demonstrating Fluxion basics."""
    
    def construct(self):
        # Set background color
        self.camera.background_color = "#1a1a1a"
        
        # Create and animate title
        title = Text("Welcome to Fluxion!", font_size=72, color=BLUE)
        self.play(Write(title))
        self.wait(0.5)
        self.play(title.animate.to_edge(UP))
        
        # Create shapes
        circle = Circle(radius=1.5, color=YELLOW, fill_opacity=0.7)
        square = Square(side_length=3, color=GREEN, fill_opacity=0.7)
        
        # Animate shapes
        self.play(Create(circle))
        self.wait(0.5)
        self.play(Transform(circle, square))
        self.wait(0.5)
        
        # Add subtitle
        subtitle = Text("Create Beautiful Animations with Code", font_size=36)
        subtitle.next_to(square, DOWN, buff=1)
        self.play(FadeIn(subtitle, shift=UP))
        self.wait(1)
        
        # Cleanup
        self.play(
            FadeOut(title),
            FadeOut(circle),
            FadeOut(subtitle)
        )


class ShapesDemo(Scene):
    """Demonstration of various shapes and transformations."""
    
    def construct(self):
        self.camera.background_color = "#0f0f23"
        
        # Create shapes
        shapes = VGroup(
            Circle(color=RED, fill_opacity=0.8),
            Square(color=GREEN, fill_opacity=0.8),
            Triangle(color=BLUE, fill_opacity=0.8),
            Rectangle(width=2, height=1, color=PURPLE, fill_opacity=0.8)
        )
        shapes.arrange(RIGHT, buff=0.5)
        
        # Animate creation with lag
        self.play(LaggedStart(*[Create(shape) for shape in shapes], lag_ratio=0.2))
        self.wait()
        
        # Rotate all shapes
        self.play(Rotate(shapes, angle=PI))
        self.wait()
        
        # Scale and fade
        self.play(shapes.animate.scale(0.5))
        self.play(FadeOut(shapes))


# To render these scenes, run:
# fluxion -p -ql scenes/example.py WelcomeScene
# fluxion -p -ql scenes/example.py ShapesDemo
`;
    fs.writeFileSync(path.join(projectPath, 'scenes', 'example.py'), exampleScene);
    // Create requirements.txt
    const requirements = `fluxion-engine>=0.1.0
# Add your additional dependencies here
`;
    fs.writeFileSync(path.join(projectPath, 'requirements.txt'), requirements);
    // Create .gitignore
    const gitignore = `# Fluxion output
media/
*.mp4
*.gif
*.png

# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
*.egg-info/
.installed.cfg
*.egg

# Virtual environments
venv/
ENV/
env/
.venv

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db
`;
    fs.writeFileSync(path.join(projectPath, '.gitignore'), gitignore);
    // Create README.md
    const readme = `# ${projectName}

A Fluxion animation project created with the Fluxion VS Code extension.

## Getting Started

### Prerequisites

Make sure you have Fluxion Engine installed:

\`\`\`bash
pip install fluxion-engine
\`\`\`

Or install from requirements.txt:

\`\`\`bash
pip install -r requirements.txt
\`\`\`

### Project Structure

\`\`\`
${projectName}/
├── scenes/          # Your animation scene files
│   └── example.py   # Example scenes to get started
├── media/           # Rendered output (auto-generated)
├── requirements.txt # Python dependencies
└── README.md        # This file
\`\`\`

## Creating Animations

### Using VS Code Extension

1. Open a \`.py\` file in the \`scenes/\` folder
2. Press **Ctrl+Shift+R** (or Cmd+Shift+R on Mac) to render the current scene
3. Or right-click in the editor and select "Fluxion: Run Current Scene"
4. The preview will appear automatically in VS Code

### Using Command Line

Render a specific scene:

\`\`\`bash
fluxion -p -ql scenes/example.py WelcomeScene
\`\`\`

Quality presets:
- \`-ql\` - Low quality (fast, for quick previews)
- \`-qm\` - Medium quality
- \`-qh\` - High quality
- \`-qp\` - Production quality (slow, for final output)

Other useful flags:
- \`-p\` - Preview the animation after rendering
- \`-s\` - Show only the last frame (useful for debugging positions)
- \`--format gif\` - Export as GIF instead of MP4

## Code Snippets

The Fluxion extension provides many helpful snippets. Just type:
- \`fluxScene\` - Create a basic scene
- \`fluxVoiceScene\` - Create a voice-over scene
- \`fluxCircle\` - Create a circle
- \`fluxPlay\` - Play an animation
- And many more! Type \`flux\` in any Python file to see all snippets

## Resources

- [Fluxion Documentation](https://docs.fluxion-engine.com/)
- [Fluxion Examples](https://docs.fluxion-engine.com/en/stable/examples.html)
- [Fluxion GitHub](https://github.com/Fluxion-engine/fluxion)

## License

Your project license here.
`;
    fs.writeFileSync(path.join(projectPath, 'README.md'), readme);
}
//# sourceMappingURL=createProject.js.map