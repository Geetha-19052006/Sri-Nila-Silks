import {
  COLOR_BUCKET_BY_IMAGE,
  makeProducts,
  PH,
  productImageFor,
} from '../src/data/products.js';

const colorKeywords = [
  'maroon', 'red', 'blue', 'green', 'pink', 'gold', 'ivory',
  'black', 'yellow', 'purple', 'mint', 'olive', 'ice',
];
const allowedKeywords = {
  'Royal Blue': ['blue'],
  'Ice Blue': ['ice', 'blue'],
  'Olive Green': ['olive', 'green'],
};
const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();

const rows = makeProducts().map((product) => {
  const image = productImageFor(product);
  const expectedBucket = COLOR_BUCKET_BY_IMAGE[image];
  const nameWords = normalize(product.name).split(' ');
  const allowed = allowedKeywords[product.colorBucket] || [normalize(product.colorBucket)];
  const hasConflictingColor = colorKeywords.some((keyword) => nameWords.includes(keyword) && !allowed.includes(keyword));
  const detectedStatus = !product.colorBucket || !expectedBucket
    ? 'MISSING_COLOR'
    : product.colorBucket !== expectedBucket || hasConflictingColor
      ? 'CONFLICT'
      : 'OK';

  return {
    id: product.id,
    image,
    currentName: product.name,
    colorBucket: product.colorBucket || '',
    detectedStatus,
  };
});

console.table(rows);
const conflicts = rows.filter((row) => row.detectedStatus === 'CONFLICT').length;
const missingProducts = rows.filter((row) => row.detectedStatus === 'MISSING_COLOR').length;
const catalogImages = [...new Set([...Object.values(PH.cat), ...Object.values(PH.items).flat()])];
const unmappedImages = catalogImages.filter((image) => !COLOR_BUCKET_BY_IMAGE[image]);
const missing = missingProducts + unmappedImages.length;
console.log(`Audited ${rows.length} products: ${conflicts} conflicts, ${missingProducts} missing product colors, ${unmappedImages.length} unmapped image paths.`);
if (unmappedImages.length) console.error(`Unmapped images: ${unmappedImages.join(', ')}`);

if (conflicts || missing) process.exitCode = 1;
