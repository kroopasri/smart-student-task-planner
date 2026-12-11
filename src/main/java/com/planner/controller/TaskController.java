package com.planner.controller;

import com.planner.dto.ApiResponse;
import com.planner.dto.TaskRequest;
import com.planner.dto.TaskResponse;
import com.planner.entity.*;
import com.planner.service.AuthService;
import com.planner.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;
    private final AuthService authService;

    public TaskController(TaskService taskService, AuthService authService) {
        this.taskService = taskService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TaskResponse>>> getTasks(
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) TaskCategory category,
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        List<TaskResponse> tasks = taskService.getTasks(
                user.getId(), status, priority, category, subject, search, sortBy, sortDir
        );
        return ResponseEntity.ok(ApiResponse.success(tasks, "Tasks retrieved successfully"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskResponse>> getTaskById(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        TaskResponse task = taskService.getTaskById(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success(task));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TaskResponse>> createTask(@Valid @RequestBody TaskRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        TaskResponse task = taskService.createTask(request, user);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(task, "Task created successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskResponse>> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskRequest request
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        TaskResponse task = taskService.updateTask(id, request, user.getId());
        return ResponseEntity.ok(ApiResponse.success(task, "Task updated successfully"));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<TaskResponse>> updateTaskStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> statusBody
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        String statusStr = statusBody.get("status");
        if (statusStr == null || statusStr.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Status field is required"));
        }

        TaskStatus status;
        try {
            status = TaskStatus.valueOf(statusStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Invalid status value: " + statusStr));
        }

        TaskResponse task = taskService.updateTaskStatus(id, status, user.getId());
        return ResponseEntity.ok(ApiResponse.success(task, "Task status updated successfully"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTask(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        taskService.deleteTask(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "Task deleted successfully"));
    }

    @GetMapping("/subjects")
    public ResponseEntity<ApiResponse<List<String>>> getSubjects() {
        User user = authService.getCurrentAuthenticatedUser();
        List<String> subjects = taskService.getDistinctSubjects(user.getId());
        return ResponseEntity.ok(ApiResponse.success(subjects));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<ApiResponse<List<TaskResponse>>> getUpcomingTasks(
            @RequestParam(defaultValue = "5") int limit
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        List<TaskResponse> tasks = taskService.getUpcomingDeadlines(user.getId(), limit);
        return ResponseEntity.ok(ApiResponse.success(tasks));
    }

    @GetMapping("/smart-recommendation")
    public ResponseEntity<ApiResponse<TaskService.RecommendationResult>> getSmartRecommendation() {
        User user = authService.getCurrentAuthenticatedUser();
        TaskService.RecommendationResult recommendation = taskService.getSmartRecommendation(user.getId());
        return ResponseEntity.ok(ApiResponse.success(recommendation));
    }
}
