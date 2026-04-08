const axios = require('axios');
const { getDatabase, rowsToObjects } = require('../models/database');

// 获取今天的日期 (MM-DD格式)
function getTodayDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${month}-${day}`;
}

// 获取明天的日期 (MM-DD格式)
function getTomorrowDate() {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${month}-${day}`;
}

// 发送企业微信消息
async function sendWechatMessage(webhook, content) {
  try {
    const message = {
      msgtype: 'markdown',
      markdown: { content }
    };
    await axios.post(webhook, message);
    return true;
  } catch (error) {
    console.error('发送企业微信消息失败:', error.message);
    return false;
  }
}

// 检查并发送生日提醒
async function checkAndSendReminders() {
  console.log('开始检查生日提醒...');
  const today = getTodayDate();
  const tomorrow = getTomorrowDate();
  console.log(`今天日期: ${today}, 明天日期: ${tomorrow}`);

  const db = getDatabase();
  if (!db) {
    console.log('数据库未初始化，跳过提醒');
    return;
  }

  // 获取所有配置了webhook的用户
  const usersResult = db.exec('SELECT id, username, wechat_webhook FROM users WHERE wechat_webhook IS NOT NULL');
  const users = rowsToObjects(usersResult);

  for (const user of users) {
    // 获取今天过生日的人
    const todayResult = db.exec('SELECT name, relation FROM birthdays WHERE user_id = ? AND date = ?', [user.id, today]);
    const todayBirthdays = rowsToObjects(todayResult);

    // 获取明天过生日的人
    const tomorrowResult = db.exec('SELECT name, relation FROM birthdays WHERE user_id = ? AND date = ?', [user.id, tomorrow]);
    const tomorrowBirthdays = rowsToObjects(tomorrowResult);

    if (todayBirthdays.length === 0 && tomorrowBirthdays.length === 0) {
      continue;
    }

    // 构建消息内容
    let content = '## 🎂 生日提醒\n\n';

    if (todayBirthdays.length > 0) {
      content += '**今天生日：**\n';
      for (const b of todayBirthdays) {
        content += `> ${b.name} (${b.relation})\n`;
      }
      content += '\n';
    }

    if (tomorrowBirthdays.length > 0) {
      content += '**明天生日：**\n';
      for (const b of tomorrowBirthdays) {
        content += `> ${b.name} (${b.relation})\n`;
      }
    }

    content += '\n别忘了送上祝福！';

    // 发送消息
    const success = await sendWechatMessage(user.wechat_webhook, content);
    if (success) {
      console.log(`已发送提醒给用户 ${user.username}`);
    }
  }

  console.log('生日提醒检查完成');
}

module.exports = { checkAndSendReminders };
