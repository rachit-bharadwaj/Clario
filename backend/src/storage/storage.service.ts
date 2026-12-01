import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { existsSync } from 'fs';
import { mkdir, readFile, writeFile } from 'fs/promises';
import { dirname, join } from 'path';
import type { Readable } from 'stream';

@Injectable()
export class StorageService {
  private readonly s3: S3Client | null = null;
  private readonly useLocal: boolean;
  private readonly localRoot: string;
  private readonly logger = new Logger(StorageService.name);

  constructor(private readonly configService: ConfigService) {
    const endpoint = this.configService.get<string>('storage.endpoint', '');
    const driver = process.env.STORAGE_DRIVER;
    this.useLocal =
      driver === 'local' ||
      (!driver && (!endpoint || endpoint.includes('localhost:9000')));
    this.localRoot = join(process.cwd(), '.local-storage');

    if (this.useLocal) {
      this.logger.log(`Using local filesystem storage at ${this.localRoot}`);
    } else {
      this.s3 = new S3Client({
        endpoint,
        region: this.configService.get<string>('storage.region', 'us-east-1'),
        credentials: {
          accessKeyId: this.configService.get<string>('storage.accessKey', ''),
          secretAccessKey: this.configService.get<string>(
            'storage.secretKey',
            '',
          ),
        },
        forcePathStyle: this.configService.get<boolean>(
          'storage.forcePathStyle',
          true,
        ),
      });
    }
  }

  async uploadObject(
    bucket: string,
    key: string,
    body: Buffer | Readable | string,
    contentType?: string,
  ): Promise<void> {
    if (this.useLocal) {
      const target = join(this.localRoot, bucket, key);
      await mkdir(dirname(target), { recursive: true });
      const data = typeof body === 'string' || Buffer.isBuffer(body)
        ? body
        : await this.streamToBuffer(body);
      await writeFile(target, data);
      this.logger.debug(`Saved local object ${bucket}/${key}`);
      return;
    }

    await this.s3!.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
    this.logger.debug(`Uploaded object ${bucket}/${key}`);
  }

  async getSignedDownloadUrl(
    bucket: string,
    key: string,
    expiresInSeconds = 3600,
  ): Promise<string> {
    if (this.useLocal) {
      return `file://${join(this.localRoot, bucket, key)}`;
    }
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });
    return getSignedUrl(this.s3!, command, { expiresIn: expiresInSeconds });
  }

  async getObjectBuffer(bucket: string, key: string): Promise<Buffer> {
    if (this.useLocal) {
      return readFile(join(this.localRoot, bucket, key));
    }
    const response = await this.s3!.send(
      new GetObjectCommand({ Bucket: bucket, Key: key }),
    );
    return this.streamToBuffer(response.Body as Readable);
  }

  async objectExists(bucket: string, key: string): Promise<boolean> {
    if (this.useLocal) {
      return existsSync(join(this.localRoot, bucket, key));
    }
    try {
      await this.s3!.send(
        new HeadObjectCommand({ Bucket: bucket, Key: key }),
      );
      return true;
    } catch {
      return false;
    }
  }

  private async streamToBuffer(stream: Readable): Promise<Buffer> {
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }
}
