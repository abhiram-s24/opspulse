const { z } = require('zod');

const updateIncidentSchema = z.object({
  severity: z.enum(['low', 'medium', 'high']),
});

const noteSchema = z.object({
  text: z.string().trim().min(1, 'Note text is required').max(500),
});

module.exports = { updateIncidentSchema, noteSchema };