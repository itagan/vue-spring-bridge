package learn.bridge.task;

import java.util.List;
import learn.bridge.common.ResourceNotFoundException;
import learn.bridge.task.TaskDto.CreateTaskRequest;
import learn.bridge.task.TaskDto.TaskResponse;
import learn.bridge.task.TaskDto.UpdateTaskRequest;
import learn.bridge.util.Titles;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> list(Boolean done, String keyword) {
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
        return entities.stream().map(TaskResponse::from).toList();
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
        return TaskResponse.from(repository.save(entity));
    }

    @Transactional
    public void delete(long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("任务 #" + id + " 不存在");
        }
        repository.deleteById(id);
    }
}
