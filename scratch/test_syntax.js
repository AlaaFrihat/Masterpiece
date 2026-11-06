const path = require('path');
const fs = require('fs');

console.log("Checking syntax of modified files...");
try {
  const adminNurseriesJs = fs.readFileSync(path.join(__dirname, '../js/admin-nurseries.js'), 'utf8');
  new Function(adminNurseriesJs);
  console.log("js/admin-nurseries.js syntax is valid.");
} catch (e) {
  console.error("Syntax error in js/admin-nurseries.js:", e.message);
}

try {
  const adminCustomersJs = fs.readFileSync(path.join(__dirname, '../js/admin-customers.js'), 'utf8');
  new Function(adminCustomersJs);
  console.log("js/admin-customers.js syntax is valid.");
} catch (e) {
  console.error("Syntax error in js/admin-customers.js:", e.message);
}

try {
  const merchantContactJs = fs.readFileSync(path.join(__dirname, '../js/merchant-contact.js'), 'utf8');
  new Function(merchantContactJs);
  console.log("js/merchant-contact.js syntax is valid.");
} catch (e) {
  console.error("Syntax error in js/merchant-contact.js:", e.message);
}
