import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ChainStageDocument = HydratedDocument<ChainStage>;

@Schema({ collection: 'chain_stage_results', timestamps: true })
export class ChainStage {
  @Prop({ required: true, index: true })
  runId: string;

  @Prop({ required: true })
  stageKey: string;

  @Prop({
    required: true,
    enum: ['pending', 'running', 'completed', 'warning', 'failed', 'unknown'],
  })
  status: string;

  @Prop()
  sourceSystem?: string;

  @Prop()
  startedAt?: Date;

  @Prop()
  endedAt?: Date;

  @Prop()
  durationMs?: number;

  @Prop({ type: [String], default: [] })
  warnings: string[];

  @Prop({ type: [String], default: [] })
  errors: string[];
}

export const ChainStageSchema = SchemaFactory.createForClass(ChainStage);
