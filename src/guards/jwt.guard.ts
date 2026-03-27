import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from 'src/decorators/public.decorator';
import { lokiLogger } from 'src/logger/loki.logger';
import { LogApi, LogMiddleware } from 'src/enum/log.enum';
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }

  handleRequest(err, user, _info, context: ExecutionContext) {
    if (err || !user) {
      const request: Request = context.switchToHttp().getRequest();
      const url = request.url;
      const method = request.method;

      let api = LogApi.E_SIGN;
      let middleware = LogMiddleware.JOB_POST;

      if (url.includes('/jobpost')) {
        middleware = LogMiddleware.JOB_POST;
        if (method === 'POST') api = LogApi.SAVE_JOB_POST;
        else if (url.includes('/bu/list')) api = LogApi.GET_BU_LIST;
        else if (method === 'GET' && url.split('/').length > 2)
          api = LogApi.GET_JOB_POST_BY_BU;
        else if (method === 'GET') api = LogApi.GET_ALL_JOB_POSTS;
      } else if (url.includes('/auth')) {
        // Assuming Auth middleware exists or using fallback
        middleware = LogMiddleware.AUTH;
        api = LogApi.GET_PROFILE;
      }

      lokiLogger.log({
        level: 'error',
        message: `Unauthorized access attempt to guarded URL: ${method} ${url}.`,
        status: 'failed',
        api: api,
        middleware: middleware,
      });

      throw err || new UnauthorizedException();
    }
    return user;
  }
}
