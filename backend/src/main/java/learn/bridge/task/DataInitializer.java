package learn.bridge.task;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final TaskRepository repository;

    public DataInitializer(TaskRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) {
            return;
        }
        TaskEntity first = new TaskEntity("对比 JS EventLoop 与 JVM 线程池", TaskPriority.HIGH);
        first.setDone(true);
        repository.save(first);
        repository.save(new TaskEntity("用 TypeScript + Pinia 管理任务状态", TaskPriority.MEDIUM));
        repository.save(new TaskEntity("调试 Spring @Transactional 与 JPA", TaskPriority.LOW));
    }
}
