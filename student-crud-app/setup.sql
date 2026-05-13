-- STUDENT MANAGEMENT SYSTEM SETUP SQL
-- Run these queries in your Supabase SQL Editor

-- 1. Create the 'students' table
CREATE TABLE students (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  course TEXT NOT NULL,
  semester TEXT NOT NULL,
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable Row Level Security (RLS)
-- This is important for Supabase security
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- 3. Create Policies (Allow public access for this tutorial)
-- Note: In a production app, you would use authentication
CREATE POLICY "Allow public read access" ON students FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON students FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON students FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access" ON students FOR DELETE USING (true);

-- 4. Sample Data (Optional)
-- Uncomment to insert test data
/*
INSERT INTO students (student_id, full_name, email, phone, course, semester, address)
VALUES 
('STU-001', 'Alex Johnson', 'alex@example.com', '123-456-7890', 'Computer Science', '4th', '123 Tech Lane'),
('STU-002', 'Sarah Smith', 'sarah@example.com', '987-654-3210', 'Information Technology', '2nd', '456 Web Ave');
*/
