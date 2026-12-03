import { z } from 'zod';

export const CATEGORY_VALUES = [
  'ROADS',
  'WASTE',
  'WATER',
  'LIGHTING',
  'FOOTPATH',
  'PUBLIC_SPACE',
  'OTHER',
];

export const SEVERITY_VALUES = ['LOW', 'MEDIUM', 'HIGH'];
export const STATUS_VALUES = ['NEW', 'IN_REVIEW', 'ASSIGNED', 'VERIFIED', 'RESOLVED'];
export const LANGUAGE_VALUES = ['en', 'mr', 'hi'];

export const GeminiAnalysisSchema = z.object({
  is_civic_issue: z.boolean(),
  category: z.enum(CATEGORY_VALUES),
  severity: z.enum(SEVERITY_VALUES),
  description: z.string().min(5).max(1200),
  confidence: z.number().min(0).max(1),
  safety_observations: z.array(z.string()).default([]),
  reason: z.string().min(3).max(800),
});

export const ComplaintRequestSchema = z.object({
  category: z.enum(CATEGORY_VALUES),
  severity: z.enum(SEVERITY_VALUES),
  city: z.string().trim().min(2).max(80).default('Pune'),
  locality: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(2000),
  safetyObservations: z.array(z.string()).max(10).optional().default([]),
  language: z.enum(LANGUAGE_VALUES).default('en'),
});

export const GeminiComplaintResponseSchema = z.object({
  subject: z.string().min(3).max(200),
  complaintText: z.string().min(20).max(4000),
  language: z.enum(LANGUAGE_VALUES),
});

export const CreateReportSchema = z.object({
  title: z.string().trim().min(3).max(160),
  city: z.string().trim().min(2).max(80).default('Pune'),
  ward: z.string().trim().max(60).optional().default('Ward 12'),
  locality: z.string().trim().min(2).max(160),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional()
    .nullable(),
  category: z.enum(CATEGORY_VALUES),
  severity: z.enum(SEVERITY_VALUES),
  aiDescription: z.string().trim().max(1500).optional().default(''),
  citizenDescription: z.string().trim().min(5).max(2000),
  complaintText: z.string().trim().min(10).max(4000),
  language: z.enum(LANGUAGE_VALUES).default('en'),
  aiConfidence: z.number().min(0).max(1).optional().nullable(),
  safetyObservations: z.array(z.string()).max(10).optional().default([]),
  isDemo: z.boolean().optional().default(false),
});

export const AdminUpdateReportSchema = z
  .object({
    status: z.enum(STATUS_VALUES).optional(),
    assignedTeam: z.string().trim().min(2).max(100).optional(),
    note: z.string().trim().min(2).max(1000).optional(),
  })
  .refine((data) => data.status || data.assignedTeam || data.note, {
    message: 'Provide at least one field to update (status, assignedTeam, or note).',
  });
