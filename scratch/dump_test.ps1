$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$out = & $edge --headless=new --disable-gpu --dump-dom "http://127.0.0.1:5501/scratch/test_custom_discount.html"
$out | Out-File -FilePath "scratch/dump_test.html" -Encoding utf8
Write-Output "Dump completed. Length: $($out.Length)"
