# Theming Guide for Markdown Viewer

## Default Themes

The Markdown Viewer comes with several built-in themes:

- **Light** - Clean GitHub-like light theme (default)
- **Dark** - Modern dark theme with good contrast
- **Solarized** - Popular Solarized Light color scheme

## Creating Custom Themes

### Quick Start
1. Go to `View > Themes > Open Themes Folder`
2. Copy `custom-template.css` to a new file (e.g., `mytheme.css`)
3. Edit the CSS custom properties (variables) to your liking
4. Go to `View > Themes > Reload Themes` to refresh the menu
5. Select your new theme from `View > Themes`

### CSS Variables Reference

```css
:root {
  /* Background Colors */
  --bg-primary: #ffffff;        /* Main content background */
  --bg-secondary: #f6f8fa;      /* Code blocks, table stripes */
  --bg-tertiary: #f1f1f1;       /* App background */
  
  /* Text Colors */
  --text-primary: #24292e;      /* Main text color */
  --text-secondary: #586069;    /* Secondary text, status bar */
  --text-muted: #6a737d;        /* Muted text, blockquotes */
  
  /* Border Colors */
  --border-primary: #e1e4e8;    /* Main borders, footer */
  --border-secondary: #dfe2e5;  /* Table borders, HR lines */
  
  /* Accent Colors */
  --accent-primary: #0366d6;    /* Links, primary buttons */
  --accent-hover: #0256cc;      /* Button hover state */
  --success: #28a745;           /* Success buttons */
  --success-hover: #218838;     /* Success button hover */
  
  /* Component-Specific Colors */
  --shadow: rgba(0,0,0,0.1);              /* Box shadows */
  --code-bg: #f6f8fa;                     /* Code background */
  --blockquote-border: #dfe2e5;           /* Blockquote left border */
  --table-stripe: #f6f8fa;                /* Alternate table rows */
  --table-header-bg: #f6f8fa;             /* Table headers */
  --scrollbar-track: #f1f1f1;             /* Scrollbar track */
  --scrollbar-thumb: #c1c1c1;             /* Scrollbar thumb */
  --scrollbar-thumb-hover: #a8a8a8;       /* Scrollbar thumb hover */
  --drop-zone-border: #d1d5da;            /* Drop zone border */
  --drop-zone-hover-bg: #f1f8ff;          /* Drop zone hover background */
  --drop-zone-hover-border: #0366d6;      /* Drop zone hover border */
}
```

### Theme Examples

#### Material Design Theme
```css
:root {
  --bg-primary: #fafafa;
  --bg-secondary: #f5f5f5;
  --bg-tertiary: #eeeeee;
  --text-primary: #212121;
  --text-secondary: #757575;
  --text-muted: #9e9e9e;
  --accent-primary: #2196f3;
  --accent-hover: #1976d2;
  --success: #4caf50;
  --success-hover: #388e3c;
}
```

#### High Contrast Theme
```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f0f0f0;
  --bg-tertiary: #e0e0e0;
  --text-primary: #000000;
  --text-secondary: #333333;
  --text-muted: #666666;
  --accent-primary: #0000ff;
  --accent-hover: #0000cc;
  --success: #008000;
  --success-hover: #006600;
}
```

## Tips for Theme Creation

### Color Contrast
- Ensure good contrast ratios for readability (WCAG 2.1 AA: 4.5:1 for normal text)
- Test your theme with both light and dark syntax highlighting
- Use tools like [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)

### Color Harmony
- Use color palette generators like [Coolors.co](https://coolors.co)
- Consider using established color schemes (Material, Solarized, etc.)
- Maintain consistent color temperature (warm/cool)

### Testing
- Test with various markdown files (headers, code, tables, links)
- Check both the drop zone and content view
- Verify scrollbar visibility and usability

## Advanced Customization

For more complex theming, you can override any CSS in your theme file. The theme files are loaded after the base styles, so they take precedence.

Example of custom styling:
```css
/* Custom heading styles */
.markdown-content h1 {
  background: linear-gradient(90deg, var(--accent-primary), transparent);
  padding: 10px;
  border-radius: 5px;
}

/* Custom code block styling */
.markdown-content pre {
  border-left: 4px solid var(--accent-primary);
  box-shadow: 0 2px 4px var(--shadow);
}
```

## Troubleshooting

- **Theme not appearing**: Make sure the file is in the `themes` folder and has a `.css` extension
- **Theme not updating**: Try `View > Themes > Reload Themes`
- **Colors not changing**: Verify you're using the correct CSS variable names
- **Text hard to read**: Check contrast ratios between text and background colors