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
        first.addSubtask("梳理宏任务 / 微任务队列");
        first.addSubtask("对比 Tomcat 线程池模型");
        repository.save(first);

        TaskEntity second = new TaskEntity("用 TypeScript + Pinia 管理任务状态", TaskPriority.MEDIUM);
        second.addSubtask("定义前后端共享 Task 契约");
        second.addSubtask("编写 computed 派生筛选");
        repository.save(second);

        TaskEntity third = new TaskEntity("调试 Spring @Transactional 与 JPA", TaskPriority.LOW);
        third.addSubtask("验证 @Version 乐观锁回滚");
        third.addSubtask("对比 N+1 与 JOIN FETCH 查询");
        repository.save(third);
    }
}
