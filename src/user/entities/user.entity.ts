/*
 * @Author: 王进 wangjin@yadea.com.cn
 * @Date: 2025-05-07 10:54:20
 * @LastEditors: 王进 wangjin@yadea.com.cn
 * @LastEditTime: 2025-05-07 10:55:38
 * @FilePath: /lottery-server/src/user/dto/user.dto.ts
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({
  name: 'users',
})
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    length: 50,
    comment: '用户名',
  })
  username: string;

  @Column({
    length: 255,
    comment: '密码',
  })
  password: string;
}
