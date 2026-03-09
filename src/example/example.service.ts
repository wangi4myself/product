import { Injectable } from '@nestjs/common';
import { QueryListDto } from './dto/query-list.dto';

export interface ExampleUser {
  id: number;
  name: string;
  avatar: string;
  age: number;
  email: string;
  phone: string;
  status: 0 | 1;
  createTime: string;
}

@Injectable()
export class ExampleService {
  private readonly mockData: ExampleUser[] = this.generateMockData(100);

  private generateMockData(total: number): ExampleUser[] {
    const names = [
      '张伟', '王芳', '李娜', '刘洋', '陈静',
      '杨勇', '赵敏', '周杰', '吴霞', '徐磊',
      '孙燕', '马超', '朱婷', '胡杰', '郭丽',
      '何敏', '林浩', '黄娟', '罗强', '高峰',
    ];
    const domains = ['gmail.com', 'qq.com', '163.com', 'outlook.com', 'yahoo.com'];

    return Array.from({ length: total }, (_, i) => {
      const index = i + 1;
      const createDate = new Date('2024-01-01');
      createDate.setDate(createDate.getDate() + i);
      return {
        id: index,
        name: `${names[i % names.length]}${index}`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${index}`,
        age: 20 + (index % 30),
        email: `user${index}@${domains[i % domains.length]}`,
        phone: `138${String(index).padStart(8, '0')}`,
        status: (index % 5 === 0 ? 0 : 1) as 0 | 1,
        createTime: createDate.toISOString().replace('T', ' ').slice(0, 19),
      };
    });
  }

  getList(dto: QueryListDto): { data: ExampleUser[]; count: number } {
    const { page, limit } = dto;
    const start = (page - 1) * limit;
    return {
      data: this.mockData.slice(start, start + limit),
      count: this.mockData.length,
    };
  }
}
