const test = require('node:test');
const assert = require('node:assert');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

test('User and Crop Core Logic Suite', async (t) => {

  await t.test('Bcrypt hashes and verifies user passwords securely', async () => {
    const rawPassword = 'AgriLinkSecurePassword2026';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(rawPassword, salt);

    assert.notStrictEqual(hash, rawPassword, 'Hashed password must not match plaintext');
    const isMatch = await bcrypt.compare(rawPassword, hash);
    assert.strictEqual(isMatch, true, 'Bcrypt compare must succeed for valid password');

    const wrongMatch = await bcrypt.compare('WrongPassword', hash);
    assert.strictEqual(wrongMatch, false, 'Bcrypt compare must reject invalid password');
  });

  await t.test('JWT creates and verifies signed tokens with user role and id', () => {
    const secret = 'supersecret_agrilink_key';
    const payload = { id: 'user_123', role: 'farmer' };

    const token = jwt.sign(payload, secret, { expiresIn: '1d' });
    assert.ok(typeof token === 'string' && token.length > 20, 'JWT token must be a signed string');

    const decoded = jwt.verify(token, secret);
    assert.strictEqual(decoded.id, 'user_123');
    assert.strictEqual(decoded.role, 'farmer');
  });

  await t.test('Crop search and category filtering logic', () => {
    const sampleCrops = [
      { name: 'Red Rice', category: 'Grains', pricePerUnit: 120, status: 'available' },
      { name: 'Organic Carrots', category: 'Vegetables', pricePerUnit: 250, status: 'available' },
      { name: 'Green Chillies', category: 'Spices', pricePerUnit: 400, status: 'available' },
      { name: 'Tomatoes', category: 'Vegetables', pricePerUnit: 180, status: 'hidden' },
      { name: 'Sweet Potatoes', category: 'Tubers', pricePerUnit: 150, status: 'sold' }
    ];

    // Filter available only
    const available = sampleCrops.filter(c => c.status === 'available');
    assert.strictEqual(available.length, 3, 'Only 3 crops should be available');

    // Category filter: Vegetables
    const vegetables = available.filter(c => c.category === 'Vegetables');
    assert.strictEqual(vegetables.length, 1);
    assert.strictEqual(vegetables[0].name, 'Organic Carrots');

    // Search query 'rice'
    const searchQuery = 'rice'.toLowerCase();
    const searchResults = available.filter(c =>
      c.name.toLowerCase().includes(searchQuery) || c.category.toLowerCase().includes(searchQuery)
    );
    assert.strictEqual(searchResults.length, 1);
    assert.strictEqual(searchResults[0].name, 'Red Rice');

    // Price range filter: 100 to 200
    const priceFiltered = available.filter(c => c.pricePerUnit >= 100 && c.pricePerUnit <= 200);
    assert.strictEqual(priceFiltered.length, 1);
    assert.strictEqual(priceFiltered[0].name, 'Red Rice');
  });

  await t.test('Crop visibility toggle logic operates cleanly', () => {
    let crop = { status: 'available', quantity: 50 };

    // Farmer hides listing
    if (crop.status === 'available') {
      crop.status = 'hidden';
    }
    assert.strictEqual(crop.status, 'hidden', 'Crop should be hidden');

    // Farmer unhides listing
    if (crop.status === 'hidden') {
      crop.status = crop.quantity > 0 ? 'available' : 'sold';
    }
    assert.strictEqual(crop.status, 'available', 'Crop should be available again');
  });

});
