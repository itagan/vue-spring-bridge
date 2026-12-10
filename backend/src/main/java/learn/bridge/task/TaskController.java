package learn.bridge.task;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import learn.bridge.common.ApiResponse;
import learn.bridge.common.PageResponse;
import learn.bridge.task.TaskDto.CreateTaskRequest;
import learn.bridge.task.TaskDto.NPlusOneReport;
import learn.bridge.task.TaskDto.TaskResponse;
import learn.bridge.task.TaskDto.TaskStatsResponse;
import learn.bridge.task.TaskDto.UpdateTaskRequest;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService service;
    private final CacheManager cacheManager;

    public TaskController(TaskService service, CacheManager cacheManager) {
        this.service = service;
        this.cacheManager = cacheManager;
    }

    @GetMapping
    public ApiResponse<List<TaskResponse>> list(
        @RequestParam(required = false) Boolean done,
        @RequestParam(required = false) TaskPriority priority,
        @RequestParam(required = false) String keyword
    ) {
        return ApiResponse.ok(service.list(done, priority, keyword));
    }

    @GetMapping("/stats")
    public ApiResponse<TaskStatsResponse> stats(HttpServletResponse response) {
        Cache cache = cacheManager.getCache("taskStats");
        boolean hit = cache != null && cache.get("all") != null;
        response.setHeader("X-Cache", hit ? "HIT" : "MISS");
        return ApiResponse.ok(service.stats());
    }

    @GetMapping("/n-plus-one")
    public ApiResponse<NPlusOneReport> inspectNPlusOne(
        @RequestParam(defaultValue = "naive") String mode,
        HttpServletResponse response
    ) {
        boolean useFetchJoin = "fetch-join".equalsIgnoreCase(mode);
        NPlusOneReport report = service.inspectNPlusOne(useFetchJoin);
        response.setHeader("X-Sql-Count", String.valueOf(report.sqlCount()));
        return ApiResponse.ok(report);
    }

    @GetMapping("/admin/audit")
    public ApiResponse<Map<String, Object>> adminAudit(HttpServletRequest request) {
        Object user = request.getAttribute("authUser");
        Object role = request.getAttribute("authRole");
        return ApiResponse.ok(Map.of(
            "operator", user != null ? user : "admin",
            "role", role != null ? role : "ADMIN",
            "totalTasks", service.stats().total(),
            "checkedAt", Instant.now()
        ));
    }

    @GetMapping("/page")
    public ApiResponse<PageResponse<TaskResponse>> listPage(
        @RequestParam(required = false) Boolean done,
        @RequestParam(required = false) TaskPriority priority,
        @RequestParam(required = false) String keyword,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "3") int size
    ) {
        return ApiResponse.ok(service.listPage(done, priority, keyword, page, size));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TaskResponse> create(@Valid @RequestBody CreateTaskRequest input) {
        return ApiResponse.ok(service.create(input));
    }

    @PatchMapping("/{id}")
    public ApiResponse<TaskResponse> update(
        @PathVariable long id,
        @Valid @RequestBody UpdateTaskRequest input
    ) {
        return ApiResponse.ok(service.update(id, input));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        service.delete(id);
    }
}
