package com.planner.repository;

import com.planner.entity.Priority;
import com.planner.entity.Task;
import com.planner.entity.TaskCategory;
import com.planner.entity.TaskStatus;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByUserId(Long userId);

    List<Task> findByUserId(Long userId, Sort sort);

    Optional<Task> findByIdAndUserId(Long id, Long userId);

    boolean existsByIdAndUserId(Long id, Long userId);

    void deleteByIdAndUserId(Long id, Long userId);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, TaskStatus status);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.user.id = :userId AND t.status != com.planner.entity.TaskStatus.COMPLETED AND t.dueDate < :now")
    long countOverdueTasks(@Param("userId") Long userId, @Param("now") LocalDateTime now);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.user.id = :userId AND t.status != com.planner.entity.TaskStatus.COMPLETED AND t.dueDate >= :now AND t.dueDate <= :soon")
    long countUpcomingTasks(@Param("userId") Long userId, @Param("now") LocalDateTime now, @Param("soon") LocalDateTime soon);

    @Query("SELECT DISTINCT t.subject FROM Task t WHERE t.user.id = :userId ORDER BY t.subject ASC")
    List<String> findDistinctSubjectsByUserId(@Param("userId") Long userId);

    @Query("SELECT t FROM Task t WHERE t.user.id = :userId " +
           "AND (:status IS NULL OR t.status = :status) " +
           "AND (:priority IS NULL OR t.priority = :priority) " +
           "AND (:category IS NULL OR t.category = :category) " +
           "AND (:subject IS NULL OR LOWER(t.subject) = LOWER(:subject)) " +
           "AND (:search IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.subject) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    List<Task> findTasksWithFilters(
            @Param("userId") Long userId,
            @Param("status") TaskStatus status,
            @Param("priority") Priority priority,
            @Param("category") TaskCategory category,
            @Param("subject") String subject,
            @Param("search") String search,
            Sort sort
    );

    @Query("SELECT t FROM Task t WHERE t.user.id = :userId AND t.status != com.planner.entity.TaskStatus.COMPLETED ORDER BY t.dueDate ASC")
    List<Task> findPendingTasksOrderByDueDate(@Param("userId") Long userId);

    @Query("SELECT t FROM Task t WHERE t.user.id = :userId AND t.dueDate BETWEEN :startDate AND :endDate ORDER BY t.dueDate ASC")
    List<Task> findTasksBetweenDates(
            @Param("userId") Long userId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );
}
