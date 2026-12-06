package learn.bridge.task;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<TaskEntity, Long> {
    List<TaskEntity> findAllByOrderByIdAsc();
    List<TaskEntity> findByDoneOrderByIdAsc(boolean done);
}
