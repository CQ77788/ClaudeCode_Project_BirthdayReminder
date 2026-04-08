const express = require('express');
const { getDatabase, saveDatabase, rowsToObjects } = require('../models/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// 获取生日列表
router.get('/', authMiddleware, (req, res) => {
  try {
    const { relation, search } = req.query;
    const db = getDatabase();

    let sql = 'SELECT * FROM birthdays WHERE user_id = ?';
    const params = [req.userId];

    if (relation && relation !== '全部') {
      sql += ' AND relation = ?';
      params.push(relation);
    }

    if (search) {
      sql += ' AND name LIKE ?';
      params.push(`%${search}%`);
    }

    sql += ' ORDER BY date ASC';

    const result = db.exec(sql, params);
    const birthdays = rowsToObjects(result);

    res.json(birthdays.map(b => ({
      id: b.id,
      name: b.name,
      date: b.year ? `${b.year}-${b.date}` : b.date,
      year: b.year,
      lunar: b.lunar === 1,
      relation: b.relation,
      notes: b.notes,
      createdAt: b.created_at
    })));
  } catch (error) {
    console.error('获取生日列表错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取单个生日
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDatabase();
    const result = db.exec('SELECT * FROM birthdays WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
    const birthdays = rowsToObjects(result);

    if (birthdays.length === 0) {
      return res.status(404).json({ error: '生日记录不存在' });
    }

    const b = birthdays[0];
    res.json({
      id: b.id,
      name: b.name,
      date: b.year ? `${b.year}-${b.date}` : b.date,
      year: b.year,
      lunar: b.lunar === 1,
      relation: b.relation,
      notes: b.notes,
      createdAt: b.created_at
    });
  } catch (error) {
    console.error('获取生日详情错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 新增生日
router.post('/', authMiddleware, (req, res) => {
  try {
    const { name, date, year, lunar, relation, notes } = req.body;
    const db = getDatabase();

    if (!name || !date) {
      return res.status(400).json({ error: '姓名和日期不能为空' });
    }

    // 验证日期格式 YYYY-MM-DD
    if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date)) {
      return res.status(400).json({ error: '日期格式应为 YYYY-MM-DD' });
    }

    // 从完整日期中提取月日用于生日匹配
    const monthDay = date.slice(5); // MM-DD

    db.run(
      'INSERT INTO birthdays (user_id, name, date, year, lunar, relation, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.userId, name, monthDay, year || null, lunar ? 1 : 0, relation || '其他', notes || null]
    );
    saveDatabase();

    const result = db.exec('SELECT last_insert_rowid() as id');
    const id = result[0].values[0][0];

    res.status(201).json({
      message: '添加成功',
      id
    });
  } catch (error) {
    console.error('添加生日错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 更新生日
router.put('/:id', authMiddleware, (req, res) => {
  try {
    const { name, date, year, lunar, relation, notes } = req.body;
    const db = getDatabase();

    // 检查记录是否存在
    const existing = db.exec('SELECT id FROM birthdays WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
    if (existing.length === 0 || existing[0].values.length === 0) {
      return res.status(404).json({ error: '生日记录不存在' });
    }

    if (!name || !date) {
      return res.status(400).json({ error: '姓名和日期不能为空' });
    }

    // 验证日期格式
    if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date)) {
      return res.status(400).json({ error: '日期格式应为 YYYY-MM-DD' });
    }

    // 从完整日期中提取月日用于生日匹配
    const monthDay = date.slice(5); // MM-DD

    db.run(
      'UPDATE birthdays SET name = ?, date = ?, year = ?, lunar = ?, relation = ?, notes = ? WHERE id = ? AND user_id = ?',
      [name, monthDay, year || null, lunar ? 1 : 0, relation || '其他', notes || null, req.params.id, req.userId]
    );
    saveDatabase();

    res.json({ message: '更新成功' });
  } catch (error) {
    console.error('更新生日错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 删除生日
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDatabase();
    db.run('DELETE FROM birthdays WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
    saveDatabase();

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除生日错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;
