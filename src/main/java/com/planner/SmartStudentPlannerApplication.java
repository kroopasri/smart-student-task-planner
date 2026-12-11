package com.planner;

import com.planner.entity.*;
import com.planner.repository.TaskRepository;
import com.planner.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

@SpringBootApplication
public class SmartStudentPlannerApplication {

    private static final Logger logger = LoggerFactory.getLogger(SmartStudentPlannerApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(SmartStudentPlannerApplication.class, args);
        logger.info("==================================================================");
        logger.info(" Smart Student Task Planner is running!");
        logger.info(" Access Web Application: http://localhost:8080/");
        logger.info(" Default Student Login: student@college.edu | password123");
        logger.info("==================================================================");
    }

    /**
     * Seeds initial demo student account and realistic tasks if database is empty.
     * Ensures instant out-of-the-box readiness for project demonstrations and viva.
     */
    @Bean
    public CommandLineRunner initDemoData(UserRepository userRepository,
                                         TaskRepository taskRepository,
                                         PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.count() == 0) {
                logger.info("Database is empty. Seeding initial demo student and tasks...");

                // 1. Create Demo Student
                User demoStudent = new User();
                demoStudent.setName("Alex Morgan");
                demoStudent.setEmail("student@college.edu");
                demoStudent.setPassword(passwordEncoder.encode("password123"));
                demoStudent.setRole("ROLE_STUDENT");
                demoStudent.setDepartment("Computer Science & Engineering");
                demoStudent.setSemester("Semester 5");
                User savedStudent = userRepository.save(demoStudent);

                LocalDateTime now = LocalDateTime.now();

                // 2. Seed Realistic Academic Tasks
                taskRepository.save(new Task(
                        savedStudent,
                        "Data Structures: Implement AVL Tree Balancing",
                        "Write insertion, rotation, and deletion algorithms in Java with unit tests.",
                        "Data Structures",
                        TaskCategory.ASSIGNMENT,
                        now.plusHours(6),
                        Priority.HIGH,
                        TaskStatus.IN_PROGRESS
                ));

                taskRepository.save(new Task(
                        savedStudent,
                        "Database Systems: Mid-Term Exam Revision",
                        "Review normalization (1NF, 2NF, 3NF, BCNF), B+ tree indexing, and ACID transactions.",
                        "Database Management",
                        TaskCategory.EXAM,
                        now.plusDays(3),
                        Priority.HIGH,
                        TaskStatus.PENDING
                ));

                taskRepository.save(new Task(
                        savedStudent,
                        "Web Tech: Final Capstone Project Architecture",
                        "Design REST API documentation, ER diagrams, and setup Spring Boot with HTML5 frontend.",
                        "Web Technologies",
                        TaskCategory.PROJECT,
                        now.plusDays(5),
                        Priority.MEDIUM,
                        TaskStatus.IN_PROGRESS
                ));

                taskRepository.save(new Task(
                        savedStudent,
                        "Computer Networks: Wireshark Packet Analysis Lab",
                        "Capture and analyze HTTP, DNS, and TCP handshake packets. Submit PDF report with screenshots.",
                        "Computer Networks",
                        TaskCategory.ASSIGNMENT,
                        now.minusDays(1),
                        Priority.HIGH,
                        TaskStatus.PENDING
                ));

                Task completed1 = new Task(
                        savedStudent,
                        "Operating Systems: CPU Scheduling Algorithms Simulation",
                        "Implemented FCFS, SJF, and Round Robin algorithms in C. Verified turnaround time calculations.",
                        "Operating Systems",
                        TaskCategory.ASSIGNMENT,
                        now.minusDays(3),
                        Priority.MEDIUM,
                        TaskStatus.COMPLETED
                );
                completed1.setCompletedAt(now.minusDays(3));
                taskRepository.save(completed1);

                Task completed2 = new Task(
                        savedStudent,
                        "Software Engineering: Agile Sprint Planning & User Stories",
                        "Drafted sprint backlog, acceptance criteria, and user story mapping for team sprint 1.",
                        "Software Engineering",
                        TaskCategory.PROJECT,
                        now.minusDays(2),
                        Priority.LOW,
                        TaskStatus.COMPLETED
                );
                completed2.setCompletedAt(now.minusDays(2));
                taskRepository.save(completed2);

                taskRepository.save(new Task(
                        savedStudent,
                        "Daily Revision: Algorithm Time Complexity Cheat Sheet",
                        "Summarized Big-O notations for sorting, graph traversals, and dynamic programming algorithms.",
                        "Data Structures",
                        TaskCategory.DAILY_SCHEDULE,
                        now.plusDays(1),
                        Priority.LOW,
                        TaskStatus.PENDING
                ));

                taskRepository.save(new Task(
                        savedStudent,
                        "Math for CS: Linear Algebra Matrix Transformations",
                        "Complete exercise problems 4.1 to 4.5 on eigenvalues, eigenvectors, and diagonalization.",
                        "Mathematics",
                        TaskCategory.ASSIGNMENT,
                        now.plusDays(4),
                        Priority.MEDIUM,
                        TaskStatus.PENDING
                ));

                logger.info("Demo student and sample tasks seeded successfully.");
            }
        };
    }
}
