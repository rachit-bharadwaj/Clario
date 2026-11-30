import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import type { Model } from 'mongoose';
import {
  SignalSegment,
  type SignalSegmentDocument,
} from '../../database/mongo/schemas/signal-segment.schema.js';

@Injectable()
export class SignalsService {
  constructor(
    @InjectModel(SignalSegment.name)
    private readonly signalModel: Model<SignalSegmentDocument>,
  ) {}

  async listSignalsForRun(runId: string) {
    const segments = await this.signalModel
      .find({ runId })
      .select('signalKey unit startTime endTime sampleCount qualityFlags')
      .lean();

    const byKey = new Map<
      string,
      {
        signalKey: string;
        unit?: string;
        startTime: number;
        endTime: number;
        sampleCount: number;
        qualityFlags: string[];
      }
    >();

    for (const seg of segments) {
      const existing = byKey.get(seg.signalKey);
      if (!existing) {
        byKey.set(seg.signalKey, {
          signalKey: seg.signalKey,
          unit: seg.unit,
          startTime: seg.startTime,
          endTime: seg.endTime,
          sampleCount: seg.sampleCount,
          qualityFlags: [...(seg.qualityFlags ?? [])],
        });
      } else {
        existing.startTime = Math.min(existing.startTime, seg.startTime);
        existing.endTime = Math.max(existing.endTime, seg.endTime);
        existing.sampleCount += seg.sampleCount;
      }
    }

    return Array.from(byKey.values());
  }

  async getSignalWindow(
    runId: string,
    signalKey: string,
    start: number,
    end: number,
    maxPoints = 500,
  ) {
    const segments = await this.signalModel
      .find({
        runId,
        signalKey,
        endTime: { $gte: start },
        startTime: { $lte: end },
      })
      .sort({ startTime: 1 })
      .lean();

    const rawPoints = segments
      .flatMap((s) => s.samples)
      .filter((p) => p.t >= start && p.t <= end);

    const step = Math.max(1, Math.ceil(rawPoints.length / maxPoints));
    const downsampled =
      step === 1 ? rawPoints : rawPoints.filter((_, idx) => idx % step === 0);

    return {
      runId,
      signalKey,
      unit: segments[0]?.unit ?? null,
      window: { start, end },
      rawSampleCount: rawPoints.length,
      returnedCount: downsampled.length,
      downsamplingMethod: step === 1 ? 'none' : `nth-point(step=${step})`,
      points: downsampled,
    };
  }
}
