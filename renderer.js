const { ipcRenderer } = require('electron');
const MarkdownIt = require('markdown-it');
const hljs = require('highlight.js');
const fs = require('fs');
const path = require('path');

// Initialize markdown-it with syntax highlighting
const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true,
    highlight: function (str, lang) {
        if (lang && hljs.getLanguage(lang)) {
            try {
                return hljs.highlight(str, { language: lang }).value;
            } catch (__) {}
        }
        return ''; // use external default escaping
    }
});

// Theme management
let currentTheme = 'light';
let themeStylesheet = null;

function loadTheme(themeName) {
    // Remove existing theme stylesheet
    if (themeStylesheet) {
        themeStylesheet.remove();
    }
    
    // Load new theme
    const themePath = path.join(__dirname, 'themes', `${themeName}.css`);
    
    if (fs.existsSync(themePath)) {
        themeStylesheet = document.createElement('link');
        themeStylesheet.rel = 'stylesheet';
        themeStylesheet.href = themePath;
        themeStylesheet.id = 'theme-stylesheet';
        document.head.appendChild(themeStylesheet);
        
        currentTheme = themeName;
        
        // Store theme preference
        localStorage.setItem('selectedTheme', themeName);
        
        // Update theme indicator
        themeIndicator.textContent = `Theme: ${themeName.charAt(0).toUpperCase() + themeName.slice(1)}`;
        
        updateStatus(`Theme changed to: ${themeName}`);
    } else {
        updateStatus(`Theme not found: ${themeName}`);
    }
}

// DOM elements
const dropZone = document.getElementById('drop-zone');
const markdownContent = document.getElementById('markdown-content');
const status = document.getElementById('status');
const themeIndicator = document.getElementById('theme-indicator');
const selectFileBtn = document.getElementById('select-file-btn');

let currentFilePath = null;

// Status update function
function updateStatus(message) {
    status.textContent = message;
    setTimeout(() => {
        status.textContent = 'Ready';
    }, 3000);
}

// File reading and rendering function
async function loadMarkdownFile(filePath) {
    try {
        updateStatus('Loading file...');
        
        const result = await ipcRenderer.invoke('read-file', filePath);
        
        if (result.success) {
            // Update UI
            currentFilePath = filePath;
            const name = filePath.split('\\').pop();
            
            // Render markdown
            const html = md.render(result.content);
            markdownContent.innerHTML = html;
            
            // Show content, hide drop zone
            dropZone.style.display = 'none';
            markdownContent.style.display = 'block';
            
            updateStatus(`Loaded: ${name}`);
        } else {
            updateStatus(`Error: ${result.error}`);
        }
    } catch (error) {
        updateStatus(`Error loading file: ${error.message}`);
    }
}

// File selection dialog
function openFileDialog() {
    // Trigger the menu action which will handle the file dialog
    ipcRenderer.send('open-file-dialog');
}

// Drag and drop handlers
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    
    const files = Array.from(e.dataTransfer.files);
    const markdownFile = files.find(file => 
        file.name.toLowerCase().match(/\.(md|markdown|mdown|mkd|mkdn)$/i)
    );
    
    if (markdownFile) {
        loadMarkdownFile(markdownFile.path);
    } else {
        updateStatus('Please drop a markdown file');
    }
});

// Button click handlers
selectFileBtn.addEventListener('click', openFileDialog);

// IPC listeners
ipcRenderer.on('open-file', (event, filePath) => {
    loadMarkdownFile(filePath);
});

ipcRenderer.on('reload-current-file', () => {
    if (currentFilePath) {
        loadMarkdownFile(currentFilePath);
        updateStatus('File reloaded');
    }
});

ipcRenderer.on('change-theme', (event, themeName) => {
    loadTheme(themeName);
});

// Handle print requests
ipcRenderer.on('print-content', () => {
    printMarkdownContent(false);
});

ipcRenderer.on('print-content-with-options', () => {
    printMarkdownContent(true);
});

