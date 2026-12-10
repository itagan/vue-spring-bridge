package learn.bridge.task;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaskRepository extends JpaRepository<TaskEntity, Long> {

    /** 可选条件在数据库层过滤；keyword 传 "" 表示不过滤（避免各数据库对 null 参数的类型推断差异）。 */
    String FILTER = """
        select t from TaskEntity t
        where (:done is null or t.done = :done)
          and (:priority is null or t.priority = :priority)
          and (:kw = '' or lower(t.title) like lower(concat('%', :kw, '%')))
        """;

    @Query(FILTER + " order by t.id asc")
    List<TaskEntity> search(@Param("done") Boolean done,
                            @Param("priority") TaskPriority priority,
                            @Param("kw") String kw);

    @Query(value = FILTER, countQuery = """
        select count(t) from TaskEntity t
        where (:done is null or t.done = :done)
          and (:priority is null or t.priority = :priority)
          and (:kw = '' or lower(t.title) like lower(concat('%', :kw, '%')))
        """)
    Page<TaskEntity> searchPage(@Param("done") Boolean done,
                                @Param("priority") TaskPriority priority,
                                @Param("kw") String kw,
                                Pageable pageable);

    long countByDone(boolean done);

    @Query("select t.priority, count(t) from TaskEntity t group by t.priority")
    List<Object[]> countGroupByPriority();

    @Query("select distinct t from TaskEntity t left join fetch t.subtasks order by t.id asc")
    List<TaskEntity> findAllWithSubtasks();
}
