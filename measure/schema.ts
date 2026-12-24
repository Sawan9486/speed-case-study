import { z } from 'zod';

/** One measured value over all runs. `runs` keeps the order they were made in. */
export const metricSchema = z
  .object({
    median: z.number(),
    min: z.number(),
    max: z.number(),
    runs: z.array(z.number()).min(1),
  })
  .refine((m) => m.min <= m.median && m.median <= m.max, 'median must lie between min and max');

export const urlMetricNames = ['score', 'fcpMs', 'lcpMs', 'cls', 'tbtMs', 'siMs'] as const;
export const byteNames = ['total', 'js', 'css', 'img', 'font', 'doc', 'thirdParty'] as const;
export const interactions = ['basket-open', 'filter-change', 'gallery-thumb'] as const;

const frame = z.object({ timingMs: z.number(), file: z.string() });

export const urlResultSchema = z.object({
  url: z.string().startsWith('/'),
  score: metricSchema,
  fcpMs: metricSchema,
  lcpMs: metricSchema,
  cls: metricSchema,
  tbtMs: metricSchema,
  siMs: metricSchema,
  bytes: z.object(
    Object.fromEntries(byteNames.map((n) => [n, metricSchema])) as Record<
      (typeof byteNames)[number],
      typeof metricSchema
    >,
  ),
  requests: metricSchema,
  /** CSS selector of the largest element, from the median run. */
  lcpElement: z.string(),
  medianRunReport: z.string(),
});

/**
 * official: a quiet machine, before and after in one sitting. rough: proves the tools work, never
 * published. fixture: made-up numbers for building the site.
 */
export const statusSchema = z.enum(['official', 'rough', 'fixture']);

export const machineSchema = z.object({
  name: z.string(),
  os: z.string(),
  cpu: z.string(),
  /** Lighthouse's own speed test of the machine, over all its runs. */
  benchmarkIndex: metricSchema,
});

export const commitResultSchema = z.object({
  sha: z.string().regex(/^[0-9a-f]{40}$/),
  ref: z.string().min(1),
  fixId: z.string().regex(/^(S0|C([1-9]|1[01]))$/),
  status: statusSchema,
  measuredAt: z.iso.datetime(),
  environment: z.enum(['local', 'live']),
  machine: machineSchema,
  tools: z.object({
    lighthouse: z.string(),
    chrome: z.string(),
    node: z.string(),
    lhci: z.string(),
  }),
  settings: z.object({
    formFactor: z.literal('mobile'),
    throttling: z.literal('simulate'),
    rttMs: z.literal(150),
    throughputKbps: z.literal(1638.4),
    cpuSlowdown: z.literal(4),
    runs: z.int().positive(),
  }),
  urls: z.array(urlResultSchema).min(1),
  inp: z.array(
    z.object({
      interaction: z.enum(interactions),
      median: z.number(),
      min: z.number(),
      max: z.number(),
      runs: z.array(z.number()).min(1),
    }),
  ),
  repeatViewBytes: metricSchema.optional(),
  /** Home page, recorded once with real throttling. Not the same load as the metrics. */
  filmstrip: z
    .object({ lcpMs: z.number(), stoppedAtMs: z.number(), frames: z.array(frame).min(1) })
    .optional(),
});

/** Change on the home page from the commit before. */
export const deltaSchema = z.object({
  before: z.number(),
  after: z.number(),
  delta: z.number(),
  /** The change is smaller than the larger spread of the two sets of runs. */
  withinNoise: z.boolean(),
});

export const summaryMetricNames = [
  ...urlMetricNames,
  'totalBytes',
  'jsBytes',
  'cssBytes',
  'imgBytes',
  'fontBytes',
  'requests',
  'inpMs',
  'repeatViewBytes',
] as const;

const deltas = z.partialRecord(z.enum(summaryMetricNames), deltaSchema);

export const summarySchema = z.object({
  status: statusSchema,
  generatedAt: z.iso.datetime(),
  before: commitResultSchema,
  after: commitResultSchema,
  /** The home page, before against after. */
  overall: deltas,
  steps: z.array(z.object({ fixId: z.string(), sha: z.string(), changes: deltas })),
});

export type Metric = z.infer<typeof metricSchema>;
export type UrlResult = z.infer<typeof urlResultSchema>;
export type CommitResult = z.infer<typeof commitResultSchema>;
export type Delta = z.infer<typeof deltaSchema>;
export type SummaryMetric = (typeof summaryMetricNames)[number];
export type Summary = z.infer<typeof summarySchema>;
