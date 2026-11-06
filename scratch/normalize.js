const fs = require('fs');

const files = [
  'css/admin-inventory.css',
  'js/admin-inventory.js',
  'js/shop.js',
  'js/script.js',
  'js/product.js',
  'js/cart-page.js',
  'js/cart.js',
  'admin/inventory.html'
];

for (const f of files) {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    content = content.replace(/\r\n/g, '\n');
    fs.writeFileSync(f, content, 'utf8');
    console.log('Normalized:', f);
  }
}
