const pool = require('../config/db');

// Teacher: Upload Content
const uploadContent = async (req, res) => {
  const client = await pool.connect();
  try {
    const { title, description, subject, start_time, end_time, duration } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: 'File is required' });
    }

    if (!title || !subject) {
      return res.status(400).json({ message: 'Title and subject are required' });
    }

    await client.query('BEGIN');

    const contentResult = await client.query(
      `INSERT INTO Content (title, description, subject, file_url, file_type, file_size, uploaded_by, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending') RETURNING id`,
      [title, description || null, subject, file.path, file.mimetype, file.size, req.user.id]
    );

    const contentId = contentResult.rows[0].id;

    // Manage Slot
    let slotResult = await client.query('SELECT id FROM Content_Slots WHERE subject = $1', [subject]);
    if (slotResult.rows.length === 0) {
      slotResult = await client.query('INSERT INTO Content_Slots (subject) VALUES ($1) RETURNING id', [subject]);
    }
    const slotId = slotResult.rows[0].id;

    // Manage Schedule
    let orderResult = await client.query('SELECT MAX(rotation_order) as max_order FROM Content_Schedule WHERE slot_id = $1', [slotId]);
    const nextOrder = (orderResult.rows[0].max_order || 0) + 1;

    await client.query(
      `INSERT INTO Content_Schedule (content_id, slot_id, start_time, end_time, rotation_order, duration)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [contentId, slotId, start_time || null, end_time || null, nextOrder, duration || 5]
    );

    await client.query('COMMIT');
    res.status(201).json({ message: 'Content uploaded successfully, pending approval', contentId });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    client.release();
  }
};

// Teacher: View status of uploaded content
const getMyContent = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, cs.start_time, cs.end_time, cs.duration 
       FROM Content c 
       LEFT JOIN Content_Schedule cs ON c.id = cs.content_id 
       WHERE c.uploaded_by = $1 ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Principal: View pending content
const getPendingContent = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, u.name as teacher_name 
       FROM Content c 
       JOIN Users u ON c.uploaded_by = u.id 
       WHERE c.status = 'pending' ORDER BY c.created_at ASC`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Principal: View all content
const getAllContent = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, u.name as teacher_name 
       FROM Content c 
       JOIN Users u ON c.uploaded_by = u.id 
       ORDER BY c.created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Principal: Approve/Reject content
const reviewContent = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejection_reason } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    if (status === 'rejected' && !rejection_reason) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const result = await pool.query(
      `UPDATE Content 
       SET status = $1, rejection_reason = $2, approved_by = $3, approved_at = NOW() 
       WHERE id = $4 RETURNING id`,
      [status, status === 'rejected' ? rejection_reason : null, req.user.id, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Content not found' });
    }

    res.json({ message: `Content ${status} successfully` });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Public: Live Broadcasting API
const getLiveContent = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { subject } = req.query; // optional subject filter

    // Query active content for the teacher
    let query = `
      SELECT c.id, c.title, c.description, c.subject, c.file_url, c.file_type, 
             cs.duration, cs.rotation_order 
      FROM Content c 
      JOIN Content_Schedule cs ON c.id = cs.content_id 
      WHERE c.uploaded_by = $1 
        AND c.status = 'approved' 
        AND cs.start_time IS NOT NULL 
        AND cs.end_time IS NOT NULL 
        AND cs.start_time <= NOW() 
        AND cs.end_time >= NOW()
    `;
    const params = [teacherId];

    if (subject) {
      query += ` AND c.subject = $2`;
      params.push(subject);
    }
    
    query += ` ORDER BY c.subject ASC, cs.rotation_order ASC`;

    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(200).json({ message: 'No content available' });
    }

    // Group by subject for independent rotation
    const subjectGroups = {};
    result.rows.forEach(row => {
      if (!subjectGroups[row.subject]) {
        subjectGroups[row.subject] = [];
      }
      subjectGroups[row.subject].push(row);
    });

    const activeContents = [];
    const now = Date.now();

    for (const sub in subjectGroups) {
      const items = subjectGroups[sub];
      // Calculate total cycle time in ms
      const totalCycleTime = items.reduce((sum, item) => sum + (item.duration * 60 * 1000), 0);
      
      if (totalCycleTime === 0) continue;

      const elapsedTime = now % totalCycleTime;
      let accumulatedTime = 0;
      let selectedItem = null;

      for (const item of items) {
        accumulatedTime += (item.duration * 60 * 1000);
        if (elapsedTime < accumulatedTime) {
          selectedItem = item;
          break;
        }
      }

      if (selectedItem) {
        activeContents.push(selectedItem);
      }
    }

    if (activeContents.length === 0) {
      return res.status(200).json({ message: 'No content available' });
    }

    // If filtering by subject, return a single object, else return an array or object
    if (subject && activeContents.length === 1) {
       return res.json({ content: activeContents[0] });
    }

    res.json({ active_contents: activeContents });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  uploadContent,
  getMyContent,
  getPendingContent,
  getAllContent,
  reviewContent,
  getLiveContent
};
