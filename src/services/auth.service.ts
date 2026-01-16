import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from './user.services';
import { JwtTokenService, TokenResponse } from './jwt.service';


@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtTokenService: JwtTokenService,
  ) {}

  async validateUser(
    username: string,
    password: string,
  ): Promise<TokenResponse> {
    const user = await this.userService.findByUsername(username);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.userService.validatePassword(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.jwtTokenService.generateTokens({
      sub: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
    });

    return tokens;
  }

  async refreshAccessToken(
    refreshToken: string,
  ): Promise<TokenResponse> {
    try {
      const payload =
        await this.jwtTokenService.verifyRefreshToken(refreshToken);

      const user = await this.userService.findById(payload.sub);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const tokens = await this.jwtTokenService.generateTokens({
        sub: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
      });

      return tokens;
    } catch (error) {
      throw new UnauthorizedException(
        `Token refresh failed: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      );
    }
  }

  async revokeToken(token: string): Promise<boolean> {
    try {
      await this.jwtTokenService.verifyAccessToken(token);
      // Optional: store revoked token in Redis / DB blacklist
      return true;
    } catch (error) {
      console.error('Token revocation failed', error);
      return false;
    }
  }
}
