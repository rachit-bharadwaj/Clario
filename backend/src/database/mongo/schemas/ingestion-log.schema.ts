import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type IngestionLogDocument = HydratedDocument<IngestionLog>;

@Schema({ collection: 'ingestion_logs', timestamps: true })
export class IngestionLog {
  @Prop({ required: true, index: true })
  importJobId: string;

  @Prop({ required: true, enum: ['info', 'warning', 'error'] })
  level: string;

  @Prop()
  filePath?: string;

  @Prop()
  code?: string;

  @Prop({ required: true })
  message: string;

  @Prop({ type: Object })
  details?: Record<string, unknown>;
}

export const IngestionLogSchema = SchemaFactory.createForClass(IngestionLog);
