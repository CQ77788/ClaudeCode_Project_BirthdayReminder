require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');
const fs = require('fs');

// 确保data目录存在（关键：数据持久化到 /home/www/birthday-reminder/data）
const dataDir = process.env.DATA_DIR || path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('创建数据目录:', dataDir);
}

const { initDatabase } = require('./models/database');
const authRoutes = require('./routes/auth');
const birthdayRoutes = require('./routes/birthday');
const webhookRoutes = require('./routes/webhook');
const { checkAndSendReminders } = require('./services/reminder');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/birthdays', birthdayRoutes);
app.use('/api/webhook', webhookRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 启动服务
async function startServer() {
  try {
    // 初始化数据库
    await initDatabase();
    console.log('数据库初始化完成');

    // 定时任务：每天早上9点检查生日提醒
    cron.schedule('0 9 * * *', () => {
      console.log('执行定时任务：检查生日提醒');
      checkAndSendReminders();
    }, {
      timezone: 'Asia/Shanghai'
    });

    // 启动服务
    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
      console.log('定时任务已启动：每天早上9点检查生日提醒');
    });
  } catch (error) {
    console.error('启动服务器失败:', error);
    process.exit(1);
  }
}

startServer();
