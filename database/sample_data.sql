-- ========================================================
-- Smart Student Task Planner - Sample Data
-- Demo Student:
-- Email: student@college.edu
-- Password: password123
-- ========================================================

USE `smart_student_planner`;

-- 1. Insert Demo Student (Password is 'password123' hashed with BCrypt)
INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `department`, `semester`, `created_at`) 
VALUES (
    1, 
    'Alex Morgan', 
    'student@college.edu', 
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 
    'ROLE_STUDENT', 
    'Computer Science & Engineering', 
    'Semester 5',
    NOW()
) ON DUPLICATE KEY UPDATE `email` = `email`;

-- 2. Insert Sample Tasks for Student #1
-- (A variety of priorities, statuses, categories, and deadlines)
INSERT INTO `tasks` (`id`, `user_id`, `title`, `description`, `subject`, `category`, `due_date`, `priority`, `status`, `completed_at`, `created_at`) VALUES
-- High priority task due today / approaching (triggers smart recommendation)
(1, 1, 'Data Structures: Implement AVL Tree Balancing', 'Write and test insertion, rotation, and deletion in an AVL Tree with unit tests in Java.', 'Data Structures', 'ASSIGNMENT', DATE_ADD(NOW(), INTERVAL 6 HOUR), 'HIGH', 'IN_PROGRESS', NULL, DATE_SUB(NOW(), INTERVAL 2 DAY)),

-- High priority exam due in 3 days
(2, 1, 'Database Systems: Mid-Term Exam Revision', 'Review normalization (1NF, 2NF, 3NF, BCNF), indexing (B+ trees), and SQL transactions (ACID properties).', 'Database Management', 'EXAM', DATE_ADD(NOW(), INTERVAL 3 DAY), 'HIGH', 'PENDING', NULL, DATE_SUB(NOW(), INTERVAL 3 DAY)),

-- Medium priority project milestone
(3, 1, 'Web Tech: Final Capstone Project Architecture', 'Create REST API documentation, ER diagrams, and setup Spring Boot with React frontend.', 'Web Technologies', 'PROJECT', DATE_ADD(NOW(), INTERVAL 5 DAY), 'MEDIUM', 'IN_PROGRESS', NULL, DATE_SUB(NOW(), INTERVAL 4 DAY)),

-- Overdue task to test overdue detection logic
(4, 1, 'Computer Networks: Wireshark Packet Analysis Lab', 'Capture and analyze HTTP, DNS, and TCP handshake packets. Submit PDF report with screenshots.', 'Computer Networks', 'ASSIGNMENT', DATE_SUB(NOW(), INTERVAL 1 DAY), 'HIGH', 'PENDING', NULL, DATE_SUB(NOW(), INTERVAL 5 DAY)),

-- Completed tasks to demonstrate productivity chart & progress
(5, 1, 'Operating Systems: CPU Scheduling Algorithms Simulation', 'Implemented FCFS, SJF, and Round Robin algorithms in C. Verified turnaround time calculations.', 'Operating Systems', 'ASSIGNMENT', DATE_SUB(NOW(), INTERVAL 3 DAY), 'MEDIUM', 'COMPLETED', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),

(6, 1, 'Software Engineering: Agile Sprint Planning & User Stories', 'Drafted backlog, acceptance criteria, and user story mapping for team sprint 1.', 'Software Engineering', 'PROJECT', DATE_SUB(NOW(), INTERVAL 2 DAY), 'LOW', 'COMPLETED', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY)),

(7, 1, 'Daily Revision: Algorithm Time Complexity Cheat Sheet', 'Summarized Big-O notations for sorting, graph traversals, and dynamic programming algorithms.', 'Data Structures', 'DAILY_SCHEDULE', DATE_ADD(NOW(), INTERVAL 1 DAY), 'LOW', 'PENDING', NULL, DATE_SUB(NOW(), INTERVAL 1 DAY)),

(8, 1, 'Math for CS: Linear Algebra Matrix Transformations', 'Complete exercise problems 4.1 to 4.5 on eigenvalues and eigenvectors.', 'Mathematics', 'ASSIGNMENT', DATE_ADD(NOW(), INTERVAL 4 DAY), 'MEDIUM', 'PENDING', NULL, NOW());
