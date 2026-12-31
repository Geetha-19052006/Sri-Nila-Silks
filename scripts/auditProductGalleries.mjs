import { existsSync, readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { makeProducts } from '../src/data/products.js';

const publicRoot = resolve('public');
const frameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
const fileFor = (url) => join(publicRoot, url.replace(/^\/+/, '').replace(/[\\/]/g, sep));
const dimensionsFor = (buffer) => {
  if (buffer.length >= 24 && buffer.toString('hex', 0, 4) === '89504e47') {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) { offset += 1; continue; }
    let marker = buffer[offset + 1];
    offset += 2;
    while (marker === 0xff && offset < buffer.length) marker = buffer[offset++];
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 7 >= buffer.length) return null;
    const segmentLength = buffer.readUInt16BE(offset);
    if (frameMarkers.has(marker)) {
      return { height: buffer.readUInt16BE(offset + 3), width: buffer.readUInt16BE(offset + 5) };
    }
    if (segmentLength < 2) return null;
    offset += segmentLength;
  }
  return null;
};
const checkUrls = (urls, productId, variantId, label, issues, sharedUrls) => {
  if (!Array.isArray(urls) || urls.length === 0) {
    issues.push(`${label}: missing image list`);
    return [];
  }
  const seen = new Set();
  const widths = [];
  for (const url of urls) {
    if (typeof url !== 'string' || !url) {
      issues.push(`${label}: invalid image URL`);
      continue;
    }
    if (seen.has(url)) issues.push(`${label}: duplicate URL ${url}`);
    seen.add(url);
    const owners = sharedUrls.get(url) || new Set();
    owners.add(productId);
    sharedUrls.set(url, owners);
    const file = fileFor(url);
    if (!existsSync(file)) {
      issues.push(`${label}: missing file ${url}`);
      continue;
    }
    const dimensions = dimensionsFor(readFileSync(file));
    if (!dimensions) {
      issues.push(`${label}: unreadable image ${url}`);
      continue;
    }
    widths.push(dimensions.width);
  }
  return widths;
};

const products = makeProducts();
const sharedUrls = new Map();
const rows = products.map((product) => {
  const issues = [];
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const widths = checkUrls(product.gallery, product.id, product.variantId, `product ${product.id} gallery`, issues, sharedUrls);
  checkUrls(product.images, product.id, product.variantId, `product ${product.id} images`, issues, sharedUrls);
  if (!variants.length) issues.push('missing variants');
  for (const variant of variants) {
    if (variant.ownerProductId !== product.id || variant.ownerVariantId !== variant.variantId) {
      issues.push(`variant ${variant.variantId || '(missing id)'} ownership mismatch`);
    }
    checkUrls(variant.gallery, product.id, variant.variantId, `variant ${variant.variantId} gallery`, issues, sharedUrls);
    checkUrls(variant.images, product.id, variant.variantId, `variant ${variant.variantId} images`, issues, sharedUrls);
  }
  if (product.galleryOwnerProductId !== product.id || product.galleryOwnerVariantId !== product.variantId) {
    issues.push('product gallery ownership mismatch');
  }
  const lowResolution = widths.length > 0 && Math.min(...widths) < 800;
  return {
    id: product.id,
    variantIds: variants.map((variant) => variant.variantId).join(', '),
    galleryImages: product.gallery?.length || 0,
    minSourceWidth: widths.length ? Math.min(...widths) : '',
    status: issues.length ? `ISSUE: ${issues.join('; ')}` : 'OK',
    lowResolution,
    issues,
  };
});

const sharedProductUrls = [...sharedUrls].filter(([, owners]) => owners.size > 1);
const sharedProductIds = new Set(sharedProductUrls.flatMap(([, owners]) => [...owners]));
for (const row of rows) {
  if (row.issues.length) continue;
  const warnings = [];
  if (sharedProductIds.has(row.id)) warnings.push('SHARED_PRODUCT_SOURCE');
  if (row.lowResolution) warnings.push('SOURCE_BELOW_800PX');
  row.status = warnings.join(' + ') || 'OK';
}
const failures = rows.filter((row) => row.issues.length);
const lowResolution = rows.filter((row) => row.lowResolution).length;
console.table(rows.map(({ issues, lowResolution: _lowResolution, ...row }) => row));
if (sharedProductUrls.length) {
  console.warn(`Shared source URLs across products: ${sharedProductUrls.map(([url, owners]) => `${url} (${owners.size} products)`).join(', ')}`);
}
console.log(`Audited ${products.length} products: ${failures.length} gallery integrity failures, ${lowResolution} sources below 800px, ${sharedProductUrls.length} shared image URLs.`);
if (failures.length) process.exitCode = 1;
