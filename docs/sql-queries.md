# Tution Ghar - Complete SQL Queries for Supabase

## Authentication & User Management

### Create a new user profile (after Supabase Auth signup)
```sql
INSERT INTO users (id, email, full_name, phone, role, avatar_url)
VALUES (
  auth.uid(),
  'teacher@example.com',
  'Ramesh Sharma',
  '+977-9841234567',
  'teacher',
  'https://example.com/avatar.jpg'
);
```

### Get user profile
```sql
SELECT * FROM users WHERE id = auth.uid();
```

### Update user profile
```sql
UPDATE users 
SET full_name = 'Updated Name', phone = '+977-9841234568', avatar_url = 'new_url'
WHERE id = auth.uid();
```

### Get all students (for teachers)
```sql
SELECT u.* FROM users u
WHERE u.role = 'student'
AND EXISTS (
  SELECT 1 FROM users teacher 
  WHERE teacher.id = auth.uid() 
  AND teacher.role = 'teacher'
);
```

## Class Management

### Create a new class
```sql
INSERT INTO classes (name, subject, grade, description, teacher_id, schedule_time, max_students)
VALUES (
  'Mathematics Grade 10',
  'Mathematics',
  'Grade 10',
  'Advanced mathematics covering algebra and geometry',
  auth.uid(),
  '10:00 AM - 11:30 AM',
  30
);
```

### Get all classes for a teacher
```sql
SELECT * FROM classes 
WHERE teacher_id = auth.uid()
ORDER BY created_at DESC;
```

### Get classes for a student
```sql
SELECT c.*, u.full_name as teacher_name
FROM classes c
JOIN class_students cs ON cs.class_id = c.id
JOIN users u ON u.id = c.teacher_id
WHERE cs.student_id = auth.uid()
AND cs.is_active = true
AND c.is_active = true
ORDER BY c.created_at DESC;
```

### Update class details
```sql
UPDATE classes 
SET name = 'Updated Class Name', 
    description = 'Updated description',
    schedule_time = '2:00 PM - 3:30 PM'
WHERE id = 'class-uuid' 
AND teacher_id = auth.uid();
```

### Delete/Deactivate class
```sql
UPDATE classes 
SET is_active = false 
WHERE id = 'class-uuid' 
AND teacher_id = auth.uid();
```

### Get class with student count
```sql
SELECT c.*, 
       COUNT(cs.student_id) as student_count,
       u.full_name as teacher_name
FROM classes c
LEFT JOIN class_students cs ON cs.class_id = c.id AND cs.is_active = true
JOIN users u ON u.id = c.teacher_id
WHERE c.teacher_id = auth.uid()
GROUP BY c.id, u.full_name
ORDER BY c.created_at DESC;
```

## Student Enrollment

### Enroll student in class
```sql
INSERT INTO class_students (class_id, student_id)
VALUES ('class-uuid', 'student-uuid')
ON CONFLICT (class_id, student_id) 
DO UPDATE SET is_active = true, enrolled_at = now();
```

### Remove student from class
```sql
UPDATE class_students 
SET is_active = false 
WHERE class_id = 'class-uuid' 
AND student_id = 'student-uuid'
AND EXISTS (
  SELECT 1 FROM classes c 
  WHERE c.id = 'class-uuid' 
  AND c.teacher_id = auth.uid()
);
```

### Get students in a class
```sql
SELECT u.*, cs.enrolled_at, cs.is_active
FROM users u
JOIN class_students cs ON cs.student_id = u.id
WHERE cs.class_id = 'class-uuid'
AND EXISTS (
  SELECT 1 FROM classes c 
  WHERE c.id = 'class-uuid' 
  AND c.teacher_id = auth.uid()
)
ORDER BY u.full_name;
```

### Get classes for a specific student
```sql
SELECT c.*, cs.enrolled_at
FROM classes c
JOIN class_students cs ON cs.class_id = c.id
WHERE cs.student_id = 'student-uuid'
AND cs.is_active = true
ORDER BY c.name;
```

## Attendance Management

### Mark attendance for a student
```sql
INSERT INTO attendance (class_id, student_id, date, status, marked_by, notes)
VALUES (
  'class-uuid',
  'student-uuid',
  CURRENT_DATE,
  'present',
  auth.uid(),
  'On time'
)
ON CONFLICT (class_id, student_id, date)
DO UPDATE SET 
  status = EXCLUDED.status,
  marked_by = EXCLUDED.marked_by,
  marked_at = now(),
  notes = EXCLUDED.notes;
```

