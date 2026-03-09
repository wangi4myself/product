/*
 * @Author: 王进 wangjin@yadea.com.cn
 * @Date: 2025-05-07 08:30:11
 * @LastEditors: 王进 wangjin@yadea.com.cn
 * @LastEditTime: 2025-05-07 10:37:39
 * @FilePath: /lottery-server/src/format-response.interceptor.ts
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
// import { Response } from 'express';
import { map, Observable, catchError, of } from 'rxjs';
import { FrontException } from './front.exception';

@Injectable()
export class FormatResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        return {
          statusCode: 0,
          message: 'success',
          data: data as unknown,
        };
      }),
      catchError((err) => {
        if (err instanceof FrontException) {
          return of({
            statusCode: -1,
            message: err.message,
          });
        }
        // 其它异常继续抛出
        throw err;
      }),
    );
  }
}
