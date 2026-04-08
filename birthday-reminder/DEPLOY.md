# MacBook 服务器部署指南

## 环境要求

- macOS 12+
- 已安装 Node.js（如果没有，用 Homebrew 安装）
- 局域网访问，或配置内网穿透（如frp/natapp）实现外网访问

---

## 第一步：检查环境

### 1.1 检查 Node.js

```bash
node -v   # 应该显示 v18+ 或 v20+
npm -v
```

如果没有，安装 Homebrew 后安装 Node.js：

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install node
```

### 1.2 安装 PM2（进程管理器）

```bash
sudo npm install -g pm2
```

---

## 第二步：获取代码

把项目放到合适的位置，比如用户目录：

```
~/birthday-reminder/
```

如果代码在 Windows 端，可以用以下方式迁移：
1. 推送到 GitHub，在 MacBook 上 clone
2. 用局域网共享
3. 用 scp 从 Windows 传到 Mac

---

## 第三步：安装依赖

```bash
cd ~/birthday-reminder

# 安装后端依赖
cd server && npm install

# 安装前端依赖并构建
cd ../client && npm install && npm run build
```

---

## 第四步：配置环境变量

```bash
cd ~/birthday-reminder/server
touch .env
nano .env
```

写入：

```env
PORT=3000
NODE_ENV=production
JWT_SECRET=随机字符串（至少32位）
DATA_DIR=~/birthday-reminder/data
```

创建数据目录：

```bash
mkdir -p ~/birthday-reminder/data
```

---

## 第五步：启动后端

```bash
cd ~/birthday-reminder/server
pm2 start src/app.js --name birthday-api

# 设置开机自启（可选）
pm2 startup
pm2 save
```

常用命令：

```bash
pm2 status              # 查看状态
pm2 logs birthday-api   # 查看日志
pm2 restart birthday-api   # 重启
pm2 stop birthday-api      # 停止
```

---

## 第六步：配置 Nginx（反向代理）

macOS 内置了 Apache，先检查是否占用 80 端口：

```bash
sudo apachectl status
```

如果 Apache 在运行，停止它：

```bash
sudo apachectl stop
sudo launchctl unload /System/Library/LaunchDaemons/org.apache.httpd.plist 2>/dev/null
```

安装并配置 Nginx：

```bash
brew install nginx
```

配置：

```bash
sudo nano /opt/homebrew/etc/nginx/servers/birthday-reminder
```

写入：

```nginx
server {
    listen 80;
    server_name localhost;  # 或你的 MacBook IP

    # 前端静态文件
    root /Users/你的用户名/birthday-reminder/client/dist;
    index index.html;

    # 前端路由
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 反向代理
    location /api {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

启动 Nginx：

```bash
sudo nginx
# 或重载配置
sudo nginx -s reload
```

---

## 第七步：获取 MacBook 的局域网 IP

```bash
ipconfig getifaddr en0   # 通常是 192.168.x.x
```

或者：
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

---

## 第八步：访问应用

在局域网内的设备（手机、电脑）访问：

```
http://192.168.x.x:80
```

或直接用端口：
```
http://192.168.x.x:3000  # 直接访问后端 API
http://192.168.x.x        # 通过 Nginx 访问
```

---

## 外网访问（可选）

如果想让外网也能访问，有以下方案：

### 方案一：内网穿透（推荐，简单免费）

1. 注册 [natapp.cn](https://natapp.cn) 或 [ngrok.cc](https://ngrok.cc)
2. 下载客户端
3. 配置 authtoken
4. 运行：
   ```bash
   natapp -authtoken=你的token
   ```
5. 获得外网 URL（如 https://xxx.natapp.cc）

### 方案二：Frp 内网穿透

1. 有公网服务器的情况下可用
2. 配置 frps（服务器端）和 frpc（MacBook 端）

### 方案三：Mac 直接暴露到公网（不推荐）

需要路由器设置端口映射，且 Mac 有公网 IP，安全风险大。

---

## 目录结构（部署后）

```
~/birthday-reminder/
├── data/                    # SQLite 数据库文件
│   └── birthday.db
├── server/                  # 后端代码
│   ├── src/
│   └── package.json
└── client/                  # 前端构建文件
    └── dist/
```

---

## 常见问题

### 1. 端口被占用

```bash
# 查看端口占用
lsof -i :3000
lsof -i :80

# 杀死进程
kill -9 <PID>
```

### 2. PM2 命令找不到

```bash
# 重新安装
npm install -g pm2

# 或添加到 PATH
echo 'export PATH=$PATH:/usr/local/bin' >> ~/.zshrc
source ~/.zshrc
```

### 3. Nginx 权限错误

```bash
# 确保 /opt/homebrew/etc/nginx/servers/ 目录存在
sudo mkdir -p /opt/homebrew/etc/nginx/servers
```

### 4. 数据库权限问题

```bash
chmod 755 ~/birthday-reminder/data
```

---

## 更新部署

```bash
cd ~/birthday-reminder

# 拉取最新代码（如用 Git）
git pull

# 重新构建前端
cd client && npm run build && cd ..

# 重启后端
pm2 restart birthday-api
```

---

## 使用 PgyVisitor（或类似）做内网穿透

1. 注册 https://www.pgyer.com/tools
2. 下载客户端
3. 运行并填入 App Key
4. 获得外网地址