### Mark attendance for multiple students
```sql
INSERT INTO attendance (class_id, student_id, date, status, marked_by)
SELECT 
  'class-uuid',
  unnest(ARRAY['student1-uuid', 'student2-uuid']),
  CURRENT_DATE,
  unnest(ARRAY['present', 'absent']),
  auth.uid()
ON CONFLICT (class_id, student_id, date)
DO UPDATE SET 
  status = EXCLUDED.status,
  marked_by = EXCLUDED.marked_by,
  marked_at = now();
```

### Get attendance for a class on specific date
```sql
SELECT u.full_name, u.id as student_id, 
       COALESCE(a.status, 'absent') as status,
       a.marked_at, a.notes
FROM class_students cs
JOIN users u ON u.id = cs.student_id
LEFT JOIN attendance a ON a.student_id = cs.student_id 
  AND a.class_id = cs.class_id 
  AND a.date = CURRENT_DATE
WHERE cs.class_id = 'class-uuid'
AND cs.is_active = true
ORDER BY u.full_name;
```

### Get attendance summary for a student
```sql
SELECT 
  COUNT(*) as total_classes,
  COUNT(CASE WHEN status = 'present' THEN 1 END) as present_count,
  COUNT(CASE WHEN status = 'absent' THEN 1 END) as absent_count,
  COUNT(CASE WHEN status = 'late' THEN 1 END) as late_count,
  ROUND(
    (COUNT(CASE WHEN status = 'present' THEN 1 END) * 100.0 / COUNT(*)), 2
  ) as attendance_percentage
FROM attendance
WHERE student_id = 'student-uuid'
AND class_id = 'class-uuid';
```

## Resource Management

### Upload/Create resource
```sql
INSERT INTO resources (title, description, type, file_url, file_size, class_id, uploaded_by, is_public)
VALUES (
  'Chapter 1 Notes',
  'Introduction to Algebra',
  'pdf',
  'https://storage.supabase.co/path/to/file.pdf',
  1024000,
  'class-uuid',
  auth.uid(),
  false
);
```

### Get resources for a class
```sql
SELECT r.*, u.full_name as uploaded_by_name
FROM resources r
JOIN users u ON u.id = r.uploaded_by
WHERE r.class_id = 'class-uuid'
ORDER BY r.created_at DESC;
```

### Update resource
```sql
UPDATE resources 
SET title = 'Updated Title', 
    description = 'Updated description',
    is_public = true
WHERE id = 'resource-uuid'
AND uploaded_by = auth.uid();
```

### Delete resource
```sql
DELETE FROM resources 
WHERE id = 'resource-uuid'
AND uploaded_by = auth.uid();
```

## Test Management

### Create a test
```sql
INSERT INTO tests (title, description, class_id, created_by, type, total_marks, duration_minutes, start_time, end_time, instructions)
VALUES (
  'Mid-term Mathematics Test',
  'Test covering chapters 1-5',
  'class-uuid',
  auth.uid(),
  'mcq',
  50,
  90,
  '2025-01-15 10:00:00+00',
  '2025-01-15 11:30:00+00',
  'Read all questions carefully before answering'
);
```

### Add questions to test
```sql
INSERT INTO test_questions (test_id, question_text, question_type, options, correct_answer, marks, order_index)
VALUES 
(
  'test-uuid',
  'What is 2 + 2?',
  'mcq',
  '{"A": "3", "B": "4", "C": "5", "D": "6"}',
  'B',
  2,
  1
),
(
  'test-uuid',
  'Explain the Pythagorean theorem',
  'subjective',
  null,
  null,
  5,
  2
);
```

### Get tests for a class
```sql
SELECT t.*, 
       COUNT(tq.id) as question_count,
       COUNT(tr.id) as submission_count
FROM tests t
LEFT JOIN test_questions tq ON tq.test_id = t.id
LEFT JOIN test_results tr ON tr.test_id = t.id
WHERE t.class_id = 'class-uuid'
GROUP BY t.id
ORDER BY t.created_at DESC;
```

