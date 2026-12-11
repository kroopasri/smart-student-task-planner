package com.planner.service;

import com.planner.dto.DashboardStatsResponse;
import com.planner.dto.TaskResponse;
import com.planner.entity.Task;
import com.planner.entity.TaskStatus;
import com.planner.entity.User;
import com.planner.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final TaskRepository taskRepository;
    private final TaskService taskService;

    public DashboardService(TaskRepository taskRepository, TaskService taskService) {
        this.taskRepository = taskRepository;
        this.taskService = taskService;
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats(User user) {
        Long userId = user.getId();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime soon = now.plusDays(7);

        long totalTasks = taskRepository.countByUserId(userId);
        long pendingTasks = taskRepository.countByUserIdAndStatus(userId, TaskStatus.PENDING);
        long inProgressTasks = taskRepository.countByUserIdAndStatus(userId, TaskStatus.IN_PROGRESS);
        long completedTasks = taskRepository.countByUserIdAndStatus(userId, TaskStatus.COMPLETED);
        long overdueTasks = taskRepository.countOverdueTasks(userId, now);
        long upcomingTasks = taskRepository.countUpcomingTasks(userId, now, soon);

        int completionPercentage = totalTasks == 0 ? 0 : (int) Math.round(((double) completedTasks / totalTasks) * 100);

        // Calculate today's progress
        LocalDate today = LocalDate.now();
        List<Task> allUserTasks = taskRepository.findByUserId(userId);

        long completedToday = allUserTasks.stream()
                .filter(t -> t.getCompletedAt() != null && t.getCompletedAt().toLocalDate().isEqual(today))
                .count();

        long dueOrActiveToday = allUserTasks.stream()
                .filter(t -> (t.getDueDate() != null && t.getDueDate().toLocalDate().isEqual(today))
                        || (t.getCompletedAt() != null && t.getCompletedAt().toLocalDate().isEqual(today)))
                .count();

        int todayPercentage = dueOrActiveToday == 0
                ? (completedTasks > 0 ? 100 : 0)
                : (int) Math.round(((double) completedToday / dueOrActiveToday) * 100);

        // Time of day greeting
        int hour = now.getHour();
        String greeting;
        if (hour < 12) {
            greeting = "Good morning";
        } else if (hour < 17) {
            greeting = "Good afternoon";
        } else {
            greeting = "Good evening";
        }

        // Motivational Message
        String motivationalMessage;
        if (totalTasks == 0) {
            motivationalMessage = "Welcome to Smart Student Planner! Add your first coursework to get organized.";
        } else if (overdueTasks > 0) {
            motivationalMessage = "⚠️ You have " + overdueTasks + " overdue item" + (overdueTasks > 1 ? "s" : "") + ". Tackle the most critical task today to stay on top of your semester!";
        } else if (completionPercentage == 100) {
            motivationalMessage = "🌟 Outstanding job! You've completed 100% of your tasks. Enjoy your study-life balance!";
        } else if (completionPercentage >= 75) {
            motivationalMessage = "🚀 Great momentum! You are crushing your academic goals. Finish strong!";
        } else if (completionPercentage >= 50) {
            motivationalMessage = "💪 You're more than halfway through your active tasks. Keep up the steady work!";
        } else if (completionPercentage >= 25) {
            motivationalMessage = "🌱 Solid start! Consistent daily study sessions lead to great semester grades.";
        } else {
            motivationalMessage = "🎯 Ready to be productive? Check your smart recommendations and take on your next assignment.";
        }

        // Smart Recommendation
        TaskService.RecommendationResult recResult = taskService.getSmartRecommendation(userId);

        // Upcoming Deadlines (Limit to 5)
        List<TaskResponse> upcomingDeadlines = taskService.getUpcomingDeadlines(userId, 5);

        // Weekly Productivity (Past 7 Days)
        List<DashboardStatsResponse.DayProductivity> weeklyProductivity = new ArrayList<>();
        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            String dayLabel = date.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            String dateStr = date.format(dateFormatter);

            long comp = allUserTasks.stream()
                    .filter(t -> t.getCompletedAt() != null && t.getCompletedAt().toLocalDate().isEqual(date))
                    .count();

            long due = allUserTasks.stream()
                    .filter(t -> t.getDueDate() != null && t.getDueDate().toLocalDate().isEqual(date))
                    .count();

            weeklyProductivity.add(new DashboardStatsResponse.DayProductivity(dayLabel, dateStr, comp, due));
        }

        // Breakdown by Subject
        Map<String, Long> tasksBySubject = allUserTasks.stream()
                .collect(Collectors.groupingBy(Task::getSubject, Collectors.counting()));

        // Breakdown by Priority
        Map<String, Long> tasksByPriority = allUserTasks.stream()
                .collect(Collectors.groupingBy(t -> t.getPriority().name(), Collectors.counting()));

        DashboardStatsResponse response = new DashboardStatsResponse();
        response.setTotalTasks(totalTasks);
        response.setPendingTasks(pendingTasks);
        response.setInProgressTasks(inProgressTasks);
        response.setCompletedTasks(completedTasks);
        response.setOverdueTasks(overdueTasks);
        response.setUpcomingTasks(upcomingTasks);
        response.setCompletionPercentage(completionPercentage);
        response.setTodayCompletionPercentage(todayPercentage);
        response.setStudentName(user.getName());
        response.setWelcomeGreeting(greeting + ", " + user.getName().split(" ")[0] + "!");
        response.setMotivationalMessage(motivationalMessage);
        response.setRecommendedTask(recResult.getTask());
        response.setRecommendationReason(recResult.getReason());
        response.setUpcomingDeadlines(upcomingDeadlines);
        response.setWeeklyProductivity(weeklyProductivity);
        response.setTasksBySubject(tasksBySubject);
        response.setTasksByPriority(tasksByPriority);

        return response;
    }
}
