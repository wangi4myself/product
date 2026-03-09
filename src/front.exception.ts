/*
 * @Author: 王进 wangjin@yadea.com.cn
 * @Date: 2025-05-07 10:30:22
 * @LastEditors: 王进 wangjin@yadea.com.cn
 * @LastEditTime: 2025-05-07 10:33:32
 * @FilePath: /lottery-server/src/front.exception.ts
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
export class FrontException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FrontException';
  }
}
