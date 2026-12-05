package learn.bridge;

import java.util.List;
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
        return repository.insert(title.strip());
    }
}
