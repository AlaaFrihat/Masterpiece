$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$outDir = "C:\Users\user\.gemini\antigravity\brain\a682e45b-022a-44f7-b06d-47b2a4e0b80e"

$tests = @(
    @{ Url = "http://127.0.0.1:5501/seeds.html?category=flowers"; Out = "$outDir\snap_seeds_flowers_direct.png" },
    @{ Url = "http://127.0.0.1:5501/seeds.html?category=seeds"; Out = "$outDir\snap_seeds_all_seeds_direct.png" },
    @{ Url = "http://127.0.0.1:5501/seeds.html?category=fruits"; Out = "$outDir\snap_seeds_fruits_direct.png" },
    @{ Url = "http://127.0.0.1:5501/seeds.html?category=vegetables"; Out = "$outDir\snap_seeds_vegetables_direct.png" }
)

foreach ($t in $tests) {
    $args = @(
        "--headless=new",
        "--disable-gpu",
        "--window-size=1440,1200",
        "--hide-scrollbars",
        "--screenshot=$($t.Out)",
        $t.Url
    )
    Start-Process -FilePath $edgePath -ArgumentList $args -Wait
    Start-Sleep -Milliseconds 600
    Write-Host "Captured: $($t.Out)"
}
