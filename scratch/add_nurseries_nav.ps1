Get-ChildItem admin-*.html | ForEach-Object {
    $file = $_.FullName
    $c = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

    if ($c.Contains('data-section="nurseries"')) {
        Write-Host "Already has nurseries: $($_.Name)"
        return
    }

    $inserted = $false

    # Pattern A with \r\n: Categories &amp; Rooms</span></button\r\n        ><button
    if ($c.Contains("Categories &amp; Rooms</span></button`r`n        ><button")) {
        $c = $c.Replace(
            "Categories &amp; Rooms</span></button`r`n        ><button",
            "Categories &amp; Rooms</span></button`r`n        ><button data-section=""nurseries"">`r`n          ⚘ <span>Nurseries &amp; Partners</span><i>5</i></button`r`n        ><button"
        )
        $inserted = $true
    }
    # Pattern A with \n: Categories &amp; Rooms</span></button\n        ><button
    elseif ($c.Contains("Categories &amp; Rooms</span></button`n        ><button")) {
        $c = $c.Replace(
            "Categories &amp; Rooms</span></button`n        ><button",
            "Categories &amp; Rooms</span></button`n        ><button data-section=""nurseries"">`n          ⚘ <span>Nurseries &amp; Partners</span><i>5</i></button`n        ><button"
        )
        $inserted = $true
    }

    if ($inserted) {
        [System.IO.File]::WriteAllText($file, $c, [System.Text.Encoding]::UTF8)
        Write-Host "Updated $($_.Name)"
    } else {
        Write-Host "Skipped or not matched: $($_.Name)"
    }
}
