package learn.bridge;

import java.util.List;
import learn.bridge.util.Titles;
import org.springframework.stereotype.Service;

@Service
class TaskService {
    private final TaskRepository repository;

    TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    List<Task> list() {
        return repository.findAll();
    }

    Task create(String title) {
        return repository.insert(Titles.cleanTitle(title));
    }

    Task update(long id, String title, Boolean done) {
        return repository.update(id, title == null ? null : Titles.cleanTitle(title), done);
    }

    boolean delete(long id) {
        return repository.delete(id);
    }
}
