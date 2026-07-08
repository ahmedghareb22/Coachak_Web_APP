import { CreateVisionSessionSchema } from '../../src/vision/schemas/create-vision-session.schema';
import { MAX_TOP_ERRORS } from '../../src/vision/schemas/vision.constants';
import {
  mapVisionSessionView,
  sortVisionTopErrors,
  VisionService,
} from '../../src/vision/vision.service';

describe('CreateVisionSessionSchema', () => {
  it('accepts a valid reps session', () => {
    const parsed = CreateVisionSessionSchema.parse({
      exerciseKey: 'squat',
      trackingMode: 'reps',
      repCount: 20,
      score: 88,
      durationSeconds: 145,
      topErrors: [
        { code: 'knees_inward', severity: 'moderate', occurrences: 4 },
      ],
    });

    expect(parsed.repCount).toBe(20);
    expect(parsed.holdSeconds).toBeUndefined();
  });

  it('accepts a valid hold session', () => {
    const parsed = CreateVisionSessionSchema.parse({
      exerciseKey: 'plank',
      trackingMode: 'hold',
      holdSeconds: 62,
      durationSeconds: 70,
      score: 91,
    });

    expect(parsed.holdSeconds).toBe(62);
    expect(parsed.repCount).toBeUndefined();
  });

  it('rejects unsupported exercise keys', () => {
    expect(() =>
      CreateVisionSessionSchema.parse({
        exerciseKey: 'bench_press',
        trackingMode: 'reps',
        repCount: 10,
        durationSeconds: 60,
      }),
    ).toThrow();
  });

  it('rejects reps mode without repCount', () => {
    expect(() =>
      CreateVisionSessionSchema.parse({
        exerciseKey: 'squat',
        trackingMode: 'reps',
        durationSeconds: 60,
      }),
    ).toThrow(/repCount is required/);
  });

  it('rejects hold mode with repCount', () => {
    expect(() =>
      CreateVisionSessionSchema.parse({
        exerciseKey: 'plank',
        trackingMode: 'hold',
        holdSeconds: 30,
        repCount: 1,
        durationSeconds: 40,
      }),
    ).toThrow(/repCount must be null or omitted/);
  });

  it('rejects score outside 0-100', () => {
    expect(() =>
      CreateVisionSessionSchema.parse({
        exerciseKey: 'squat',
        trackingMode: 'reps',
        repCount: 5,
        score: 101,
        durationSeconds: 30,
      }),
    ).toThrow();
  });

  it('rejects negative durationSeconds', () => {
    expect(() =>
      CreateVisionSessionSchema.parse({
        exerciseKey: 'squat',
        trackingMode: 'reps',
        repCount: 5,
        durationSeconds: -1,
      }),
    ).toThrow();
  });

  it('rejects more than max top errors', () => {
    const topErrors = Array.from({ length: MAX_TOP_ERRORS + 1 }, (_, index) => ({
      code: `error_${index}`,
      severity: 'minor' as const,
      occurrences: 1,
    }));

    expect(() =>
      CreateVisionSessionSchema.parse({
        exerciseKey: 'squat',
        trackingMode: 'reps',
        repCount: 5,
        durationSeconds: 30,
        topErrors,
      }),
    ).toThrow();
  });
});

describe('VisionService mapping', () => {
  const prisma = {
    exercise: {
      findFirst: jest.fn(),
    },
    formAnalysisSession: {
      create: jest.fn(),
      count: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
  };

  const service = new VisionService(prisma as never);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('sorts top errors by occurrences then severity', () => {
    const sorted = sortVisionTopErrors([
      { errorCode: 'shallow_depth', severity: 'minor', occurrences: 2 },
      { errorCode: 'knees_inward', severity: 'moderate', occurrences: 4 },
      { errorCode: 'rounded_back', severity: 'major', occurrences: 4 },
    ]);

    expect(sorted.map((error) => error.errorCode)).toEqual([
      'rounded_back',
      'knees_inward',
      'shallow_depth',
    ]);
  });

  it('maps persisted session without raw media fields', () => {
    const view = mapVisionSessionView({
      id: '00000000-0000-4000-8000-000000000001',
      userId: '00000000-0000-4000-8000-000000000002',
      exerciseType: 'squat',
      exerciseId: '00000000-0000-4000-8000-000000000003',
      trackingMode: 'reps',
      score: 88 as never,
      repCount: 20,
      holdSeconds: null,
      durationSeconds: 145,
      aborted: false,
      lowConfidence: false,
      createdAt: new Date('2026-07-08T00:12:00.000Z'),
      errors: [
        {
          id: '00000000-0000-4000-8000-000000000004',
          sessionId: '00000000-0000-4000-8000-000000000001',
          errorCode: 'knees_inward',
          severity: 'moderate',
          occurrences: 4,
          detectedAt: new Date('2026-07-08T00:12:00.000Z'),
        },
      ],
    });

    expect(view).toEqual({
      id: '00000000-0000-4000-8000-000000000001',
      exerciseKey: 'squat',
      exerciseId: '00000000-0000-4000-8000-000000000003',
      trackingMode: 'reps',
      repCount: 20,
      holdSeconds: null,
      score: 88,
      durationSeconds: 145,
      aborted: false,
      lowConfidence: false,
      createdAt: '2026-07-08T00:12:00.000Z',
      topErrors: [
        { code: 'knees_inward', severity: 'moderate', occurrences: 4 },
      ],
    });
    expect(view).not.toHaveProperty('landmarks');
    expect(view).not.toHaveProperty('video');
  });

  it('resolves nullable exerciseId from catalog name match', async () => {
    prisma.exercise.findFirst.mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000010',
    });
    prisma.formAnalysisSession.create.mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000011',
      userId: 'user-1',
      exerciseType: 'squat',
      exerciseId: '00000000-0000-4000-8000-000000000010',
      trackingMode: 'reps',
      score: 90,
      repCount: 12,
      holdSeconds: null,
      durationSeconds: 90,
      aborted: false,
      lowConfidence: false,
      createdAt: new Date('2026-07-08T00:12:00.000Z'),
      errors: [],
    });

    const result = await service.createSummary('user-1', {
      exerciseKey: 'squat',
      trackingMode: 'reps',
      repCount: 12,
      score: 90,
      durationSeconds: 90,
      aborted: false,
      lowConfidence: false,
      topErrors: [],
    });

    expect(prisma.exercise.findFirst).toHaveBeenCalledWith({
      where: { name: { equals: 'Squat', mode: 'insensitive' } },
      select: { id: true },
    });
    expect(result.session.exerciseId).toBe(
      '00000000-0000-4000-8000-000000000010',
    );
  });

  it('stores null exerciseId when catalog match is missing', async () => {
    prisma.exercise.findFirst.mockResolvedValue(null);
    prisma.formAnalysisSession.create.mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000011',
      userId: 'user-1',
      exerciseType: 'squat',
      exerciseId: null,
      trackingMode: 'reps',
      score: null,
      repCount: 5,
      holdSeconds: null,
      durationSeconds: 30,
      aborted: false,
      lowConfidence: false,
      createdAt: new Date('2026-07-08T00:12:00.000Z'),
      errors: [],
    });

    const result = await service.createSummary('user-1', {
      exerciseKey: 'squat',
      trackingMode: 'reps',
      repCount: 5,
      durationSeconds: 30,
      aborted: false,
      lowConfidence: false,
      topErrors: [],
    });

    expect(result.session.exerciseId).toBeNull();
  });
});
