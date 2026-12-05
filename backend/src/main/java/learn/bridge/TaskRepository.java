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

    synchronized Task update(long id, String title, Boolean done) {
        for (int index = 0; index < tasks.size(); index++) {
            var task = tasks.get(index);
            if (task.id() == id) {
                var updated = new Task(id, title == null ? task.title() : title, done == null ? task.done() : done);
                tasks.set(index, updated);
                return updated;
            }
        }
        return null;
    }

    synchronized boolean delete(long id) {
        return tasks.removeIf(task -> task.id() == id);
    }
}