### Get test with questions (for students)
```sql
SELECT t.*, 
       json_agg(
         json_build_object(
           'id', tq.id,
           'question_text', tq.question_text,
           'question_type', tq.question_type,
           'options', tq.options,
           'marks', tq.marks,
           'order_index', tq.order_index
         ) ORDER BY tq.order_index
       ) as questions
FROM tests t
LEFT JOIN test_questions tq ON tq.test_id = t.id
WHERE t.id = 'test-uuid'
AND t.is_published = true
GROUP BY t.id;
```

### Submit test result
```sql
INSERT INTO test_results (test_id, student_id, answers, time_taken_minutes, submitted_at)
VALUES (
  'test-uuid',
  auth.uid(),
  '{"question1-uuid": "B", "question2-uuid": "Answer text"}',
  75,
  now()
);
```

### Get test results for teacher
```sql
SELECT tr.*, u.full_name as student_name, t.title as test_title
FROM test_results tr
JOIN users u ON u.id = tr.student_id
JOIN tests t ON t.id = tr.test_id
WHERE t.class_id = 'class-uuid'
AND EXISTS (
  SELECT 1 FROM classes c 
  WHERE c.id = 'class-uuid' 
  AND c.teacher_id = auth.uid()
)
ORDER BY tr.submitted_at DESC;
```

## Notifications

### Send notification to student
```sql
INSERT INTO notifications (title, message, type, recipient_id, sender_id, class_id, data)
VALUES (
  'New Assignment Posted',
  'A new assignment has been posted for Mathematics Grade 10',
  'info',
  'student-uuid',
  auth.uid(),
  'class-uuid',
  '{"assignment_id": "assignment-uuid"}'
);
```

### Send notification to all students in a class
```sql
INSERT INTO notifications (title, message, type, recipient_id, sender_id, class_id)
SELECT 
  'Class Cancelled',
  'Today''s mathematics class has been cancelled due to emergency',
  'warning',
  cs.student_id,
  auth.uid(),
  'class-uuid'
FROM class_students cs
WHERE cs.class_id = 'class-uuid'
AND cs.is_active = true;
```

### Get notifications for user
```sql
SELECT n.*, 
       u.full_name as sender_name,
       c.name as class_name
FROM notifications n
LEFT JOIN users u ON u.id = n.sender_id
LEFT JOIN classes c ON c.id = n.class_id
WHERE n.recipient_id = auth.uid()
ORDER BY n.created_at DESC
LIMIT 50;
```

### Mark notification as read
```sql
UPDATE notifications 
SET is_read = true 
WHERE id = 'notification-uuid' 
AND recipient_id = auth.uid();
```

### Mark all notifications as read
```sql
UPDATE notifications 
SET is_read = true 
WHERE recipient_id = auth.uid() 
AND is_read = false;
```

## Dashboard Analytics

### Get teacher dashboard stats
```sql
SELECT 
  (SELECT COUNT(*) FROM classes WHERE teacher_id = auth.uid() AND is_active = true) as total_classes,
  (SELECT COUNT(DISTINCT cs.student_id) 
   FROM class_students cs 
   JOIN classes c ON c.id = cs.class_id 
   WHERE c.teacher_id = auth.uid() AND cs.is_active = true) as total_students,
  (SELECT COUNT(*) FROM tests t 
   JOIN classes c ON c.id = t.class_id 
   WHERE c.teacher_id = auth.uid()) as total_tests,
  (SELECT COUNT(*) FROM notifications 
   WHERE sender_id = auth.uid() AND created_at >= CURRENT_DATE - INTERVAL '7 days') as notifications_sent_week;
```

### Get student dashboard stats
```sql
SELECT 
  (SELECT COUNT(*) FROM class_students cs 
   WHERE cs.student_id = auth.uid() AND cs.is_active = true) as enrolled_classes,
  (SELECT COUNT(*) FROM test_results tr 
   WHERE tr.student_id = auth.uid() AND tr.submitted_at IS NOT NULL) as completed_tests,
  (SELECT COUNT(*) FROM attendance a 
   WHERE a.student_id = auth.uid() AND a.date >= CURRENT_DATE - INTERVAL '30 days' AND a.status = 'present') as attendance_this_month,
  (SELECT COUNT(*) FROM notifications 
   WHERE recipient_id = auth.uid() AND is_read = false) as unread_notifications;
```

