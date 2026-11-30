import {
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService, type OAuthProfile } from './auth.service.js';
import { Public } from './decorators/auth.decorators.js';
import {
  CurrentUser,
  type AuthUser,
} from './decorators/current-user.decorator.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Get('google')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Initiate Google OAuth 2.0 login' })
  @ApiResponse({ status: 302, description: 'Redirects to Google OAuth' })
  googleLogin() {
    // Handled by Passport
  }

  @Public()
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Google OAuth 2.0 callback' })
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    return this.completeOAuth(req.user as OAuthProfile, res);
  }

  @Public()
  @Get('github')
  @UseGuards(AuthGuard('github'))
  @ApiOperation({ summary: 'Initiate GitHub OAuth 2.0 login' })
  @ApiResponse({ status: 302, description: 'Redirects to GitHub OAuth' })
  githubLogin() {
    // Handled by Passport
  }

  @Public()
  @Get('github/callback')
  @UseGuards(AuthGuard('github'))
  @ApiOperation({ summary: 'GitHub OAuth 2.0 callback' })
  async githubCallback(@Req() req: Request, @Res() res: Response) {
    return this.completeOAuth(req.user as OAuthProfile, res);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current authenticated user profile' })
  @ApiResponse({ status: 200, description: 'Current user profile' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getMe(@CurrentUser() user: AuthUser) {
    return user;
  }

  @Post('logout')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Clear auth cookie and log out' })
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('clario_token');
    return { message: 'Logged out successfully' };
  }

  private async completeOAuth(profile: OAuthProfile, res: Response) {
    const { token } = await this.authService.handleOAuthLogin(profile);
    const frontendUrl = this.configService.get<string>('app.frontendUrl');

    res.cookie('clario_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.configService.get<string>('app.nodeEnv') === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
  }
}
