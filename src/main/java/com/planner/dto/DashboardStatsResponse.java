package com.planner.dto;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class DashboardStatsResponse {

    private long totalTasks;
    private long pendingTasks;
    private long inProgressTasks;
    private long completedTasks;
    private long overdueTasks;
    private long upcomingTasks;
    private int completionPercentage;
    private int todayCompletionPercentage;
    private String studentName;
    private String welcomeGreeting;
    private String motivationalMessage;
    private TaskResponse recommendedTask;
    private String recommendationReason;
    private List<TaskResponse> upcomingDeadlines = new ArrayList<>();
    private List<DayProductivity> weeklyProductivity = new ArrayList<>();
    private Map<String, Long> tasksBySubject;
    private Map<String, Long> tasksByPriority;

    public DashboardStatsResponse() {
    }

    public static class DayProductivity {
        private String day; // "Mon", "Tue", etc.
        private String date; // "2026-10-14"
        private long completed;
        private long due;

        public DayProductivity() {
        }

        public DayProductivity(String day, String date, long completed, long due) {
            this.day = day;
            this.date = date;
            this.completed = completed;
            this.due = due;
        }

        public String getDay() {
            return day;
        }

        public void setDay(String day) {
            this.day = day;
        }

        public String getDate() {
            return date;
        }

        public void setDate(String date) {
            this.date = date;
        }

        public long getCompleted() {
            return completed;
        }

        public void setCompleted(long completed) {
            this.completed = completed;
        }

        public long getDue() {
            return due;
        }

        public void setDue(long due) {
            this.due = due;
        }
    }

    // Getters and Setters
    public long getTotalTasks() {
        return totalTasks;
    }

    public void setTotalTasks(long totalTasks) {
        this.totalTasks = totalTasks;
    }

    public long getPendingTasks() {
        return pendingTasks;
    }

    public void setPendingTasks(long pendingTasks) {
        this.pendingTasks = pendingTasks;
    }

    public long getInProgressTasks() {
        return inProgressTasks;
    }

    public void setInProgressTasks(long inProgressTasks) {
        this.inProgressTasks = inProgressTasks;
    }

    public long getCompletedTasks() {
        return completedTasks;
    }

    public void setCompletedTasks(long completedTasks) {
        this.completedTasks = completedTasks;
    }

    public long getOverdueTasks() {
        return overdueTasks;
    }

    public void setOverdueTasks(long overdueTasks) {
        this.overdueTasks = overdueTasks;
    }

    public long getUpcomingTasks() {
        return upcomingTasks;
    }

    public void setUpcomingTasks(long upcomingTasks) {
        this.upcomingTasks = upcomingTasks;
    }

    public int getCompletionPercentage() {
        return completionPercentage;
    }

    public void setCompletionPercentage(int completionPercentage) {
        this.completionPercentage = completionPercentage;
    }

    public int getTodayCompletionPercentage() {
        return todayCompletionPercentage;
    }

    public void setTodayCompletionPercentage(int todayCompletionPercentage) {
        this.todayCompletionPercentage = todayCompletionPercentage;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getWelcomeGreeting() {
        return welcomeGreeting;
    }

    public void setWelcomeGreeting(String welcomeGreeting) {
        this.welcomeGreeting = welcomeGreeting;
    }

    public String getMotivationalMessage() {
        return motivationalMessage;
    }

    public void setMotivationalMessage(String motivationalMessage) {
        this.motivationalMessage = motivationalMessage;
    }

    public TaskResponse getRecommendedTask() {
        return recommendedTask;
    }

    public void setRecommendedTask(TaskResponse recommendedTask) {
        this.recommendedTask = recommendedTask;
    }

    public String getRecommendationReason() {
        return recommendationReason;
    }

    public void setRecommendationReason(String recommendationReason) {
        this.recommendationReason = recommendationReason;
    }

    public List<TaskResponse> getUpcomingDeadlines() {
        return upcomingDeadlines;
    }

    public void setUpcomingDeadlines(List<TaskResponse> upcomingDeadlines) {
        this.upcomingDeadlines = upcomingDeadlines;
    }

    public List<DayProductivity> getWeeklyProductivity() {
        return weeklyProductivity;
    }

    public void setWeeklyProductivity(List<DayProductivity> weeklyProductivity) {
        this.weeklyProductivity = weeklyProductivity;
    }

    public Map<String, Long> getTasksBySubject() {
        return tasksBySubject;
    }

    public void setTasksBySubject(Map<String, Long> tasksBySubject) {
        this.tasksBySubject = tasksBySubject;
    }

    public Map<String, Long> getTasksByPriority() {
        return tasksByPriority;
    }

    public void setTasksByPriority(Map<String, Long> tasksByPriority) {
        this.tasksByPriority = tasksByPriority;
    }
}
