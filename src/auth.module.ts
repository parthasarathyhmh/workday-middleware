import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { AuthController } from './controllers/auth.controller';
import { AuthService } from './services/auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UserService } from './services/user.services';
import { JwtTokenService } from './services/jwt.service';
import { JwtAuthGuard } from './guards/jwt.guard';
import { decodeEnv } from './utils/decodeEnv.utils';

@Module({
  imports: [
    ConfigModule,
    PassportModule,
    //eslint-disable-next-line @typescript-eslint/no-unsafe-call,@typescript-eslint/no-unsafe-member-access
    (JwtModule as any).registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService): JwtModuleOptions => ({
        secret:
          decodeEnv(configService.get<string>('JWT_SECRET')) ||
          'your-secret-key',
        signOptions: {
          expiresIn: (decodeEnv(
            configService.get<string>('JWT_ACCESS_TOKEN_EXPIRY'),
          ) || '15m') as any,
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    UserService,
    JwtTokenService,
    JwtStrategy,
    JwtAuthGuard,
  ],
  exports: [AuthService, JwtAuthGuard, UserService],
})
export class AuthModule {}
