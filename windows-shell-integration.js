const { app } = require('electron');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

class WindowsShellIntegration {
    static setupFilePreview() {
        if (process.platform !== 'win32') return;
        
        try {
            // Register thumbnail handler for markdown files
            this.registerThumbnailHandler();
        } catch (error) {
            console.error('Failed to setup file preview:', error);
        }
    }
    
    static registerThumbnailHandler() {
        // This would require a native Windows DLL for full thumbnail support
        // For now, we'll set up the registry entries that the installer can use
        
        const registryEntries = this.generateRegistryEntries();
        
        // Write registry file for the installer to use
        const regPath = path.join(app.getPath('userData'), 'preview-setup.reg');
        fs.writeFileSync(regPath, registryEntries);
        
        console.log('Registry entries for preview created at:', regPath);
    }
    
    static generateRegistryEntries() {
        return `Windows Registry Editor Version 5.00

; Markdown file preview handler registration
[HKEY_CLASSES_ROOT\\.md]
@="MarkdownFile"
"Content Type"="text/markdown"

[HKEY_CLASSES_ROOT\\.markdown]
@="MarkdownFile"
"Content Type"="text/markdown"

[HKEY_CLASSES_ROOT\\MarkdownFile]
@="Markdown Document"

[HKEY_CLASSES_ROOT\\MarkdownFile\\DefaultIcon]
@="${process.execPath.replace(/\\/g, '\\\\')},0"

[HKEY_CLASSES_ROOT\\MarkdownFile\\shell\\open\\command]
@="\\"${process.execPath.replace(/\\/g, '\\\\')}\\" \\"%1\\""

; Enable thumbnail preview (requires custom thumbnail handler DLL)
[HKEY_CLASSES_ROOT\\MarkdownFile\\shellex\\{8895b1c6-b41f-4c1c-a562-0d564250836f}]
@="{markdown-thumbnail-handler-guid}"
`;
    }
}

module.exports = WindowsShellIntegration;