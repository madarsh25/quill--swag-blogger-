import {
  getAggregatedFeed,
  VALID_CATEGORIES,
  VALID_SOURCES,
} from "../services/aggregator.service.js";

const parsePagination = (query) => {
  const page = query.page !== undefined ? Number(query.page) : 1;
  const rawLimit = query.limit !== undefined ? Number(query.limit) : 12;

  if (!Number.isInteger(page) || page <= 0) {
    return { error: "Invalid page parameter. Must be a positive integer." };
  }
  if (!Number.isInteger(rawLimit) || rawLimit <= 0) {
    return { error: "Invalid limit parameter. Must be a positive integer." };
  }

  return { page, limit: Math.min(rawLimit, 50) };
};

export const getExploreFeed = async (req, res, next) => {
  try {
    const { category, source, sort = "foryou" } = req.query;
    const pagination = parsePagination(req.query);
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }

    if (category && !VALID_CATEGORIES.includes(category.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}`,
      });
    }

    if (source && !VALID_SOURCES.includes(source.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid source. Must be one of: ${VALID_SOURCES.join(", ")}`,
      });
    }

    const allowedSorts = ["foryou", "trending", "latest"];
    const normalizedSort = allowedSorts.includes(sort) ? sort : "foryou";

    const result = await getAggregatedFeed({
      category: category ? category.toLowerCase() : null,
      source: source ? source.toLowerCase() : null,
      sort: normalizedSort,
      page: pagination.page,
      limit: pagination.limit,
    });

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getExploreByCategory = async (req, res, next) => {
  try {
    const category = req.params.category?.toLowerCase();
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}`,
      });
    }

    const pagination = parsePagination(req.query);
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }

    const { source, sort = "foryou" } = req.query;
    if (source && !VALID_SOURCES.includes(source.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid source. Must be one of: ${VALID_SOURCES.join(", ")}`,
      });
    }

    const result = await getAggregatedFeed({
      category,
      source: source ? source.toLowerCase() : null,
      sort,
      page: pagination.page,
      limit: pagination.limit,
    });

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getExploreBySource = async (req, res, next) => {
  try {
    const source = req.params.source?.toLowerCase();
    if (!VALID_SOURCES.includes(source)) {
      return res.status(400).json({
        success: false,
        message: `Invalid source. Must be one of: ${VALID_SOURCES.join(", ")}`,
      });
    }

    const pagination = parsePagination(req.query);
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }

    const { category, sort = "foryou" } = req.query;
    if (category && !VALID_CATEGORIES.includes(category.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}`,
      });
    }

    const result = await getAggregatedFeed({
      category: category ? category.toLowerCase() : null,
      source,
      sort,
      page: pagination.page,
      limit: pagination.limit,
    });

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getExploreTrending = async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }

    const { category, source } = req.query;
    const result = await getAggregatedFeed({
      category: category ? category.toLowerCase() : null,
      source: source ? source.toLowerCase() : null,
      sort: "trending",
      page: pagination.page,
      limit: pagination.limit,
    });

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getExploreLatest = async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }

    const { category, source } = req.query;
    const result = await getAggregatedFeed({
      category: category ? category.toLowerCase() : null,
      source: source ? source.toLowerCase() : null,
      sort: "latest",
      page: pagination.page,
      limit: pagination.limit,
    });

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};
