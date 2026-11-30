import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SignalSegmentDocument = HydratedDocument<SignalSegment>;

@Schema({ collection: 'signal_segments', timestamps: true })
export class SignalSegment {
  @Prop({ required: true, index: true })
  runId: string;

  @Prop({ required: true, index: true })
  measurementId: string;

  @Prop({ required: true, index: true })
  signalKey: string;

  @Prop()
  unit?: string;

  @Prop({ required: true })
  startTime: number;

  @Prop({ required: true })
  endTime: number;

  @Prop({ required: true })
  sampleCount: number;

  @Prop({ type: [{ t: Number, v: Number }], default: [] })
  samples: Array<{ t: number; v: number }>;

  @Prop({ type: [String], default: [] })
  qualityFlags: string[];
}

export const SignalSegmentSchema = SchemaFactory.createForClass(SignalSegment);
SignalSegmentSchema.index({ runId: 1, signalKey: 1, startTime: 1 });
