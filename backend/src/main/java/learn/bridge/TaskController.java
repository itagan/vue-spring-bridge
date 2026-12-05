package learn.bridge;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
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

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> invalidTitle(MethodArgumentNotValidException error) {
        var field = error.getBindingResult().getFieldError("title");
        return Map.of("message", field == null ? "请求参数有误" : field.getDefaultMessage());
    }
}
