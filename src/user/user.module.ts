/*
 * @Author: 王进 wangjin@yadea.com.cn
 * @Date: 2025-05-07 10:52:35
 * @LastEditors: 王进 wangjin@yadea.com.cn
 * @LastEditTime: 2025-05-07 11:09:54
 * @FilePath: /lottery-server/src/user/user.module.ts
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],

  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
