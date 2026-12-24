const { unwrapQueryResult } = require('../../repositories/queryResult');

const productSelection = `
  id, category_id, name, slug, description, short_description, brand, status,
  is_featured, specifications, attributes, seo_title, seo_description, seo_metadata,
  sku, price, compare_at_price, created_at,
  categories!inner(id, name, slug),
  product_variants(id, name, sku, attributes, price, compare_at_price, status),
  product_images(id, variant_id, bucket_id, storage_path, alt_text, sort_order, is_primary, is_active)
`;

function publicProduct(product) {
  const activeVariants = (product.product_variants || [])
    .filter(variant => variant.status === 'active');
  const activeVariantIds = new Set(activeVariants.map(variant => variant.id));
  const images = (product.product_images || [])
    .filter(image => image.is_active && (!image.variant_id || activeVariantIds.has(image.variant_id)))
    .sort((left, right) => left.sort_order - right.sort_order);

  return {
    ...product,
    product_variants: activeVariants,
    product_images: images
  };
}

async function listCategories(client) {
  const result = await client
    .from('categories')
    .select('id, parent_id, name, slug, description, sort_order, seo_title, seo_description, seo_metadata')
    .eq('status', 'active')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  return unwrapQueryResult(result, 'Failed to retrieve product categories.');
}

async function listProducts(client, options) {
  let query = client
    .from('products')
    .select(productSelection, { count: 'exact' })
    .eq('status', 'active')
    .eq('categories.status', 'active')
    .range(options.offset, options.offset + options.limit - 1);

  if (options.category) {
    query = query.eq('categories.slug', options.category);
  }
  if (options.featured) {
    query = query.eq('is_featured', true);
  }

  query = options.sort === 'name'
    ? query.order('name', { ascending: true })
    : query.order('created_at', { ascending: false });

  const result = await query;
  const products = unwrapQueryResult(result, 'Failed to retrieve products.');
  return { products: products.map(publicProduct), total: result.count };
}

async function findProductBySlug(client, slug) {
  const result = await client
    .from('products')
    .select(productSelection)
    .eq('slug', slug)
    .eq('status', 'active')
    .eq('categories.status', 'active')
    .maybeSingle();

  const product = unwrapQueryResult(result, 'Failed to retrieve the product.');
  return product ? publicProduct(product) : null;
}

module.exports = { publicProduct, listCategories, listProducts, findProductBySlug };
