import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(configService: ConfigService) {
    super({
      clientID:
        configService.get<string>('auth.github.clientId') || 'not-configured',
      clientSecret:
        configService.get<string>('auth.github.clientSecret') ||
        'not-configured',
      callbackURL: configService.get<string>('auth.github.callbackUrl')!,
      scope: ['user:email'],
    });
  }

  validate(
    _accessToken: string,
    _refreshToken: string,
    profile: {
      id: string;
      displayName?: string;
      username?: string;
      emails?: Array<{ value: string }>;
      photos?: Array<{ value: string }>;
    },
    done: (err: Error | null, user?: unknown) => void,
  ) {
    const user = {
      provider: 'github' as const,
      providerId: profile.id,
      email:
        profile.emails?.[0]?.value || `${profile.username}@users.noreply.github.com`,
      name: profile.displayName || profile.username || 'GitHub User',
      avatarUrl: profile.photos?.[0]?.value || null,
    };
    done(null, user);
  }
}
