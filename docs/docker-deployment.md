# Docker 部署指南

本文档详细说明如何在服务器上使用 Docker 运行 lottery-server 项目。

## 项目架构

- **应用框架**: NestJS (Node.js 20.2.0)
- **进程管理**: PM2
- **数据库**: MySQL (阿里云 RDS)
- **端口**: 3200

## 前置条件

### 1. 服务器要求
- 操作系统: Linux (推荐 Ubuntu 20.04+ 或 CentOS 7+)
- 内存: 至少 2GB
- Docker: 20.10+
- Docker Compose: 1.29+ (可选)

### 2. 安装 Docker

**Ubuntu/Debian**:
```bash
# 更新包索引
sudo apt-get update

# 安装依赖
sudo apt-get install ca-certificates curl gnupg lsb-release

# 添加 Docker 官方 GPG key
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# 设置仓库
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 安装 Docker Engine
sudo apt-get update
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 启动 Docker
sudo systemctl start docker
sudo systemctl enable docker
```

**CentOS/RHEL**:
```bash
# 安装依赖
sudo yum install -y yum-utils

# 添加 Docker 仓库
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo

# 安装 Docker
sudo yum install docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 启动 Docker
sudo systemctl start docker
sudo systemctl enable docker
```

### 3. 验证 Docker 安装
```bash
docker --version
docker compose version
```

---

## 部署步骤

### 方法一: 使用 Docker Compose (推荐)

#### 1. 上传项目到服务器
```bash
# 在本地打包项目
tar -czf lottery-server.tar.gz lottery-server/

# 上传到服务器 (使用 scp 或其他方式)
scp lottery-server.tar.gz user@your-server:/home/user/

# 在服务器上解压
ssh user@your-server
cd /home/user
tar -xzf lottery-server.tar.gz
cd lottery-server
```

#### 2. 检查环境配置
确保 `src/.env.prod` 配置正确：
```bash
cat src/.env.prod
```

重要配置项：
- `mysql_server_host`: MySQL 数据库地址
- `mysql_server_port`: 3306
- `mysql_server_username`: 数据库用户名
- `mysql_server_password`: 数据库密码
- `mysql_server_database`: 数据库名称
- `nest_server_port`: 3200

#### 3. 构建并启动容器
```bash
# 构建镜像并启动容器
docker compose up -d

# 查看容器状态
docker compose ps

# 查看日志
docker compose logs -f
```

#### 4. 常用管理命令
```bash
# 停止容器
docker compose stop

# 启动容器
docker compose start

# 重启容器
docker compose restart

# 停止并删除容器
docker compose down

# 重新构建镜像并启动
docker compose up -d --build

# 查看实时日志
docker compose logs -f lotter-server
```

---

### 方法二: 使用原生 Docker 命令

#### 1. 构建镜像
```bash
cd /home/user/lottery-server

# 构建镜像，指定镜像名称和标签
docker build -t lottery-server:latest .

# 查看构建的镜像
docker images | grep lottery-server
```

#### 2. 运行容器
```bash
# 运行容器
docker run -d \
  --name lottery-server \
  -p 3200:3200 \
  --restart unless-stopped \
  lottery-server:latest

# 参数说明：
# -d: 后台运行
# --name: 容器名称
# -p 3200:3200: 端口映射 (主机端口:容器端口)
# --restart unless-stopped: 自动重启策略
```

#### 3. 容器管理命令
```bash
# 查看运行中的容器
docker ps

# 查看所有容器（包括停止的）
docker ps -a

# 查看容器日志
docker logs lottery-server

# 实时查看日志
docker logs -f lottery-server

# 进入容器
docker exec -it lottery-server sh

# 停止容器
docker stop lottery-server

# 启动容器
docker start lottery-server

# 重启容器
docker restart lottery-server

# 删除容器
docker rm lottery-server

# 删除镜像
docker rmi lottery-server:latest
```

---

## 数据库准备

### 1. 创建数据库表

容器启动后，需要在 MySQL 数据库中创建表结构。由于项目配置了 `synchronize: false`，需要手动创建表。

连接到数据库：
```bash
mysql -h yxt-polar-v62rehearsal.rwlb.rds.aliyuncs.com -P 3306 -u yadea_admin -p yst_yd_lottery
```

