package learn.bridge.task;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * Immutable DTOs separating HTTP contracts from JPA persistence entities.
 */
public final class TaskDto {
    private TaskDto() {}

    public record CreateTaskRequest(
        @NotBlank(message = "请输入任务标题")
        @Size(max = 80, message = "标题最多 80 个字符")
        String title,
        TaskPriority priority
    ) {}

    public record UpdateTaskRequest(
        @Size(min = 1, max = 80, message = "标题必须为 1 到 80 个字符")
        String title,
        Boolean done,
        TaskPriority priority,
        Long version
    ) {}

    public record TaskResponse(
        long id,
        String title,
        boolean done,
        TaskPriority priority,
        Instant createdAt,
        long version
    ) {
        public static TaskResponse from(TaskEntity entity) {
            return new TaskResponse(
                entity.getId(),
                entity.getTitle(),
                entity.isDone(),
                entity.getPriority(),
                entity.getCreatedAt(),
                entity.getVersion()
            );
        }
    }

    public record TaskStatsResponse(
        long total,
        long doneCount,
        long openCount,
        Map<TaskPriority, Long> byPriority
    ) {}

    public record TaskWithSubtasks(
        long id,
        String title,
        TaskPriority priority,
        List<String> subtasks
    ) {}

    public record NPlusOneReport(
        String mode,
        int taskCount,
        long sqlCount,
        String summary,
        List<TaskWithSubtasks> tasks
    ) {}
}
