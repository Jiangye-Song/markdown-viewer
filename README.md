# Markdown Viewer

A simple, lightweight Electron-based markdown viewer for Windows with file association support.

## Features

- 📄 **Clean Interface**: Simple, GitHub-like markdown rendering
- 🖱️ **Drag & Drop**: Drop markdown files directly into the app
- ⌨️ **Keyboard Shortcuts**: Ctrl+O to open, Ctrl+R to refresh, Ctrl+P to print
- 🖨️ **Print Support**: Clean, formatted printing without UI elements
- 🔗 **External Links**: Automatically opens links in your default browser
- 🎨 **Syntax Highlighting**: Code blocks with syntax highlighting
- 📁 **File Association**: Register as default app for .md files
- 🚀 **No Server Required**: Completely offline application

## Installation

1. Install dependencies:
   ```
   npm install
   ```

2. Run in development mode:
   ```
   npm start
   ```

3. Build for Windows:
   ```
   npm run build-win
   ```

## Windows File Association

To register the app as the default markdown viewer:

1. Build the application first: `npm run build-win`
2. Install the generated installer from the `dist` folder
3. Run the `register-file-association.reg` file to add "Open with Markdown Viewer" to the context menu
4. Right-click any .md file and select "Open with Markdown Viewer"

## Supported File Types

- `.md`
- `.markdown`
- `.mdown`
- `.mkd`
- `.mkdn`

## Keyboard Shortcuts

- `Ctrl+O` - Open file
- `Ctrl+R` - Reload current file (re-read from disk)
- `Ctrl+Q` - Quit application

## License

MIT