// Print function that only prints the markdown content
function printMarkdownContent() {
    const contentElement = document.querySelector('.content');
    if (!contentElement || !contentElement.innerHTML.trim()) {
        alert('No content to print. Please open a markdown file first.');
        return;
    }

    // Create a new invisible window for printing
    const printWindow = window.open('', '_blank', 'width=1,height=1,left=-1000,top=-1000');
    
    // Get the current theme styles
    const currentThemeCSS = themeStylesheet ? themeStylesheet.innerHTML : '';
    
    // Create the print document
    const printHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Print - ${currentFilePath ? path.basename(currentFilePath) : 'Markdown Document'}</title>
    <style>
        /* Base print styles */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #24292e;
            background: white;
            padding: 1in;
            font-size: 12pt;
        }
        
        /* Typography */
        h1, h2, h3, h4, h5, h6 {
            margin-top: 24pt;
            margin-bottom: 12pt;
            font-weight: 600;
            line-height: 1.25;
            page-break-after: avoid;
        }
        
        h1 { font-size: 20pt; border-bottom: 1pt solid #eaecef; padding-bottom: 6pt; }
        h2 { font-size: 18pt; border-bottom: 1pt solid #eaecef; padding-bottom: 6pt; }
        h3 { font-size: 16pt; }
        h4 { font-size: 14pt; }
        h5 { font-size: 12pt; }
        h6 { font-size: 11pt; color: #6a737d; }
        
        p {
            margin-bottom: 12pt;
            orphans: 3;
            widows: 3;
        }
        
        /* Code */
        code {
            background: #f6f8fa;
            border-radius: 3pt;
            font-size: 10pt;
            font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
            padding: 1pt 3pt;
        }
        
        pre {
            background: #f6f8fa;
            border-radius: 3pt;
            font-size: 10pt;
            font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
            line-height: 1.45;
            overflow: visible;
            padding: 12pt;
            margin: 12pt 0;
            page-break-inside: avoid;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        
        pre code {
            background: transparent;
            border-radius: 0;
            font-size: inherit;
            padding: 0;
        }
        
        /* Lists */
        ul, ol {
            margin: 12pt 0;
            padding-left: 24pt;
        }
        
        li {
            margin-bottom: 6pt;
        }
        
        li > p {
            margin-bottom: 6pt;
        }
        
        /* Tables */
        table {
            border-collapse: collapse;
            border-spacing: 0;
            display: table;
            margin: 12pt 0;
            width: 100%;
            page-break-inside: avoid;
        }
        
        table th, table td {
            border: 1pt solid #dfe2e5;
            padding: 6pt 9pt;
            font-size: 11pt;
        }
        
        table th {
            background: #f6f8fa;
            font-weight: 600;
        }
        
        table tr:nth-child(2n) {
            background: #f6f8fa;
        }
        
        /* Blockquotes */
        blockquote {
            border-left: 3pt solid #dfe2e5;
            color: #6a737d;
            margin: 12pt 0;
            padding-left: 12pt;
        }
        
        blockquote > :first-child {
            margin-top: 0;
        }
        
        blockquote > :last-child {
            margin-bottom: 0;
        }
        
        /* Images */
        img {
            max-width: 100%;
            height: auto;
            page-break-inside: avoid;
        }
        
        /* Links */
        a {
            color: #0366d6;
            text-decoration: none;
        }
        
        a:hover {
            text-decoration: underline;
        }
        
        /* Print URLs after links */
        @media print {
            a[href]:after {
                content: " (" attr(href) ")";
                font-size: 9pt;
                color: #6a737d;
            }
            
            a[href^="#"]:after {
                content: "";
            }
        }
        
        /* Horizontal rules */
        hr {
            border: none;
            border-bottom: 1pt solid #eaecef;
            height: 3pt;
            margin: 18pt 0;
        }
        
        /* Task lists */
        .task-list-item {
            list-style-type: none;
        }
        
        .task-list-item input {
            margin: 0 6pt 0 -18pt;
        }
        
        /* Syntax highlighting - simplified for print */
        .hljs {
            color: #333;
            background: #f8f8f8;
        }
        
        /* Page breaks */
        .page-break {
            page-break-before: always;
        }
        
        /* Hide line numbers and other code decorations */
        .hljs-ln-numbers,
        .hljs-ln-code {
            border: none !important;
        }
    </style>
</head>
<body>
    ${contentElement.innerHTML}
</body>
</html>`;
    
    // Write the content to the print window
    printWindow.document.write(printHTML);
    printWindow.document.close();
    
    // Wait for content to load, then print
    printWindow.onload = () => {
        setTimeout(() => {
            printWindow.print();
            // Close the print window immediately after print dialog opens
            setTimeout(() => {
                printWindow.close();
            }, 100);
        }, 100);
    };
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
            case 'o':
                e.preventDefault();
                openFileDialog();
                break;
            case 'r':
                e.preventDefault();
                if (currentFilePath) {
                    loadMarkdownFile(currentFilePath);
                }
                break;
            case 'p':
                e.preventDefault();
                if (e.shiftKey) {
                    // Ctrl+Shift+P: Print with options
                    printMarkdownContent(true);
                } else {
                    // Ctrl+P: Quick print
                    printMarkdownContent(false);
                }
                break;
        }
    }
});

// Handle external links
document.addEventListener('click', (e) => {
    if (e.target.tagName === 'A' && e.target.href.startsWith('http')) {
        e.preventDefault();
        require('electron').shell.openExternal(e.target.href);
    }
});

// Initialize
updateStatus('Ready - Drop a markdown file or click "Select File"');

// Load saved theme on startup
const savedTheme = localStorage.getItem('selectedTheme') || 'light';
loadTheme(savedTheme);