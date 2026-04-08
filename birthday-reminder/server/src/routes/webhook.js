const express = require('express');
const axios = require('axios');
const { getDatabase, rowsToObjects } = require('../models/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// 测试企业微信推送
router.post('/test', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    const result = db.exec('SELECT wechat_webhook FROM users WHERE id = ?', [req.userId]);
    const users = rowsToObjects(result);

    if (users.length === 0 || !users[0].wechat_webhook) {
      return res.status(400).json({ error: '请先配置企业微信机器人Webhook' });
    }

    const message = {
      msgtype: 'markdown',
      markdown: {
        content: `## 🎂 生日提醒测试\n\n> 这是一条测试消息\n\n如果您收到此消息，说明配置成功！`
      }
    };

    await axios.post(users[0].wechat_webhook, message);
    res.json({ message: '测试消息发送成功' });
  } catch (error) {
    console.error('发送测试消息错误:', error.response?.data || error.message);
    res.status(500).json({ error: '发送失败，请检查Webhook地址是否正确' });
  }
});

module.exports = router;
