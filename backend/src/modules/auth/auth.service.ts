import { Inject, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { DRIZZLE_DB } from '../../database/postgres/drizzle.module.js';
import * as schema from '../../database/postgres/schema/index.js';

export interface OAuthProfile {
  provider: 'google' | 'github';
  providerId: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @Inject(DRIZZLE_DB) private readonly db: PostgresJsDatabase<typeof schema>,
    private readonly jwtService: JwtService,
  ) {}

  async handleOAuthLogin(profile: OAuthProfile) {
    const [existing] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, profile.email))
      .limit(1);

    let user = existing;

    if (!user) {
      const [created] = await this.db
        .insert(schema.users)
        .values({
          email: profile.email,
          name: profile.name,
          avatarUrl: profile.avatarUrl,
          provider: profile.provider,
          providerId: profile.providerId,
          role: 'ENGINEER',
          lastLoginAt: new Date(),
        })
        .returning();
      user = created;
      this.logger.log(`Created new user via ${profile.provider}: ${user.email}`);
    } else {
      const [updated] = await this.db
        .update(schema.users)
        .set({
          name: profile.name,
          avatarUrl: profile.avatarUrl,
          lastLoginAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(schema.users.id, user.id))
        .returning();
      user = updated;
    }

    await this.db.insert(schema.auditLogs).values({
      userId: user.id,
      action: 'user.login',
      resourceType: 'user',
      resourceId: user.id,
      details: { provider: profile.provider },
    });

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return { user, token };
  }
}
