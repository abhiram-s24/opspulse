const { z } = require('zod');
const { isSafeUrl } = require('../utils/urlGuard');

const base = {
  name: z.string().trim().min(1, 'Name is required').max(80),
  url: z
    .string()
    .trim()
    .refine(isSafeUrl, 'URL must be a public http(s) address'),
  intervalMin: z.coerce.number().int().min(1).max(60).default(5),
  expectedStatus: z.coerce.number().int().min(100).max(599).default(200),
  isActive: z.boolean().default(true),
};

const createServiceSchema = z.object(base);
const updateServiceSchema = z.object(base).partial();

module.exports = { createServiceSchema, updateServiceSchema };