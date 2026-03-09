/*
 * @Author: 王进 wangjin@yadea.com.cn
 * @Date: 2025-05-07 11:01:44
 * @LastEditors: 王进 wangjin@yadea.com.cn
 * @LastEditTime: 2025-05-07 11:01:48
 * @FilePath: /lottery-server/src/utils.ts
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
import * as crypto from 'crypto';

export function md5(str) {
  const hash = crypto.createHash('md5');
  hash.update(str);
  return hash.digest('hex');
}
