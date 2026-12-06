package learn.bridge.task;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<TaskEntity, Long> {
    List<TaskEntity> findAllByOrderByIdAsc();
    List<TaskEntity> findByDoneOrderByIdAsc(boolean done);
    List<TaskEntity> findByTitleContainingIgnoreCaseOrderByIdAsc(String keyword);
    List<TaskEntity> findByDoneAndTitleContainingIgnoreCaseOrderByIdAsc(boolean done, String keyword);

    Page<TaskEntity> findByDone(boolean done, Pageable pageable);
    Page<TaskEntity> findByTitleContainingIgnoreCase(String keyword, Pageable pageable);
    Page<TaskEntity> findByDoneAndTitleContainingIgnoreCase(boolean done, String keyword, Pageable pageable);
}
