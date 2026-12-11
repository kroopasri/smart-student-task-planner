package com.planner.controller;

import com.planner.dto.ApiResponse;
import com.planner.dto.DashboardStatsResponse;
import com.planner.entity.User;
import com.planner.service.AuthService;
import com.planner.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final AuthService authService;

    public DashboardController(DashboardService dashboardService, AuthService authService) {
        this.dashboardService = dashboardService;
        this.authService = authService;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats() {
        User user = authService.getCurrentAuthenticatedUser();
        DashboardStatsResponse stats = dashboardService.getDashboardStats(user);
        return ResponseEntity.ok(ApiResponse.success(stats, "Dashboard statistics retrieved"));
    }
}
