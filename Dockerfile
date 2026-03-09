# 使用PM2官方镜像
FROM node:20.2.0-alpine
# 设置工作目录
WORKDIR /app

# 配置npm镜像源
RUN npm config set registry https://registry.npmmirror.com/

# 复制依赖文件
COPY . .

# 安装依赖（使用pnpm）
RUN npm install -g pm2 && npm install && npm run build

# 暴露端口
EXPOSE 3200

# 通过PM2启动应用
CMD ["pm2-runtime", "start", "ecosystem.config.js"]