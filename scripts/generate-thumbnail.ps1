# PowerShell script to generate markdown thumbnails
# This creates a basic thumbnail preview system for markdown files

param(
    [Parameter(Mandatory=$true)]
    [string]$MarkdownFile,
    
    [Parameter(Mandatory=$false)]
    [string]$OutputPath = ""
)

# Function to generate a simple text preview image
function Generate-MarkdownThumbnail {
    param($FilePath, $ThumbnailPath)
    
    try {
        # Read first few lines of markdown file
        $content = Get-Content $FilePath -First 10 | Out-String
        
        # Remove markdown syntax for preview
        $preview = $content -replace '#+ ', '' -replace '\*\*([^*]+)\*\*', '$1' -replace '\*([^*]+)\*', '$1'
        $preview = $preview.Substring(0, [Math]::Min($preview.Length, 200))
        
        # Generate HTML for thumbnail
        $html = @"
<!DOCTYPE html>
<html>
<head>
    <style>
        body { 
            font-family: 'Segoe UI', sans-serif; 
            font-size: 12px; 
            padding: 10px; 
            margin: 0;
            background: white;
            width: 256px;
            height: 256px;
            overflow: hidden;
        }
        .header { 
            color: #0078d4; 
            font-weight: bold; 
            margin-bottom: 10px;
            border-bottom: 1px solid #ccc;
            padding-bottom: 5px;
        }
        .content { 
            line-height: 1.4; 
            color: #333;
        }
    </style>
</head>
<body>
    <div class="header">📄 Markdown Document</div>
    <div class="content">$preview...</div>
</body>
</html>
"@
        
        $tempHtml = [System.IO.Path]::GetTempFileName() + ".html"
        $html | Out-File -FilePath $tempHtml -Encoding UTF8
        
        Write-Host "Generated preview for: $(Split-Path $FilePath -Leaf)"
        Write-Host "Thumbnail would be saved to: $ThumbnailPath"
        
        # Clean up
        Remove-Item $tempHtml -ErrorAction SilentlyContinue
        
    } catch {
        Write-Error "Failed to generate thumbnail: $_"
    }
}

# Main execution
if ($MarkdownFile -and (Test-Path $MarkdownFile)) {
    $thumbnailPath = if ($OutputPath) { $OutputPath } else { $MarkdownFile + ".thumb.png" }
    Generate-MarkdownThumbnail -FilePath $MarkdownFile -ThumbnailPath $thumbnailPath
} else {
    Write-Host "Usage: .\generate-thumbnail.ps1 -MarkdownFile <path-to-md-file> [-OutputPath <output-path>]"
}