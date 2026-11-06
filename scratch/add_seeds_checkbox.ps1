$path = "c:\Users\user\Desktop\Masterpiece\seeds.html"
$content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

$target = '<legend>Product categories</legend>'
$replacement = @"
<legend>Product categories</legend>
                  <label class="check-row"
                    ><input
                      class="form-check-input category-filter"
                      type="checkbox"
                      value="seeds"
                    /><span>Seeds</span></label
                  >
"@

if ($content.Contains($target) -and -not $content.Contains('value="seeds"')) {
    $content = $content.Replace($target, $replacement)
    [System.IO.File]::WriteAllText($path, $content, [System.Text.Encoding]::UTF8)
    Write-Host "Successfully added Seeds category checkbox!"
} else {
    Write-Host "Seeds checkbox already present or target not found."
}
