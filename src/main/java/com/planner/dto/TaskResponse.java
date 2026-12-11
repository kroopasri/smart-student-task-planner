package com.planner.dto;

import com.planner.entity.Priority;
import com.planner.entity.Task;
import com.planner.entity.TaskCategory;
import com.planner.entity.TaskStatus;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class TaskResponse {

    private Long id;
    private String title;
    private String description;
    private String subject;
    private TaskCategory category;
    private LocalDateTime dueDate;
    private Priority priority;
    private TaskStatus status;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private boolean isOverdue;
    private String urgencyBadge;
    private Long hoursRemaining;

    public TaskResponse() {
    }

    public static TaskResponse fromEntity(Task task) {
        TaskResponse res = new TaskResponse();
        res.setId(task.getId());
        res.setTitle(task.getTitle());
        res.setDescription(task.getDescription());
        res.setSubject(task.getSubject());
        res.setCategory(task.getCategory());
        res.setDueDate(task.getDueDate());
        res.setPriority(task.getPriority());
        res.setStatus(task.getStatus());
        res.setCompletedAt(task.getCompletedAt());
        res.setCreatedAt(task.getCreatedAt());
        res.setUpdatedAt(task.getUpdatedAt());

        boolean overdue = task.isOverdue();
        res.setOverdue(overdue);

        LocalDateTime now = LocalDateTime.now();
        if (task.getStatus() == TaskStatus.COMPLETED) {
            res.setUrgencyBadge("Completed");
            res.setHoursRemaining(null);
        } else if (overdue) {
            long hoursPast = Duration.between(task.getDueDate(), now).toHours();
            if (hoursPast < 24) {
                res.setUrgencyBadge("Overdue (" + Math.max(1, hoursPast) + "h ago)");
            } else {
                long daysPast = hoursPast / 24;
                res.setUrgencyBadge("Overdue (" + daysPast + "d ago)");
            }
            res.setHoursRemaining(-hoursPast);
        } else {
            long hoursLeft = Duration.between(now, task.getDueDate()).toHours();
            res.setHoursRemaining(hoursLeft);

            LocalDate taskDate = task.getDueDate().toLocalDate();
            LocalDate today = LocalDate.now();

            if (taskDate.isEqual(today)) {
                if (hoursLeft <= 0) {
                    res.setUrgencyBadge("Due very soon");
                } else {
                    res.setUrgencyBadge("Due today (" + hoursLeft + "h left)");
                }
            } else if (taskDate.isEqual(today.plusDays(1))) {
                res.setUrgencyBadge("Due tomorrow");
            } else if (hoursLeft <= 72) {
                res.setUrgencyBadge("Due in " + (hoursLeft / 24 + 1) + " days");
            } else {
                res.setUrgencyBadge("Upcoming");
            }
        }

        return res;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public TaskCategory getCategory() {
        return category;
    }

    public void setCategory(TaskCategory category) {
        this.category = category;
    }

    public LocalDateTime getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDateTime dueDate) {
        this.dueDate = dueDate;
    }

    public Priority getPriority() {
        return priority;
    }

    public void setPriority(Priority priority) {
        this.priority = priority;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public void setStatus(TaskStatus status) {
        this.status = status;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public boolean isOverdue() {
        return isOverdue;
    }

    public void setOverdue(boolean overdue) {
        isOverdue = overdue;
    }

    public String getUrgencyBadge() {
        return urgencyBadge;
    }

    public void setUrgencyBadge(String urgencyBadge) {
        this.urgencyBadge = urgencyBadge;
    }

    public Long getHoursRemaining() {
        return hoursRemaining;
    }

    public void setHoursRemaining(Long hoursRemaining) {
        this.hoursRemaining = hoursRemaining;
    }
}
