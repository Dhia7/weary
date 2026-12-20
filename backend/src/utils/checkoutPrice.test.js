const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
	catalogUnitPriceCents,
	parseCheckoutQuantity,
	clampShippingCostCents,
} = require('./checkoutPrice');

describe('catalogUnitPriceCents', () => {
	it('uses the product sale price and ignores a client amount', () => {
		const cents = catalogUnitPriceCents(
			{ price: '1499.00' },
			[],
			{ unitPriceCents: 1, quantity: 1 }
		);
		assert.equal(cents, 149900);
	});

	it('uses the matching variant price when the color has its own amount', () => {
		const cents = catalogUnitPriceCents(
			{ price: 370 },
			[
				{ id: 19, color: 'Gray', size: null, price: 390, isActive: true },
				{ id: 20, color: 'Pink', size: null, price: 370, isActive: true },
			],
			{ variantId: 19, color: 'Gray', unitPriceCents: 1 }
		);
		assert.equal(cents, 39000);
	});

	it('falls back to the product price when the variant price is blank', () => {
		const cents = catalogUnitPriceCents(
			{ price: 560 },
			[{ id: 12, color: 'White', size: null, price: null, isActive: true }],
			{ color: 'White' }
		);
		assert.equal(cents, 56000);
	});
});

describe('parseCheckoutQuantity', () => {
	it('accepts whole quantities of at least 1', () => {
		assert.equal(parseCheckoutQuantity(2), 2);
		assert.equal(parseCheckoutQuantity('3'), 3);
	});

	it('rejects zero, negatives, and fractions', () => {
		assert.equal(parseCheckoutQuantity(0), null);
		assert.equal(parseCheckoutQuantity(-1), null);
		assert.equal(parseCheckoutQuantity(1.5), null);
	});
});

describe('clampShippingCostCents', () => {
	it('drops negative shipping so it cannot reduce the order total', () => {
		assert.equal(clampShippingCostCents(-500), 0);
		assert.equal(clampShippingCostCents(0), 0);
		assert.equal(clampShippingCostCents(250), 250);
	});
});
