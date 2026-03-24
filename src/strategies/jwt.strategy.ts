import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { TokenPayload } from 'src/services/jwt.service';
import { UserService } from 'src/services/user.service';
import { decodeEnv } from '../utils/decodeEnv.utils';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        decodeEnv(configService.get<string>('JWT_SECRET')) || 'your-secret-key',
    });
  }

  validate(payload: TokenPayload) {
    const user = this.userService.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      accessToken: '', //will be set by guard if needed
      refreshToken: '', //will be set by guard if needed
      profile: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
      },
    };
  }
}
