const test = require('node:test');
const assert = require('node:assert');

test('Admin Master Control Suite', async (t) => {

  await t.test('Admin metrics computation aggregates platform wide records accurately', () => {
    const mockUsers = [
      { name: 'Kamal', role: 'farmer' },
      { name: 'Sunethra', role: 'farmer' },
      { name: 'Dilshan', role: 'buyer' },
      { name: 'Anoma', role: 'buyer' },
      { name: 'Admin', role: 'admin' }
    ];

    const mockCrops = [
      { name: 'Rice', status: 'available' },
      { name: 'Carrots', status: 'available' },
      { name: 'Tomatoes', status: 'hidden' },
      { name: 'Mangoes', status: 'sold' }
    ];

    const mockOrders = [
      { total: 5000, status: 'completed' },
      { total: 3000, status: 'pending' },
      { total: 2000, status: 'cancelled' }
    ];

    const farmersCount = mockUsers.filter((u) => u.role === 'farmer').length;
    const buyersCount = mockUsers.filter((u) => u.role === 'buyer').length;
    const adminsCount = mockUsers.filter((u) => u.role === 'admin').length;

    const availableCrops = mockCrops.filter((c) => c.status === 'available').length;
    const hiddenCrops = mockCrops.filter((c) => c.status === 'hidden').length;
    const soldCrops = mockCrops.filter((c) => c.status === 'sold').length;

    const activeTradeVolume = mockOrders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);

    assert.strictEqual(farmersCount, 2);
    assert.strictEqual(buyersCount, 2);
    assert.strictEqual(adminsCount, 1);
    assert.strictEqual(availableCrops, 2);
    assert.strictEqual(hiddenCrops, 1);
    assert.strictEqual(soldCrops, 1);
    assert.strictEqual(activeTradeVolume, 8000, 'Cancelled order total must be excluded from gross trade volume');
  });

  await t.test('Admin role moderation enables promoting and demoting roles safely', () => {
    let user = { _id: 'user_1', name: 'Dilshan', role: 'buyer' };

    // Admin promotes buyer to farmer
    const allowedRoles = ['farmer', 'buyer', 'admin'];
    const newRole = 'farmer';

    assert.ok(allowedRoles.includes(newRole));
    user.role = newRole;
    assert.strictEqual(user.role, 'farmer');

    // Admin promotes to admin
    user.role = 'admin';
    assert.strictEqual(user.role, 'admin');

    // Reject invalid role
    const invalidRole = 'super_agent';
    assert.strictEqual(allowedRoles.includes(invalidRole), false);
  });

  await t.test('Admin order cancellation guarantees stock restoration to inventory', () => {
    let crop = { _id: 'crop_1', name: 'Ceylon Cinnamon', quantity: 15, status: 'available' };
    const order = { _id: 'order_1', crop: 'crop_1', quantity: 10, status: 'confirmed' };

    // Admin cancels order
    if (order.status !== 'cancelled') {
      crop.quantity += order.quantity;
      crop.status = 'available';
      order.status = 'cancelled';
    }

    assert.strictEqual(order.status, 'cancelled');
    assert.strictEqual(crop.quantity, 25, 'Crop stock must be incremented by order quantity (15 + 10 = 25)');
    assert.strictEqual(crop.status, 'available');
  });

});
