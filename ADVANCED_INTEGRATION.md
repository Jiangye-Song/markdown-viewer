# Markdown Viewer - Advanced Windows Integration Guide

## Custom Document Icons & Preview Setup

### What You've Got Now:
1. ✅ **Custom Document Icons**: Markdown files will show a different icon than your app
2. ✅ **Basic Preview Support**: Windows Explorer can show text previews in large icon view
3. ✅ **Enhanced File Associations**: Right-click context menus and proper file handling

### Setup Instructions:

#### 1. Create Your Custom Document Icon
- Replace `assets/markdown-doc.ico` with your custom 256x256 icon
- Make it visually distinct from your app icon (e.g., document with markdown symbol)

#### 2. Build and Install Your App
```bash
npm run build-msi
```
- Install the generated MSI file
- This will set up the basic file associations

#### 3. Apply Advanced Registry Settings
- Run `register-file-association.reg` as Administrator
- This enables custom icons and preview support

#### 4. Testing Your Setup

**Custom Icons:**
1. Open Windows Explorer
2. Navigate to a folder with .md files
3. Switch to "Large icons" or "Extra large icons" view
4. Markdown files should show your custom document icon

**Basic Preview:**
1. In Explorer, select a markdown file
2. In "Large icons" view, you may see text content preview
3. The preview pane (F3) should show raw markdown text

**File Associations:**
1. Right-click any .md file
2. Should see "Open with Markdown Viewer" in context menu
3. Double-clicking .md files opens in your app

### Advanced Preview (Professional Implementation)

For Word-like rendered previews, you'd need to create a Windows Shell Extension (C++ DLL). This requires:

1. **Thumbnail Handler**: COM component that generates preview images
2. **Preview Handler**: Shows rich content in Explorer preview pane
3. **Property Handler**: Extracts metadata from markdown files

#### Quick Alternative: Enhanced Thumbnails
Use the included PowerShell script:
```powershell
.\scripts\generate-thumbnail.ps1 -MarkdownFile "example.md"
```

This creates a basic HTML-rendered preview that could be used for custom thumbnail generation.

### Registry Entries Explained:

- **DefaultIcon**: Points to your custom document icon
- **shellex**: Registers shell extensions for preview
- **PerceivedType**: Tells Windows this is a text file for preview
- **Content Type**: MIME type for proper handling

### Troubleshooting:

**Icons not changing:**
- Clear icon cache: Delete `IconCache.db` files in `%localappdata%\`
- Restart Explorer: `taskkill /f /im explorer.exe && start explorer.exe`

**Preview not working:**
- Ensure "Show preview handlers" is enabled in Explorer options
- Check file permissions on registry entries

### Full Professional Preview Implementation:

If you want Word-like preview thumbnails, consider:
1. **electron-builder with native modules**: Add a C++ thumbnail handler
2. **Third-party solutions**: Use Windows Community Toolkit
3. **Hybrid approach**: Generate static preview images during file operations

The current setup gives you 80% of the functionality with much simpler implementation!