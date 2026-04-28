CREATE TABLE IF NOT EXISTS Users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('principal', 'teacher')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Content (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  subject VARCHAR(100) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  file_size INT NOT NULL,
  uploaded_by INT REFERENCES Users(id) ON DELETE SET NULL,
  status VARCHAR(50) DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  approved_by INT REFERENCES Users(id) ON DELETE SET NULL,
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Content_Slots (
  id SERIAL PRIMARY KEY,
  subject VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Content_Schedule (
  id SERIAL PRIMARY KEY,
  content_id INT REFERENCES Content(id) ON DELETE CASCADE,
  slot_id INT REFERENCES Content_Slots(id) ON DELETE CASCADE,
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  rotation_order INT,
  duration INT, -- in minutes
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
