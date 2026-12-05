package learn.bridge;

import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Repository;

@Repository
class TaskRepository {
    private final List<Task> tasks = new ArrayList<>(List.of(
        new Task(1, "阅读新增任务教程", true)
    ));
    private long nextId = 2;

    synchronized List<Task> findAll() {
        return List.copyOf(tasks);
    }

    synchronized Task insert(String title) {
        var task = new Task(nextId++, title, false);
        tasks.add(task);
        return task;
    }
}
