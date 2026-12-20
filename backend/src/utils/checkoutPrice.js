const { resolveCartLinePrice } = require('./variantHelpers');

function toCents(value) {
	if (value == null || value === '') return null;
	const n = parseFloat(value);
	if (!Number.isFinite(n) || n < 0) return null;
	return Math.round(n * 100);
}

function parseCheckoutQuantity(raw) {
	const n = typeof raw === 'number' ? raw : Number(raw);
	if (!Number.isInteger(n) || n < 1) return null;
	return n;
}

/** Catalog selling price in cents. Client-supplied amounts are ignored. */
function catalogUnitPriceCents(product, variants, item) {
	const unitPrice = resolveCartLinePrice(
		{
			price: product?.price,
			variants: Array.isArray(variants) ? variants : [],
		},
		item || {}
	);
	return toCents(unitPrice);
}

function clampShippingCostCents(raw) {
	const n = Number(raw);
	if (!Number.isFinite(n) || n < 0) return 0;
	return Math.round(n);
}

async function priceCheckoutItem(product, item, transaction) {
	const { getProductVariants } = require('./stockHelpers');
	const quantity = parseCheckoutQuantity(item?.quantity);
	if (!item?.productId || quantity == null) {
		return {
			ok: false,
			message: 'Each item requires a product and a quantity of at least 1',
		};
	}

	const variants = await getProductVariants(product.id, transaction);
	const unitPriceCents = catalogUnitPriceCents(product, variants, item);
	if (unitPriceCents == null) {
		return {
			ok: false,
			message: `Product ${product.id} does not have a valid price`,
		};
	}

	return {
		ok: true,
		item: {
			...item,
			quantity,
			unitPriceCents,
		},
	};
}

module.exports = {
	toCents,
	parseCheckoutQuantity,
	catalogUnitPriceCents,
	clampShippingCostCents,
	priceCheckoutItem,
};
