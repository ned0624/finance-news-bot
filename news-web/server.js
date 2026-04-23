const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const pool = mysql.createPool({
  host: 'mysql',
  user: 'newsbot',
  password: 'newsbot123',
  database: 'newsbot',
  waitForConnections: true
});

// 查詢某天新聞
app.get('/api/news', async (req, res) => {
  const { startDate, endDate, keyword, source } = req.query;
  let sql = 'SELECT * FROM news WHERE 1=1';
  const params = [];

  if (startDate) {
    sql += ' AND DATE(pub_date) >= ?';
    params.push(startDate);
  }
  if (endDate) {
    sql += ' AND DATE(pub_date) <= ?';
    params.push(endDate);
  }
  if (keyword) {
    sql += ' AND title LIKE ?';
    params.push(`%${keyword}%`);
  }
  if (source) {
    sql += ' AND source = ?';
    params.push(source);
  }

  sql += ' ORDER BY pub_date DESC LIMIT 500';

  try {
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 取得有資料的日期列表
app.get('/api/dates', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT DISTINCT DATE(pub_date) as date FROM news ORDER BY date DESC'
    );
    res.json(rows.map(r => r.date));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));