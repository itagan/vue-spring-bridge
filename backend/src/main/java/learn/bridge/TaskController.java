package learn.bridge;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;
import org.springframework.http.ResponseEntity;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
class TaskController {
    record CreateTask(
        @NotBlank(message = "请输入任务标题")
        @Size(max = 80, message = "标题最多 80 个字符")
        String title
    ) {}

    private final TaskService service;

    TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    List<Task> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Task create(@Valid @RequestBody CreateTask input) {
        return service.create(input.title());
    }

    @PatchMapping("/{id}")
    ResponseEntity<?> update(@PathVariable long id, @RequestBody JsonNode patch) {
        if (!patch.isObject() || patch.isEmpty()
                || patch.size() != (patch.has("title") ? 1 : 0) + (patch.has("done") ? 1 : 0)) {
            return error(HttpStatus.BAD_REQUEST, "请提供 title 或 done");
        }
        var title = patch.get("title");
        var done = patch.get("done");
        if (title != null && (!title.isTextual() || title.asText().isBlank() || title.asText().length() > 80)) {
            return error(HttpStatus.BAD_REQUEST, "标题必须为 1 到 80 个字符");
        }
        if (done != null && !done.isBoolean()) {
            return error(HttpStatus.BAD_REQUEST, "done 必须为布尔值");
        }
        var task = service.update(id, title == null ? null : title.asText(), done == null ? null : done.asBoolean());
        return task == null ? error(HttpStatus.NOT_FOUND, "任务不存在") : ResponseEntity.ok(task);
    }

    @DeleteMapping("/{id}")
    ResponseEntity<?> delete(@PathVariable long id) {
        return service.delete(id) ? ResponseEntity.noContent().build() : error(HttpStatus.NOT_FOUND, "任务不存在");
    }

    private ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("message", message));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> invalidTitle(MethodArgumentNotValidException error) {
        var field = error.getBindingResult().getFieldError("title");
        return Map.of("message", field == null ? "请求参数有误" : field.getDefaultMessage());
    }
}
