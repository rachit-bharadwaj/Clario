import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PackageManifestDocument = HydratedDocument<PackageManifest>;

@Schema({ collection: 'package_manifests', timestamps: true })
export class PackageManifest {
  @Prop({ required: true, unique: true, index: true })
  importJobId: string;

  @Prop({ required: true })
  packageId: string;

  @Prop({ required: true })
  schemaVersion: string;

  @Prop({ type: Object, required: true })
  rawManifest: Record<string, unknown>;
}

export const PackageManifestSchema =
  SchemaFactory.createForClass(PackageManifest);
