import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { decodeEnv } from '../utils/decodeEnv.utils';

export interface TokenPayload {
  sub: string; // user id
  username: string;
  email: string;
  name: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
}

@Injectable()
export class JwtTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generateTokens(payload: TokenPayload): Promise<TokenResponse> {
    const accessTokenExpiry =
      decodeEnv(this.configService.get<string>('JWT_ACCESS_TOKEN_EXPIRY')) ||
      '15m';

    const refreshTokenExpiry =
      decodeEnv(this.configService.get<string>('JWT_REFRESH_TOKEN_EXPIRY')) ||
      '7d';

    const accessSecret = decodeEnv(
      this.configService.get<string>('JWT_SECRET'),
    );
    const refreshSecret = decodeEnv(
      this.configService.get<string>('JWT_REFRESH_SECRET'),
    );

    if (!accessSecret || !refreshSecret) {
      throw new Error('JWT secrets are not configured');
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: accessSecret,
        expiresIn: accessTokenExpiry as any,
      }),
      this.jwtService.signAsync(
        { sub: payload.sub, type: 'refresh' },
        {
          secret: refreshSecret,
          expiresIn: refreshTokenExpiry as any,
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.parseExpiryToSeconds(accessTokenExpiry),
      tokenType: 'Bearer',
    };
  }

  async verifyAccessToken(token: string): Promise<TokenPayload> {
    try {
      return await this.jwtService.verifyAsync<TokenPayload>(token, {
        secret: decodeEnv(this.configService.get<string>('JWT_SECRET')),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }

  async verifyRefreshToken(token: string): Promise<{ sub: string }> {
    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        type: string;
      }>(token, {
        secret: decodeEnv(this.configService.get<string>('JWT_REFRESH_SECRET')),
      });

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return { sub: payload.sub };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  private parseExpiryToSeconds(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);

    if (!match) return 900;

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 3600;
      case 'd':
        return value * 86400;
      default:
        return 900;
    }
  }
}
