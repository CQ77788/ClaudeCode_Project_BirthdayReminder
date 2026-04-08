const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDatabase, saveDatabase, rowsToObjects } = require('../models/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'birthday-reminder-secret-key';

// 用户注册
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    const db = getDatabase();

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({ error: '用户名长度需在3-20个字符之间' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: '密码长度至少6个字符' });
    }

    // 检查用户名是否已存在
    const existingResult = db.exec('SELECT id FROM users WHERE username = ?', [username]);
    if (existingResult.length > 0 && existingResult[0].values.length > 0) {
      return res.status(400).json({ error: '用户名已存在' });
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 插入用户
    db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);
    saveDatabase();

    const result = db.exec('SELECT last_insert_rowid() as id');
    const userId = result[0].values[0][0];

    // 生成token
    const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: '注册成功',
      token,
      user: { id: userId, username }
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 用户登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const db = getDatabase();

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    // 查找用户
    const result = db.exec('SELECT * FROM users WHERE username = ?', [username]);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const users = rowsToObjects(result);
    const user = users[0];

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    // 生成token
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: '登录成功',
      token,
      user: { id: user.id, username: user.username, wechatWebhook: user.wechat_webhook }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取用户信息
router.get('/profile', authMiddleware, (req, res) => {
  try {
    const db = getDatabase();
    const result = db.exec('SELECT id, username, wechat_webhook, created_at FROM users WHERE id = ?', [req.userId]);

    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const users = rowsToObjects(result);
    const user = users[0];

    res.json({
      id: user.id,
      username: user.username,
      wechatWebhook: user.wechat_webhook,
      createdAt: user.created_at
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 更新企业微信Webhook
router.put('/webhook', authMiddleware, (req, res) => {
  try {
    const { webhook } = req.body;
    const db = getDatabase();

    db.run('UPDATE users SET wechat_webhook = ? WHERE id = ?', [webhook || null, req.userId]);
    saveDatabase();

    res.json({ message: 'Webhook更新成功' });
  } catch (error) {
    console.error('更新Webhook错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;
