# Changelog

All notable changes to the Fluxion VS Code extension will be documented in this file.

## [0.1.1] - 2026-01-27

### Added
- **Fluxion Sidebar Panel**: Custom activity bar icon and sidebar explorer
  - Quick access to "Create New Project" command
  - Automatic discovery of Fluxion projects in workspace
  - Direct file navigation for scene files
  - Refresh button to update project list
- **Monochrome Icon**: Proper theme-aware icon for activity bar

### Changed
- Updated documentation URL to https://fluxionengine.app/
- Improved video preview panel with external player support
- Fixed audio playback issues in preview panel

### Fixed
- Path normalization for cross-platform compatibility
- Video file access in webview panels
- Activity bar icon display issues

## [0.1.0] - 2026-01-27

### Added
- ✨ Initial release of Fluxion VS Code Extension
- 🎨 40+ code snippets for scenes, shapes, animations, and patterns
- 🚀 Project scaffolding with "Create New Project" command
- 🧠 IntelliSense support for Fluxion API
- 🎬 Run & Preview panel for executing and viewing animations
- ⚙️ Quality preset selection (Low, Medium, High, Production)
- 📺 Video and image preview in VS Code webview
- 🔍 Automatic scene detection in Python files
- ⌨️ Keyboard shortcuts for common actions
- 📝 Integrated output channel for Fluxion logs
- 🎯 Context menu integration for Python files
- 📚 Comprehensive documentation and examples

### Features
- Scene templates: Basic Scene, VoiceOverScene, 3DScene, MovingCameraScene
- Shape snippets: Circle, Square, Rectangle, Triangle, Arrow, Dot, Line, and more
- Animation snippets: Create, Transform, FadeIn/Out, Write, Rotate, Scale, Move
- Math object snippets: MathTex, Text, NumberLine, NumberPlane, DecimalNumber
- Complete animation template for quick start
- Automatic preview panel with video controls
- Multi-scene file support with scene selection
- Customizable Fluxion executable path
- Additional CLI flags configuration

### Configuration Options
- `fluxion.executablePath` - Path to Fluxion CLI
- `fluxion.defaultQuality` - Default render quality
- `fluxion.autoPreview` - Auto-show preview after render
- `fluxion.previewInEditor` - Preview in VS Code vs external player
- `fluxion.additionalFlags` - Custom CLI arguments
- `fluxion.pythonPath` - Python interpreter path

---

## Planned Features

### [0.2.0] - Future
- Snippet customization interface
- Render queue for batch processing
- Scene outline view in sidebar
- Git integration for version control of scenes
- Export presets manager
- Performance profiling tools

### [0.3.0] - Future
- Live preview with auto-refresh on file save
- Interactive parameter tweaking
- Animation timeline editor
- Color picker for Fluxion colors
- Code formatting with Fluxion style guide

---

Format: [Version] - Date

Types of changes:
- **Added** for new features
- **Changed** for changes in existing functionality
- **Deprecated** for soon-to-be removed features
- **Removed** for now removed features
- **Fixed** for any bug fixes
- **Security** for security updates
