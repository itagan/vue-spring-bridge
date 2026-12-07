package learn.bridge.task;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import learn.bridge.common.PageResponse;
import learn.bridge.common.ResourceNotFoundException;
import learn.bridge.task.TaskDto.CreateTaskRequest;
import learn.bridge.task.TaskDto.TaskResponse;
import learn.bridge.task.TaskDto.TaskStatsResponse;
import learn.bridge.task.TaskDto.UpdateTaskRequest;
import learn.bridge.util.Titles;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> list(Boolean done, TaskPriority priority, String keyword) {
        String kw = keyword == null ? "" : keyword.strip();
        List<TaskEntity> entities;
        if (done == null && kw.isEmpty()) {
            entities = repository.findAllByOrderByIdAsc();
        } else if (done != null && kw.isEmpty()) {
            entities = repository.findByDoneOrderByIdAsc(done);
        } else if (done == null) {
            entities = repository.findByTitleContainingIgnoreCaseOrderByIdAsc(kw);
        } else {
            entities = repository.findByDoneAndTitleContainingIgnoreCaseOrderByIdAsc(done, kw);
        }
        return entities.stream()
            .filter(e -> priority == null || e.getPriority() == priority)
            .map(TaskResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public TaskStatsResponse stats() {
        List<TaskEntity> all = repository.findAll();
        long doneCount = all.stream().filter(TaskEntity::isDone).count();
        Map<TaskPriority, Long> byPriority = new EnumMap<>(TaskPriority.class);
        for (TaskPriority p : TaskPriority.values()) {
            byPriority.put(p, 0L);
        }
        all.stream()
            .collect(Collectors.groupingBy(TaskEntity::getPriority, Collectors.counting()))
            .forEach(byPriority::put);
        return new TaskStatsResponse(all.size(), doneCount, all.size() - doneCount, Map.copyOf(byPriority));
    }

    @Transactional(readOnly = true)
    public PageResponse<TaskResponse> listPage(Boolean done, String keyword, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 50);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by("id").ascending());
        String kw = keyword == null ? "" : keyword.strip();
        Page<TaskEntity> entityPage;
        if (done == null && kw.isEmpty()) {
            entityPage = repository.findAll(pageable);
        } else if (done != null && kw.isEmpty()) {
            entityPage = repository.findByDone(done, pageable);
        } else if (done == null) {
            entityPage = repository.findByTitleContainingIgnoreCase(kw, pageable);
        } else {
            entityPage = repository.findByDoneAndTitleContainingIgnoreCase(done, kw, pageable);
        }
        return PageResponse.from(entityPage.map(TaskResponse::from));
    }

    @Transactional
    public TaskResponse create(CreateTaskRequest input) {
        String cleaned = Titles.cleanTitle(input.title());
        if (cleaned.isEmpty()) {
            throw new IllegalArgumentException("请输入任务标题");
        }
        TaskEntity entity = new TaskEntity(cleaned, input.priority());
        return TaskResponse.from(repository.save(entity));
    }

    @Transactional
    public TaskResponse update(long id, UpdateTaskRequest input) {
        if (input.title() == null && input.done() == null && input.priority() == null) {
            throw new IllegalArgumentException("请至少提供 title、done 或 priority 之一");
        }
        TaskEntity entity = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("任务 #" + id + " 不存在"));

        if (input.version() != null && !Objects.equals(entity.getVersion(), input.version())) {
            throw new ObjectOptimisticLockingFailureException(TaskEntity.class, id);
        }

        if (input.title() != null) {
            String cleaned = Titles.cleanTitle(input.title());
            if (cleaned.isEmpty()) {
                throw new IllegalArgumentException("标题不能为空白");
            }
            entity.setTitle(cleaned);
        }
        if (input.done() != null) {
            entity.setDone(input.done());
        }
        if (input.priority() != null) {
            entity.setPriority(input.priority());
        }
        return TaskResponse.from(repository.saveAndFlush(entity));
    }

    @Transactional
    public void delete(long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("任务 #" + id + " 不存在");
        }
        repository.deleteById(id);
    }
}