### Get recent activity for teacher
```sql
(SELECT 'test_submitted' as activity_type, 
        tr.submitted_at as activity_time,
        u.full_name as student_name,
        t.title as test_title,
        c.name as class_name
 FROM test_results tr
 JOIN users u ON u.id = tr.student_id
 JOIN tests t ON t.id = tr.test_id
 JOIN classes c ON c.id = t.class_id
 WHERE c.teacher_id = auth.uid()
 AND tr.submitted_at >= CURRENT_DATE - INTERVAL '7 days')

UNION ALL

(SELECT 'student_enrolled' as activity_type,
        cs.enrolled_at as activity_time,
        u.full_name as student_name,
        null as test_title,
        c.name as class_name
 FROM class_students cs
 JOIN users u ON u.id = cs.student_id
 JOIN classes c ON c.id = cs.class_id
 WHERE c.teacher_id = auth.uid()
 AND cs.enrolled_at >= CURRENT_DATE - INTERVAL '7 days')

ORDER BY activity_time DESC
LIMIT 10;
```

## Utility Functions

### Get class statistics
```sql
SELECT 
  c.name,
  COUNT(DISTINCT cs.student_id) as total_students,
  COUNT(DISTINCT t.id) as total_tests,
  COUNT(DISTINCT r.id) as total_resources,
  AVG(CASE WHEN a.status = 'present' THEN 1.0 ELSE 0.0 END) * 100 as avg_attendance
FROM classes c
LEFT JOIN class_students cs ON cs.class_id = c.id AND cs.is_active = true
LEFT JOIN tests t ON t.class_id = c.id
LEFT JOIN resources r ON r.class_id = c.id
LEFT JOIN attendance a ON a.class_id = c.id AND a.date >= CURRENT_DATE - INTERVAL '30 days'
WHERE c.teacher_id = auth.uid()
GROUP BY c.id, c.name;
```

### Search students
```sql
SELECT * FROM users 
WHERE role = 'student' 
AND (
  full_name ILIKE '%search_term%' 
  OR email ILIKE '%search_term%' 
  OR phone ILIKE '%search_term%'
)
AND EXISTS (
  SELECT 1 FROM users teacher 
  WHERE teacher.id = auth.uid() 
  AND teacher.role = 'teacher'
)
LIMIT 20;
```

### Get upcoming tests for student
```sql
SELECT t.*, c.name as class_name, u.full_name as teacher_name
FROM tests t
JOIN classes c ON c.id = t.class_id
JOIN users u ON u.id = c.teacher_id
JOIN class_students cs ON cs.class_id = c.id
WHERE cs.student_id = auth.uid()
AND cs.is_active = true
AND t.is_published = true
AND t.start_time > now()
AND NOT EXISTS (
  SELECT 1 FROM test_results tr 
  WHERE tr.test_id = t.id 
  AND tr.student_id = auth.uid()
)
ORDER BY t.start_time ASC;
```

## Real-time Subscriptions (for use with Supabase Realtime)

### Subscribe to class updates
```sql
-- Subscribe to changes in classes table for teacher
SELECT * FROM classes WHERE teacher_id = auth.uid();

-- Subscribe to new notifications
SELECT * FROM notifications WHERE recipient_id = auth.uid();

-- Subscribe to test results for teacher
SELECT tr.*, u.full_name as student_name 
FROM test_results tr
JOIN users u ON u.id = tr.student_id
JOIN tests t ON t.id = tr.test_id
JOIN classes c ON c.id = t.class_id
WHERE c.teacher_id = auth.uid();
```

## Data Cleanup Queries

### Remove old notifications (older than 30 days)
```sql
DELETE FROM notifications 
WHERE created_at < CURRENT_DATE - INTERVAL '30 days'
AND is_read = true;
```

### Archive completed tests (older than 6 months)
```sql
UPDATE tests 
SET is_published = false 
WHERE end_time < CURRENT_DATE - INTERVAL '6 months';
```

These queries cover all the major functionality needed for the Tution Ghar app. Remember to:

1. Always use `auth.uid()` to get the current user's ID
2. Test queries with appropriate user roles
3. Use transactions for complex operations
4. Implement proper error handling in your application
5. Use Supabase Realtime for live updates where needed