执行建表 SQL：
```sql
-- 创建举报记录表
CREATE TABLE IF NOT EXISTS `complaint_record` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '姓名',
  `phone` varchar(20) NOT NULL COMMENT '手机号',
  `province` varchar(50) NOT NULL COMMENT '省',
  `city` varchar(50) NOT NULL COMMENT '市',
  `district` varchar(50) NOT NULL COMMENT '区',
  `street` varchar(100) NOT NULL COMMENT '街道',
  `detail_address` text NOT NULL COMMENT '详细地址',
  `purchase_brand` varchar(100) NOT NULL COMMENT '购买品牌',
  `purchase_quantity` int NOT NULL COMMENT '购买数量',
  `purchase_date` date NOT NULL COMMENT '购买时间',
  `id_card` varchar(18) DEFAULT NULL COMMENT '身份证号(非必填)',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_phone` (`phone`),
  KEY `idx_name` (`name`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='职业打假人举报记录表';

-- 如果已有其他表，确保它们也已创建
-- lot_total_member, lot_prize_record, lot_prize, user 等
```

---

## 监控与维护

### 1. 健康检查
```bash
# 检查容器状态
docker ps | grep lottery-server

# 检查应用是否正常响应
curl http://localhost:3200/anti-counterfeiting/complaints

# 查看容器资源使用情况
docker stats lottery-server
```

### 2. 查看 PM2 进程状态
```bash
# 进入容器
docker exec -it lottery-server sh

# 查看 PM2 进程列表
pm2 list

# 查看进程详情
pm2 show lotter-server

# 查看日志
pm2 logs

# 重启应用
pm2 restart lotter-server

# 退出容器
exit
```

### 3. 日志管理
```bash
# 查看最新 100 行日志
docker logs --tail 100 lottery-server

# 实时跟踪日志
docker logs -f lottery-server

# 查看最近 10 分钟的日志
docker logs --since 10m lottery-server

# 保存日志到文件
docker logs lottery-server > /var/log/lottery-server.log
```

---

## 更新部署

### 1. 更新代码
```bash
# 停止并删除旧容器
docker compose down
# 或
docker stop lottery-server && docker rm lottery-server

# 拉取最新代码或上传新代码
git pull
# 或
scp new-code.tar.gz user@server:/path/

# 重新构建镜像
docker compose up -d --build
# 或
docker build -t lottery-server:latest .
docker run -d --name lottery-server -p 3200:3200 --restart unless-stopped lottery-server:latest
```

### 2. 零停机更新（可选）
```bash
# 构建新镜像
docker build -t lottery-server:v2 .

# 启动新容器使用不同端口
docker run -d --name lottery-server-v2 -p 3201:3200 lottery-server:v2

# 验证新版本正常工作
curl http://localhost:3201/anti-counterfeiting/complaints

# 更新负载均衡器或反向代理配置指向新端口

# 停止旧容器
docker stop lottery-server && docker rm lottery-server

# 将新容器重命名并调整端口
docker stop lottery-server-v2
docker rm lottery-server-v2
docker run -d --name lottery-server -p 3200:3200 lottery-server:v2
```

---

## 网络配置

### 使用 Nginx 反向代理（推荐）

安装 Nginx:
```bash
sudo apt-get install nginx
```

配置反向代理 (`/etc/nginx/sites-available/lottery-server`):
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3200;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

启用配置:
```bash
sudo ln -s /etc/nginx/sites-available/lottery-server /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## 防火墙配置

### Ubuntu (UFW)
```bash
# 允许 3200 端口
sudo ufw allow 3200/tcp

# 如果使用 Nginx
sudo ufw allow 'Nginx Full'

# 查看状态
sudo ufw status
```

### CentOS (Firewalld)
```bash
# 允许 3200 端口
sudo firewall-cmd --permanent --add-port=3200/tcp
sudo firewall-cmd --reload

# 查看开放端口
sudo firewall-cmd --list-ports
```

---

## 故障排查

### 1. 容器无法启动
```bash
# 查看详细日志
docker logs lottery-server

# 检查端口占用
sudo netstat -tlnp | grep 3200
sudo lsof -i :3200

# 检查镜像是否构建成功
docker images | grep lottery-server
```

### 2. 数据库连接失败
```bash
# 进入容器测试数据库连接
docker exec -it lottery-server sh
ping yxt-polar-v62rehearsal.rwlb.rds.aliyuncs.com

# 检查环境变量
docker exec lottery-server env | grep mysql

# 确认数据库安全组规则允许容器 IP 访问
```

### 3. 应用无响应
```bash
# 检查容器状态
docker ps -a | grep lottery-server

# 查看容器资源使用
docker stats lottery-server

# 重启容器
docker restart lottery-server
```

---

## 备份与恢复

### 1. 备份镜像
```bash
# 保存镜像到文件
docker save -o lottery-server-backup.tar lottery-server:latest

# 传输到其他服务器
scp lottery-server-backup.tar user@backup-server:/backup/

# 在其他服务器上加载镜像
docker load -i lottery-server-backup.tar
```

### 2. 数据库备份
```bash
# 导出数据库
mysqldump -h yxt-polar-v62rehearsal.rwlb.rds.aliyuncs.com -u yadea_admin -p yst_yd_lottery > backup.sql

# 定期备份脚本
0 2 * * * mysqldump -h HOST -u USER -pPASSWORD DATABASE > /backup/db_$(date +\%Y\%m\%d).sql
```

---

## 性能优化建议

1. **限制容器资源**:
   ```bash
   docker run -d \
     --name lottery-server \
     --memory="1g" \
     --cpus="1.0" \
     -p 3200:3200 \
     lottery-server:latest
   ```

2. **使用 Docker 网络隔离**:
   ```bash
   docker network create lottery-network
   docker run -d --name lottery-server --network lottery-network -p 3200:3200 lottery-server:latest
   ```

3. **配置日志限制**:
   ```bash
   docker run -d \
     --name lottery-server \
     --log-opt max-size=10m \
     --log-opt max-file=3 \
     -p 3200:3200 \
     lottery-server:latest
   ```

---

## 安全建议

1. **不要暴露敏感端口**: 使用 Nginx 反向代理，不直接暴露 3200 端口
2. **定期更新镜像**: 及时更新 Node.js 基础镜像
3. **使用环境变量**: 敏感配置使用 Docker secrets 或环境变量传递
4. **最小权限原则**: 容器不要使用 root 用户运行
5. **网络隔离**: 使用 Docker 网络隔离不同服务

---

## 总结

**推荐的生产部署流程**:
1. 使用 `docker compose up -d` 快速部署
2. 配置 Nginx 反向代理和 SSL 证书
3. 设置自动备份脚本
4. 配置监控和日志收集
5. 定期更新和维护

如有问题，请检查日志: `docker logs -f lottery-server`
