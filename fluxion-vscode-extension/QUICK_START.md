# 🚀 Fluxion VS Code Extension - Quick Start Guide

## For Users: Testing the Extension

### Step 1: Open Extension in VS Code
```bash
cd c:\Users\satya\Documents\GitHub\fluxion\fluxion\fluxion-vscode-extension
code .
```

### Step 2: Launch Extension Development Host
1. Press `F5` (or go to Run → Start Debugging)
2. A new VS Code window opens with the extension loaded
3. This is the "Extension Development Host" where you can test

### Step 3: Create Your First Project
In the Extension Development Host window:
1. Press `Ctrl+Shift+P`
2. Type "Fluxion: Create New Project"
3. Enter project name: `test-animation`
4. Select a folder location
5. Click "Open Project"

### Step 4: Explore the Generated Project
You should see:
```
test-animation/
├── scenes/
│   └── example.py    ← Open this file!
├── media/
├── .gitignore
├── requirements.txt
└── README.md
```

### Step 5: Try Code Snippets
1. Open `scenes/example.py`
2. Create a new scene below the existing ones
3. Type `fluxScene` and press Tab
4. Try other snippets:
   - `fluxCircle` - Create a circle
   - `fluxPlay` - Play an animation
   - `fluxSpeak` - Add voice narration

### Step 6: Run an Animation
1. Make sure Fluxion is installed: `pip install fluxion-engine`
2. Open `scenes/example.py`
3. Press `Ctrl+Shift+R` (or right-click → "Fluxion: Run Current Scene")
4. Select `WelcomeScene`
5. Choose quality: "⚡ Low (Fast)"
6. Watch the preview appear!

### Step 7: Explore All Features

**Commands (Ctrl+Shift+P):**
- `Fluxion: Create New Project`
- `Fluxion: Run Current Scene`
- `Fluxion: Preview Last Render`
- `Fluxion: Select Quality Preset`
- `Fluxion: Open Documentation`

**Snippets (type and Tab):**
- Scene: `fluxScene`, `fluxVoiceScene`, `flux3DScene`
- Shapes: `fluxCircle`, `fluxSquare`, `fluxText`, `fluxMath`
- Animations: `fluxPlay`, `fluxCreate`, `fluxTransform`, `fluxFadeIn`
- Complete: `fluxTemplate` (full scene with all elements)

**Settings:**
File → Preferences → Settings → Search "Fluxion"

---

## For Developers: Adding Features

### Project Structure
```
src/
├── extension.ts           ← Main entry point
├── commands/
│   ├── createProject.ts  ← Project generator
│   └── runScene.ts       ← Run scene command
├── features/
│   └── previewPanel.ts   ← Preview webview
└── utils/
    └── fluxionRunner.ts  ← Fluxion CLI wrapper
```

### Development Workflow

**1. Make Changes:**
Edit TypeScript files in `src/`

**2. Compile:**
```bash
npm run compile
# Or watch mode: npm run watch
```

**3. Test:**
Press `F5` to reload Extension Development Host

**4. Debug:**
- Set breakpoints in TypeScript files
- Check Debug Console for output
- View "Fluxion" output channel in Extension Development Host

### Adding a New Snippet

Edit `snippets/fluxion.json`:
```json
{
  "My Custom Snippet": {
    "prefix": "fluxCustom",
    "body": [
      "${1:variable} = ${2:value}",
      "$0"
    ],
    "description": "My custom snippet"
  }
}
```

Reload extension (`F5`) and test with `fluxCustom` + Tab

---

## 📊 Testing Checklist

### Basic Functionality
- [ ] Extension loads without errors
- [ ] All commands appear in Command Palette
- [ ] Snippets work in Python files
- [ ] Project generator creates valid project
- [ ] Run scene executes Fluxion CLI
- [ ] Preview panel displays video

### Snippet Testing
Test each snippet category (see TESTING_GUIDE.md):
- [ ] Scene templates (fluxScene, fluxVoiceScene, etc.)
- [ ] Shape snippets (fluxCircle, fluxSquare, etc.)
- [ ] Animation snippets (fluxPlay, fluxTransform, etc.)
- [ ] Helper snippets (fluxWait, fluxColors, etc.)

### Feature Testing
- [ ] Create 3+ projects with different names
- [ ] Render scenes with all quality presets
- [ ] Test with files containing multiple scenes
- [ ] Preview different file types (MP4, GIF, PNG)
- [ ] Test error handling (no Fluxion, syntax errors, etc.)

### Edge Cases
- [ ] Invalid project names
- [ ] Existing folder conflicts
- [ ] Non-Python files
- [ ] Files with no scenes
- [ ] Very long renders
- [ ] Large output files

---

## 🎯 Quick Test Script

Copy and run this complete test:

```python
# 1. Create new project: Ctrl+Shift+P → "Fluxion: Create New Project" → "quick-test"

# 2. Create this file: scenes/test.py
from fluxion import *

class QuickTest(Scene):
    def construct(self):
        self.camera.background_color = "#1a1a1a"
        
        # Title
        title = Text("Extension Test", font_size=72, color=BLUE)
        self.play(Write(title))
        self.wait(0.5)
        
        # Shape
        circle = Circle(radius=2, color=YELLOW, fill_opacity=0.7)
        self.play(Create(circle))
        
        # Transform
        square = Square(side_length=4, color=GREEN, fill_opacity=0.7)
        self.play(Transform(circle, square))
        
        # Cleanup
        self.play(FadeOut(title), FadeOut(circle))

# 3. Run: Ctrl+Shift+R → QuickTest → Low quality
# 4. Verify preview appears with animation
```

---

## 📚 Complete Documentation

1. **[TESTING_GUIDE.md](file:///C:/Users/satya/.gemini/antigravity/brain/9a5ae855-3f16-4e91-b8ad-af266ab1592d/TESTING_GUIDE.md)** - 117+ test cases covering every feature
2. **[walkthrough.md](file:///C:/Users/satya/.gemini/antigravity/brain/9a5ae855-3f16-4e91-b8ad-af266ab1592d/walkthrough.md)** - Complete implementation overview
3. **[DEVELOPMENT.md](file:///c:/Users/satya/Documents/GitHub/fluxion/fluxion/fluxion-vscode-extension/DEVELOPMENT.md)** - Developer guide
4. **[README.md](file:///c:/Users/satya/Documents/GitHub/fluxion/fluxion/fluxion-vscode-extension/README.md)** - User documentation

---

## 🎬 Video Demo Script

Record a demo showing:
1. **Installing Extension** (F5 → Extension Development Host)
2. **Creating Project** (Ctrl+Shift+P → Create New Project)
3. **Using Snippets** (fluxScene → fluxCircle → fluxPlay)
4. **Running Animation** (Ctrl+Shift+R → Select scene → Preview)
5. **All Features** (Commands, settings, preview controls)

---

## ✅ You're Ready!

The extension is fully implemented and ready to test. Start with the Quick Test Script above, then explore the comprehensive testing guide for hundreds more test scenarios.

**Happy Testing! 🚀**
