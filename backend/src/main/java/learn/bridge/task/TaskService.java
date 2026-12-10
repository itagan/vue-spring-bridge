package learn.bridge.task;

import jakarta.persistence.EntityManagerFactory;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import learn.bridge.common.PageResponse;
import learn.bridge.common.ResourceNotFoundException;
import learn.bridge.task.TaskDto.CreateTaskRequest;
import learn.bridge.task.TaskDto.NPlusOneReport;
import learn.bridge.task.TaskDto.TaskResponse;
import learn.bridge.task.TaskDto.TaskStatsResponse;
import learn.bridge.task.TaskDto.TaskWithSubtasks;
import learn.bridge.task.TaskDto.UpdateTaskRequest;
import learn.bridge.util.Titles;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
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
    private final EntityManagerFactory entityManagerFactory;

    public TaskService(TaskRepository repository, EntityManagerFactory entityManagerFactory) {
        this.repository = repository;
        this.entityManagerFactory = entityManagerFactory;
    }

    private static String normalize(String keyword) {
        return keyword == null ? "" : keyword.strip();
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> list(Boolean done, TaskPriority priority, String keyword) {
        return repository.search(done, priority, normalize(keyword)).stream()
            .map(TaskResponse::from)
            .toList();
    }

    @Cacheable(cacheNames = "taskStats", key = "'all'")
    @Transactional(readOnly = true)
    public TaskStatsResponse stats() {
        long doneCount = repository.countByDone(true);
        long openCount = repository.countByDone(false);
        Map<TaskPriority, Long> byPriority = new EnumMap<>(TaskPriority.class);
        for (TaskPriority p : TaskPriority.values()) {
            byPriority.put(p, 0L);
        }
        for (Object[] row : repository.countGroupByPriority()) {
            byPriority.put((TaskPriority) row[0], (Long) row[1]);
        }
        return new TaskStatsResponse(doneCount + openCount, doneCount, openCount, Map.copyOf(byPriority));
    }

    @Transactional(readOnly = true)
    public PageResponse<TaskResponse> listPage(
        Boolean done, TaskPriority priority, String keyword, int page, int size
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 50);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by("id").ascending());
        Page<TaskEntity> result = repository.searchPage(done, priority, normalize(keyword), pageable);
        return PageResponse.from(result.map(TaskResponse::from));
    }

    @Transactional(readOnly = true)
    public NPlusOneReport inspectNPlusOne(boolean useFetchJoin) {
        SessionFactory sessionFactory = entityManagerFactory.unwrap(SessionFactory.class);
        Statistics stats = sessionFactory.getStatistics();
        stats.setStatisticsEnabled(true);
        stats.clear();

        List<TaskEntity> entities = useFetchJoin
            ? repository.findAllWithSubtasks()
            : repository.findAll(Sort.by("id").ascending());

        List<TaskWithSubtasks> rows = entities.stream()
            .map(t -> new TaskWithSubtasks(
                t.getId(),
                t.getTitle(),
                t.getPriority(),
                t.getSubtasks().stream().map(TaskSubtaskEntity::getTitle).toList()
            ))
            .toList();

        long sqlCount = stats.getPrepareStatementCount();
        String mode = useFetchJoin ? "fetch-join" : "naive";
        String summary = useFetchJoin
            ? "使用 LEFT JOIN FETCH 一次性加载主表与子任务，共执行 " + sqlCount + " 条 SQL"
            : "触发经典 N+1 问题：1 条查任务列表 + " + Math.max(0, sqlCount - 1) + " 条懒加载子任务，共执行 " + sqlCount + " 条 SQL";

        return new NPlusOneReport(mode, rows.size(), sqlCount, summary, rows);
    }

    @CacheEvict(cacheNames = "taskStats", allEntries = true)
    @Transactional
    public TaskResponse create(CreateTaskRequest input) {
        String cleaned = Titles.cleanTitle(input.title());
        if (cleaned.isEmpty()) {
            throw new IllegalArgumentException("请输入任务标题");
        }
        TaskEntity entity = new TaskEntity(cleaned, input.priority());
        return TaskResponse.from(repository.save(entity));
    }

    @CacheEvict(cacheNames = "taskStats", allEntries = true)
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

    @CacheEvict(cacheNames = "taskStats", allEntries = true)
    @Transactional
    public void delete(long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("任务 #" + id + " 不存在");
        }
        repository.deleteById(id);
    }
}
