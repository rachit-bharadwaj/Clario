import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EventDataDocument = HydratedDocument<EventData>;

@Schema({ collection: 'event_data', timestamps: true })
export class EventData {
  @Prop({ required: true, index: true })
  runId: string;

  @Prop({ required: true })
  sourceTimestamp: number;

  @Prop()
  normalizedTimestamp?: number;

  @Prop({ required: true, index: true })
  type: string;

  @Prop({ required: true })
  label: string;

  @Prop({ default: 'info' })
  severity: string;

  @Prop()
  sourceReference?: string;

  @Prop({ type: Object })
  payload?: Record<string, unknown>;
}

export const EventDataSchema = SchemaFactory.createForClass(EventData);
EventDataSchema.index({ runId: 1, normalizedTimestamp: 1 });
