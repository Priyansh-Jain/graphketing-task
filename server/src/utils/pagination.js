/**
 * Runs a paginated query and returns the page of documents together with
 * the pagination metadata the API sends back to the client.
 *
 * @param {import('mongoose').Model} Model
 * @param {object} options
 * @param {object} [options.filter] Mongo filter
 * @param {object} [options.sort] Mongo sort
 * @param {number} options.page 1-based page number
 * @param {number} options.limit Page size
 * @param {string|object|Array} [options.populate] Passed to `.populate()`
 */
export async function paginate(
  Model,
  { filter = {}, sort = { createdAt: -1 }, page, limit, populate },
) {
  const query = Model.find(filter)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  if (populate) query.populate(populate);

  const [items, total] = await Promise.all([query, Model.countDocuments(filter)]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
