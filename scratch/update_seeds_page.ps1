$path = "c:\Users\user\Desktop\Masterpiece\seeds.html"
$content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

# 1. Add Seeds filter checkbox before vegetables
$filterTarget = '<input
                      class="form-check-input category-filter"
                      type="checkbox"
                      value="vegetables"'

$filterReplacement = '<input
                      class="form-check-input category-filter"
                      type="checkbox"
                      value="seeds"
                    /><span>Seeds</span></label
                  >
                  <label class="check-row"
                    ><input
                      class="form-check-input category-filter"
                      type="checkbox"
                      value="vegetables"'

if ($content.Contains($filterTarget) -and -not $content.Contains('value="seeds"')) {
    $content = $content.Replace($filterTarget, $filterReplacement)
    Write-Host "Added Seeds category filter"
} else {
    Write-Host "Filter check: either already present or target not matched"
}

# 2. Add 16 new products before the end of #productGrid
$productsHtml = @"
              <div
                class="col product-column"
                data-category="flowers"
                data-quality="organic heirloom"
                data-price="4.50"
                data-rank="13"
                data-newest="25"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Heritage bloom</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Damask Rose Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-rose"
                      role="img"
                      aria-label="Damask rose seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 108V58m0 26c-16-2-24-11-21-23 13 1 19 7 21 17m0 6c16-2 23-11 21-23-13 1-19 7-21 17" />
                        <circle class="flower-center" cx="60" cy="40" r="10" />
                        <path class="petals" d="M60 22c-9 0-17 7-17 16 0 13 17 22 17 22s17-9 17-22c0-9-8-16-17-16Z" />
                        <path class="leaf-detail" d="M53 38c2-4 6-6 11-4" />
                      </svg>
                      <strong>Damask Rose</strong>
                      <small>HEIRLOOM · 25 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Flower Seeds</p>
                    <h3>Damask Rose Seeds</h3>
                    <div class="product-price"><span>$4.50</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Damask Rose Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="flowers"
                data-quality="heirloom beginner"
                data-price="4.75"
                data-rank="14"
                data-newest="26"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">National flower</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Royal Black Iris Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-iris"
                      role="img"
                      aria-label="Black iris seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 108V54m0 28c-18-1-26-12-23-24 14 1 21 8 23 18m0 6c18-1 26-12 23-24-14 1-21 8-23 18" />
                        <path class="petals" d="M60 22c-6 8-14 14-14 24 6 2 12-1 14-8 2 7 8 10 14 8 0-10-8-16-14-24Z" />
                        <path class="fruit" d="M42 46c-7 8-10 18-6 24 7 1 14-6 16-16m26-8c7 8 10 18 6 24-7 1-14-6-16-16" />
                      </svg>
                      <strong>Black Iris</strong>
                      <small>NATIVE · 20 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Flower Seeds</p>
                    <h3>Royal Black Iris Seeds</h3>
                    <div class="product-price"><span>$4.75</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Royal Black Iris Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="flowers"
                data-quality="organic beginner"
                data-price="3.25"
                data-rank="15"
                data-newest="27"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Herbal tea</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Golden Chamomile Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-chamomile"
                      role="img"
                      aria-label="Chamomile seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 108V62m0 24c-15-1-22-9-20-20 12 1 18 6 20 15m0 5c15-1 22-9 20-20-12 1-18 6-20 15" />
                        <circle class="flower-center" cx="60" cy="42" r="11" />
                        <path class="petals" d="M60 21v10m0 22v10M39 42h10m22 0h10M45 27l7 7m16 16 7 7m0-30-7 7M52 52l-7 7" />
                      </svg>
                      <strong>Chamomile</strong>
                      <small>ORGANIC · 150 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Flower Seeds</p>
                    <h3>Golden Chamomile Seeds</h3>
                    <div class="product-price"><span>$3.25</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Golden Chamomile Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="flowers"
                data-quality="heirloom beginner"
                data-price="3.50"
                data-rank="16"
                data-newest="28"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Balcony mix</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Royal Petunia Mix Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-petunia"
                      role="img"
                      aria-label="Petunia mix seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 108V60m0 24c-16-1-24-10-22-21 13 1 19 6 22 15m0 6c16-1 24-10 22-21-13 1-19 6-22 15" />
                        <path class="petals" d="M60 24c-14 0-24 9-20 25 3 11 14 17 20 17s17-6 20-17c4-16-6-25-20-25Z" />
                        <circle class="flower-center" cx="60" cy="44" r="6" />
                      </svg>
                      <strong>Royal Petunia</strong>
                      <small>HEIRLOOM · 100 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Flower Seeds</p>
                    <h3>Royal Petunia Mix Seeds</h3>
                    <div class="product-price"><span>$3.50</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Royal Petunia Mix Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="vegetables"
                data-quality="organic beginner"
                data-price="3.25"
                data-rank="17"
                data-newest="29"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Crisp &amp; sweet</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Sweet Bell Pepper Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-pepper"
                      role="img"
                      aria-label="Bell pepper seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 38c-3-10 0-16 4-20m-4 20c-14 0-25 10-25 28 0 20 12 36 25 38 13-2 25-18 25-38 0-18-11-28-25-28Z" />
                        <path class="fruit" d="M48 42c-7 8-9 22-5 36 3 10 9 16 17 18 8-2 14-8 17-18 4-14 2-28-5-36-8-2-16-2-24 0Z" />
                        <path class="leaf-detail" d="M60 40v55" />
                      </svg>
                      <strong>Bell Pepper</strong>
                      <small>ORGANIC · 40 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Vegetable Seeds</p>
                    <h3>Sweet Bell Pepper Seeds</h3>
                    <div class="product-price"><span>$3.25</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Sweet Bell Pepper Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="vegetables"
                data-quality="organic beginner"
                data-price="2.95"
                data-rank="18"
                data-newest="30"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">High yield</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Crisp Garden Cucumber Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-cucumber"
                      role="img"
                      aria-label="Cucumber seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 32c-3-8-1-14 3-18m-3 18c-12 0-20 14-16 38 4 24 16 36 26 36 10 0 22-12 26-36 4-24-4-38-16-38" />
                        <path class="fruit" d="M48 44c-3 12-1 28 3 40 4 11 11 16 19 16 8 0 15-5 19-16 4-12 6-28 3-40-7-4-15-6-22-6s-15 2-22 6Z" />
                        <path class="seed-dots" d="m55 58 1 1m10 0 1 1m-5 12 1 1m-5 12 1 1m10 0 1 1" />
                      </svg>
                      <strong>Crisp Cucumber</strong>
                      <small>HEIRLOOM · 35 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Vegetable Seeds</p>
                    <h3>Crisp Garden Cucumber Seeds</h3>
                    <div class="product-price"><span>$2.95</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Crisp Garden Cucumber Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="vegetables"
                data-quality="heirloom"
                data-price="3.50"
                data-rank="19"
                data-newest="31"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Classic kitchen</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Black Beauty Eggplant Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-eggplant"
                      role="img"
                      aria-label="Eggplant seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 30c-2-8 1-13 4-17m-4 17c-6-4-14-3-18 2 5 5 12 6 18 3m0-5c6-4 14-3 18 2-5 5-12 6-18 3" />
                        <path class="fruit" d="M48 42c-10 12-14 26-10 40 5 16 16 24 28 24 12 0 23-8 28-24 4-14 0-28-10-40-10-5-26-5-36 0Z" />
                        <path class="leaf-detail" d="M46 38c4 8 10 12 14 12s10-4 14-12" />
                      </svg>
                      <strong>Eggplant</strong>
                      <small>HEIRLOOM · 45 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Vegetable Seeds</p>
                    <h3>Black Beauty Eggplant Seeds</h3>
                    <div class="product-price"><span>$3.50</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Black Beauty Eggplant Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="vegetables"
                data-quality="organic beginner"
                data-price="3.00"
                data-rank="20"
                data-newest="32"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Easy harvest</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Tender Baby Zucchini Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-zucchini"
                      role="img"
                      aria-label="Zucchini seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 28c-3-7 0-13 4-16m-4 16c-10 2-18 16-16 42 2 24 10 38 20 40 10-2 18-16 20-40 2-26-6-40-16-42" />
                        <path class="fruit" d="M50 36c-8 10-10 26-7 42 3 14 9 22 17 22 8 0 14-8 17-22 3-16 1-32-7-42-6-3-14-3-20 0Z" />
                        <path class="flower-center" d="M56 102l4 6 4-6-4-2z" />
                      </svg>
                      <strong>Baby Zucchini</strong>
                      <small>ORGANIC · 25 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Vegetable Seeds</p>
                    <h3>Tender Baby Zucchini Seeds</h3>
                    <div class="product-price"><span>$3.00</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Tender Baby Zucchini Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="herbs"
                data-quality="organic heirloom"
                data-price="3.25"
                data-rank="21"
                data-newest="33"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Perennial herb</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Wild Mountain Thyme Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-thyme"
                      role="img"
                      aria-label="Wild thyme zaatar seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 106V32m0 40c-18-1-26-10-24-22 14 1 20 7 24 16m0 8c18-1 26-10 24-22-14 1-20 7-24 16M60 52c-12-1-17-7-15-16 10 1 14 5 15 12m0 4c12-1 17-7 15-16-10 1-14 5-15 12" />
                        <circle class="fruit" cx="42" cy="48" r="4" />
                        <circle class="fruit" cx="78" cy="48" r="4" />
                      </svg>
                      <strong>Wild Za'atar</strong>
                      <small>HEIRLOOM · 200 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Herb Seeds</p>
                    <h3>Wild Mountain Thyme Seeds</h3>
                    <div class="product-price"><span>$3.25</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Wild Mountain Thyme Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="herbs"
                data-quality="heirloom beginner"
                data-price="3.50"
                data-rank="22"
                data-newest="34"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Evergreen herb</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Mediterranean Rosemary Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-rosemary"
                      role="img"
                      aria-label="Rosemary seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 106V30m0 26l-18-10m18 20l-20-8m20 22l-18-6m18-18l18-10m-18 20l20-8m-20 22l18-6" />
                        <circle class="flower-center" cx="42" cy="46" r="3" />
                        <circle class="flower-center" cx="78" cy="46" r="3" />
                      </svg>
                      <strong>Rosemary</strong>
                      <small>HARDY · 60 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Herb Seeds</p>
                    <h3>Mediterranean Rosemary Seeds</h3>
                    <div class="product-price"><span>$3.50</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Mediterranean Rosemary Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="herbs"
                data-quality="organic"
                data-price="2.95"
                data-rank="23"
                data-newest="35"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Aromatic tea</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Mountain Medicinal Sage Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-sage"
                      role="img"
                      aria-label="Sage seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 106V36m0 38c-20 0-28-12-26-26 15 1 23 8 26 20m0 10c20 0 28-12 26-26-15 1-23 8-26 20M60 50c-14-1-19-8-17-18 12 1 16 6 17 14m0 4c14-1 19-8 17-18-12 1-16 6-17 14" />
                        <path class="leaf-detail" d="M46 54c4-3 8-3 12 0m16 0c-4-3-8-3-12 0" />
                      </svg>
                      <strong>Mountain Sage</strong>
                      <small>ORGANIC · 80 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Herb Seeds</p>
                    <h3>Mountain Medicinal Sage Seeds</h3>
                    <div class="product-price"><span>$2.95</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Mountain Medicinal Sage Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="herbs"
                data-quality="organic beginner"
                data-price="2.50"
                data-rank="24"
                data-newest="36"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Daily kitchen</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Italian Flat-Leaf Parsley Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-parsley"
                      role="img"
                      aria-label="Parsley seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 106V40m0 32c-16-1-24-10-21-22 13 1 18 6 21 16m0 6c16-1 24-10 21-22-13 1-18 6-21 16" />
                        <path class="petals" d="M42 44c-4-6-4-12 2-16 6 4 6 10 2 16m36 0c4-6 4-12-2-16-6 4-6 10-2 16M60 36c-4-7-2-14 4-18 6 4 8 11 4 18" />
                      </svg>
                      <strong>Italian Parsley</strong>
                      <small>ORGANIC · 300 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Herb Seeds</p>
                    <h3>Italian Flat-Leaf Parsley Seeds</h3>
                    <div class="product-price"><span>$2.50</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Italian Flat-Leaf Parsley Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="fruits"
                data-quality="organic heirloom"
                data-price="3.95"
                data-rank="25"
                data-newest="37"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Honey sweet</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Sweet Cantaloupe Melon Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-melon"
                      role="img"
                      aria-label="Cantaloupe melon seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <circle class="fruit" cx="60" cy="62" r="28" />
                        <path d="M60 34v56m-20-50c12 12 12 36 0 48m40-48c-12 12-12 36 0 48" />
                        <path class="leaf-detail" d="M60 34c-4-8-1-14 3-18" />
                      </svg>
                      <strong>Cantaloupe</strong>
                      <small>HEIRLOOM · 30 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Fruit Seeds</p>
                    <h3>Sweet Cantaloupe Melon Seeds</h3>
                    <div class="product-price"><span>$3.95</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Sweet Cantaloupe Melon Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="fruits"
                data-quality="heirloom beginner"
                data-price="3.75"
                data-rank="26"
                data-newest="38"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Summer staple</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Crimson Sweet Watermelon Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-watermelon"
                      role="img"
                      aria-label="Watermelon seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path class="fruit" d="M32 46c24 0 56 0 56 0s-6 48-28 48-28-48-28-48Z" />
                        <path d="M30 44c26 0 60 0 60 0s-6 52-30 52-30-52-30-52Z" />
                        <path class="seed-dots" d="m48 56 1 1m22 0 1 1m-16 12 1 1m12 0 1 1m-7 12 1 1" />
                      </svg>
                      <strong>Watermelon</strong>
                      <small>HEIRLOOM · 25 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Fruit Seeds</p>
                    <h3>Crimson Sweet Watermelon Seeds</h3>
                    <div class="product-price"><span>$3.75</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Crimson Sweet Watermelon Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="fruits"
                data-quality="organic heirloom"
                data-price="4.25"
                data-rank="27"
                data-newest="39"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Superfruit</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Golden Cape Gooseberry Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-physalis"
                      role="img"
                      aria-label="Cape gooseberry physalis seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <path d="M60 26c-3-8 1-13 4-16m-4 16c-18 8-26 26-16 46 8 16 26 26 32 28 6-2 24-12 32-28 10-20 2-38-16-46-10-4-22-4-32 0Z" />
                        <circle class="fruit" cx="60" cy="62" r="14" />
                        <path class="leaf-detail" d="M60 42v36m-12-18c6 6 18 6 24 0" />
                      </svg>
                      <strong>Golden Physalis</strong>
                      <small>ORGANIC · 40 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Fruit Seeds</p>
                    <h3>Golden Cape Gooseberry Seeds</h3>
                    <div class="product-price"><span>$4.25</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Golden Cape Gooseberry Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
              <div
                class="col product-column"
                data-category="fruits"
                data-quality="organic"
                data-price="4.75"
                data-rank="28"
                data-newest="40"
              >
                <article class="product-card h-100">
                  <div class="product-image-wrap seed-image-wrap">
                    <span class="product-badge">Exotic climber</span>
                    <button
                      class="wishlist-button"
                      type="button"
                      aria-label="Add Tropical Passion Fruit Seeds to wishlist"
                      aria-pressed="false"
                    >
                      ♡
                    </button>
                    <div
                      class="seed-packet packet-passionfruit"
                      role="img"
                      aria-label="Passion fruit seed packet"
                    >
                      <span class="packet-brand">AGRISMART <b>SEEDS</b></span>
                      <svg viewBox="0 0 120 125" aria-hidden="true">
                        <circle class="fruit" cx="60" cy="64" r="26" />
                        <circle class="flower-center" cx="60" cy="64" r="16" />
                        <path class="seed-dots" d="m55 58 1 1m9 0 1 1m-5 9 1 1m-6 5 1 1m12 0 1 1" />
                        <path d="M60 38c-3-9 0-16 4-20m-4 20c-14-3-22 5-26 14" />
                      </svg>
                      <strong>Passion Fruit</strong>
                      <small>EXOTIC · 20 SEEDS</small>
                    </div>
                  </div>
                  <div class="product-info">
                    <p class="product-category">Fruit Seeds</p>
                    <h3>Tropical Passion Fruit Seeds</h3>
                    <div class="product-price"><span>$4.75</span></div>
                    <button
                      class="btn add-cart-button"
                      type="button"
                      data-product-name="Tropical Passion Fruit Seeds"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              </div>
"@

# Locate insertion point before <div class="empty-state d-none" id="emptyState">
$gridEndMarker = '<div class="empty-state d-none" id="emptyState">'
if ($content.Contains($gridEndMarker)) {
    # Find the closing </div> of #productGrid right before emptyState
    $markerIndex = $content.IndexOf($gridEndMarker)
    $lastDivBeforeMarker = $content.LastIndexOf('</div>', $markerIndex)
    if ($lastDivBeforeMarker -gt 0) {
        $content = $content.Substring(0, $lastDivBeforeMarker) + "`r`n" + $productsHtml + "`r`n              " + $content.Substring($lastDivBeforeMarker)
        Write-Host "Inserted 16 new product cards into productGrid"
    } else {
        Write-Error "Could not find last div before emptyState"
    }
} else {
    Write-Error "Could not find emptyState marker"
}

[System.IO.File]::WriteAllText($path, $content, [System.Text.Encoding]::UTF8)
Write-Host "seeds.html updated successfully!"
