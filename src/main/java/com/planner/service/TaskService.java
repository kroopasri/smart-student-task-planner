package com.planner.service;

import com.planner.dto.TaskRequest;
import com.planner.dto.TaskResponse;
import com.planner.entity.*;
import com.planner.exception.ResourceNotFoundException;
import com.planner.repository.TaskRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasks(Long userId, TaskStatus status, Priority priority,
                                      TaskCategory category, String subject, String search,
                                      String sortBy, String sortDir) {

        String validSortBy = "dueDate";
        if (sortBy != null) {
            switch (sortBy.toLowerCase()) {
                case "priority":
                    validSortBy = "priority";
                    break;
                case "createdat":
                case "created":
                    validSortBy = "createdAt";
                    break;
                case "title":
                    validSortBy = "title";
                    break;
                case "status":
                    validSortBy = "status";
                    break;
                default:
                    validSortBy = "dueDate";
            }
        }

        Sort.Direction direction = "desc".equalsIgnoreCase(sortDir) ? Sort.Direction.DESC : Sort.Direction.ASC;
        Sort sort = Sort.by(direction, validSortBy);

        String trimmedSearch = (search != null && !search.trim().isBlank()) ? search.trim() : null;
        String trimmedSubject = (subject != null && !subject.trim().isBlank()) ? subject.trim() : null;

        List<Task> tasks = taskRepository.findTasksWithFilters(
                userId,
                status,
                priority,
                category,
                trimmedSubject,
                trimmedSearch,
                sort
        );

        return tasks.stream()
                .map(TaskResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TaskResponse getTaskById(Long id, Long userId) {
        Task task = taskRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));
        return TaskResponse.fromEntity(task);
    }

    @Transactional
    public TaskResponse createTask(TaskRequest request, User user) {
        Task task = new Task();
        task.setUser(user);
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription() != null ? request.getDescription().trim() : "");
        task.setSubject(request.getSubject().trim());
        task.setCategory(request.getCategory() != null ? request.getCategory() : TaskCategory.ASSIGNMENT);
        task.setDueDate(request.getDueDate());
        task.setPriority(request.getPriority() != null ? request.getPriority() : Priority.MEDIUM);
        task.setStatus(request.getStatus() != null ? request.getStatus() : TaskStatus.PENDING);

        Task savedTask = taskRepository.save(task);
        return TaskResponse.fromEntity(savedTask);
    }

    @Transactional
    public TaskResponse updateTask(Long id, TaskRequest request, Long userId) {
        Task task = taskRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription() != null ? request.getDescription().trim() : "");
        task.setSubject(request.getSubject().trim());
        if (request.getCategory() != null) {
            task.setCategory(request.getCategory());
        }
        task.setDueDate(request.getDueDate());
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }

        Task updatedTask = taskRepository.save(task);
        return TaskResponse.fromEntity(updatedTask);
    }

    @Transactional
    public TaskResponse updateTaskStatus(Long id, TaskStatus status, Long userId) {
        Task task = taskRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));

        task.setStatus(status);
        Task updatedTask = taskRepository.save(task);
        return TaskResponse.fromEntity(updatedTask);
    }

    @Transactional
    public void deleteTask(Long id, Long userId) {
        Task task = taskRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));
        taskRepository.delete(task);
    }

    @Transactional(readOnly = true)
    public List<String> getDistinctSubjects(Long userId) {
        return taskRepository.findDistinctSubjectsByUserId(userId);
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getUpcomingDeadlines(Long userId, int limit) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime nextWeek = now.plusDays(7);

        List<Task> upcoming = taskRepository.findTasksBetweenDates(userId, now, nextWeek);
        return upcoming.stream()
                .filter(t -> t.getStatus() != TaskStatus.COMPLETED)
                .limit(limit)
                .map(TaskResponse::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Smart Rule-Based Recommendation Algorithm:
     * Evaluates uncompleted tasks and scores them based on priority, urgency, and current status.
     * Explainable, fast, and does not require paid external APIs.
     */
    @Transactional(readOnly = true)
    public RecommendationResult getSmartRecommendation(Long userId) {
        List<Task> pendingTasks = taskRepository.findPendingTasksOrderByDueDate(userId);
        if (pendingTasks.isEmpty()) {
            return new RecommendationResult(null, "All caught up! You have no pending tasks. Enjoy your free time or add upcoming coursework.");
        }

        LocalDateTime now = LocalDateTime.now();

        Task bestTask = null;
        int highestScore = Integer.MIN_VALUE;
        String reason = "";

        for (Task task : pendingTasks) {
            int score = 0;

            // 1. Priority scoring
            if (task.getPriority() == Priority.HIGH) {
                score += 50;
            } else if (task.getPriority() == Priority.MEDIUM) {
                score += 30;
            } else {
                score += 10;
            }

            // 2. Deadline proximity scoring
            Duration duration = Duration.between(now, task.getDueDate());
            long hoursUntilDue = duration.toHours();

            if (duration.isNegative()) {
                // Overdue tasks take urgent priority
                score += 70;
            } else if (hoursUntilDue <= 12) {
                score += 55;
            } else if (hoursUntilDue <= 24) {
                score += 40;
            } else if (hoursUntilDue <= 48) {
                score += 25;
            } else if (hoursUntilDue <= 120) {
                score += 10;
            }

            // 3. Momentum boost for In Progress tasks
            if (task.getStatus() == TaskStatus.IN_PROGRESS) {
                score += 15;
            }

            if (score > highestScore) {
                highestScore = score;
                bestTask = task;

                // Formulate explainable reason
                if (duration.isNegative()) {
                    reason = "Critical: This " + task.getPriority().name().toLowerCase() + " priority task is OVERDUE! Complete it first to minimize academic penalties.";
                } else if (hoursUntilDue <= 12) {
                    reason = "Urgent: " + task.getPriority().name() + " priority task due within " + Math.max(1, hoursUntilDue) + " hours. Focus your immediate attention here.";
                } else if (hoursUntilDue <= 24) {
                    reason = "High Impact: Due tomorrow and ranked " + task.getPriority().name() + " priority. Finishing this today will keep you well ahead of your schedule.";
                } else if (task.getStatus() == TaskStatus.IN_PROGRESS) {
                    reason = "In Progress: You have already started this " + task.getPriority().name() + " priority task. Maintaining momentum will lead to quick completion.";
                } else {
                    reason = "Top Priority: Ranked highest among your upcoming assignments based on deadline and priority weight.";
                }
            }
        }

        return new RecommendationResult(
                bestTask != null ? TaskResponse.fromEntity(bestTask) : null,
                reason
        );
    }

    public static class RecommendationResult {
        private final TaskResponse task;
        private final String reason;

        public RecommendationResult(TaskResponse task, String reason) {
            this.task = task;
            this.reason = reason;
        }

        public TaskResponse getTask() {
            return task;
        }

        public String getReason() {
            return reason;
        }
    }
}
