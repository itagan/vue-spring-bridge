package learn.bridge.task;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.json.JsonMapper;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void listTasksIncludesTraceHeadersAndEnvelope() throws Exception {
        mockMvc.perform(get("/api/tasks"))
            .andExpect(status().isOk())
            .andExpect(header().exists("X-Request-Id"))
            .andExpect(header().exists("X-Duration-Ms"))
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data", hasSize(3)));
    }

    @Test
    void createUpdateAndDeleteTaskFlow() throws Exception {
        String createBody = """
            {"title":"  验证 JPA 事务  ","priority":"HIGH"}
            """;

        String response = mockMvc.perform(post("/api/tasks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(createBody))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.title").value("验证 JPA 事务"))
            .andExpect(jsonPath("$.data.priority").value("HIGH"))
            .andExpect(jsonPath("$.data.done").value(false))
            .andExpect(jsonPath("$.data.id", notNullValue()))
            .andReturn()
            .getResponse()
            .getContentAsString();

        // Extract id simply for follow-up PATCH & DELETE
        long id = com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
            .readTree(response).path("data").path("id").asLong();

        mockMvc.perform(patch("/api/tasks/" + id)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"done\":true}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.done").value(true));

        mockMvc.perform(delete("/api/tasks/" + id))
            .andExpect(status().isNoContent());

        mockMvc.perform(delete("/api/tasks/" + id))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.error.code").value("NOT_FOUND"));
    }

    @Test
    void blankTitleReturns400ValidationEnvelope() throws Exception {
        mockMvc.perform(post("/api/tasks")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"   \"}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"))
            .andExpect(jsonPath("$.error.fieldErrors.title").value("请输入任务标题"));
    }

    @Test
    void filterByDoneAndPatchEdgeCases() throws Exception {
        mockMvc.perform(get("/api/tasks?done=true"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data[0].done").value(true));

        mockMvc.perform(get("/api/tasks?keyword=jpa"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data", hasSize(1)));

        mockMvc.perform(get("/api/tasks/page?page=0&size=2"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.items", hasSize(2)))
            .andExpect(jsonPath("$.data.size").value(2))
            .andExpect(jsonPath("$.data.totalElements").value(3))
            .andExpect(jsonPath("$.data.totalPages").value(2));

        mockMvc.perform(patch("/api/tasks/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error.code").value("BAD_REQUEST"));

        mockMvc.perform(patch("/api/tasks/9999")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"done\":true}"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error.code").value("NOT_FOUND"));
    }

    @Test
    void staleVersionReturns409Conflict() throws Exception {
        String createdJson = mockMvc.perform(post("/api/tasks")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"并发锁测试\",\"priority\":\"MEDIUM\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.version").value(0))
            .andReturn()
            .getResponse()
            .getContentAsString();

        long id = com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
            .readTree(createdJson).path("data").path("id").asLong();

        mockMvc.perform(patch("/api/tasks/" + id)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"done\":true,\"version\":0}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.version").value(1));

        mockMvc.perform(patch("/api/tasks/" + id)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"done\":false,\"version\":0}"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.error.code").value("CONFLICT"));

        mockMvc.perform(delete("/api/tasks/" + id))
            .andExpect(status().isNoContent());
    }

    @Test
    void statsAggregationAndPriorityEnumFilter() throws Exception {
        mockMvc.perform(get("/api/tasks/stats"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.total").value(3))
            .andExpect(jsonPath("$.data.byPriority.HIGH").value(1));

        mockMvc.perform(get("/api/tasks?priority=HIGH"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data", hasSize(1)))
            .andExpect(jsonPath("$.data[0].priority").value("HIGH"));

        mockMvc.perform(get("/api/tasks?priority=INVALID"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.error.code").value("BAD_REQUEST"));
    }

    @Test
    void combinedFiltersAndPagedPriority() throws Exception {
        mockMvc.perform(get("/api/tasks?priority=HIGH&done=true&keyword=zzz-none"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data", hasSize(0)));

        mockMvc.perform(get("/api/tasks/page?priority=HIGH&size=5"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.items", hasSize(1)));
    }

    @Test
    void adminAuditRequiresBearerAuthAndAdminRole() throws Exception {
        mockMvc.perform(get("/api/tasks/admin/audit"))
            .andExpect(status().isUnauthorized())
            .andExpect(header().exists("X-Request-Id"))
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.error.code").value("UNAUTHORIZED"));

        mockMvc.perform(get("/api/tasks/admin/audit")
                .header("Authorization", "Bearer demo-user-token"))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.error.code").value("FORBIDDEN"));

        mockMvc.perform(get("/api/tasks/admin/audit")
                .header("Authorization", "Bearer demo-admin-token"))
            .andExpect(status().isOk())
            .andExpect(header().exists("X-Request-Id"))
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.role").value("ADMIN"))
            .andExpect(jsonPath("$.data.totalTasks").value(3));
    }

    @Test
    void statsCachingMissHitAndEvictOnWrite() throws Exception {
        String createdJson = mockMvc.perform(post("/api/tasks")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"验证缓存失效\",\"priority\":\"LOW\"}"))
            .andExpect(status().isCreated())
            .andReturn()
            .getResponse()
            .getContentAsString();

        long id = com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
            .readTree(createdJson).path("data").path("id").asLong();

        mockMvc.perform(get("/api/tasks/stats"))
            .andExpect(status().isOk())
            .andExpect(header().string("X-Cache", "MISS"))
            .andExpect(jsonPath("$.data.total").value(4));

        mockMvc.perform(get("/api/tasks/stats"))
            .andExpect(status().isOk())
            .andExpect(header().string("X-Cache", "HIT"))
            .andExpect(jsonPath("$.data.total").value(4));

        mockMvc.perform(delete("/api/tasks/" + id))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/tasks/stats"))
            .andExpect(status().isOk())
            .andExpect(header().string("X-Cache", "MISS"))
            .andExpect(jsonPath("$.data.total").value(3));
    }

    @Test
    void nPlusOneVsFetchJoinSqlCountComparison() throws Exception {
        mockMvc.perform(get("/api/tasks/n-plus-one?mode=naive"))
            .andExpect(status().isOk())
            .andExpect(header().string("X-Sql-Count", "4"))
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.mode").value("naive"))
            .andExpect(jsonPath("$.data.taskCount").value(3))
            .andExpect(jsonPath("$.data.sqlCount").value(4))
            .andExpect(jsonPath("$.data.tasks", hasSize(3)))
            .andExpect(jsonPath("$.data.tasks[0].subtasks", hasSize(2)));

        mockMvc.perform(get("/api/tasks/n-plus-one?mode=fetch-join"))
            .andExpect(status().isOk())
            .andExpect(header().string("X-Sql-Count", "1"))
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.mode").value("fetch-join"))
            .andExpect(jsonPath("$.data.taskCount").value(3))
            .andExpect(jsonPath("$.data.sqlCount").value(1))
            .andExpect(jsonPath("$.data.tasks", hasSize(3)))
            .andExpect(jsonPath("$.data.tasks[0].subtasks", hasSize(2)));
    }

    @Test
    void concurrentNPlusOneAndFetchJoinRequestsKeepIsolatedSqlCounts() throws Exception {
        int poolSize = 8;
        int totalRequests = 24;
        ExecutorService pool = Executors.newFixedThreadPool(poolSize);
        CountDownLatch ready = new CountDownLatch(poolSize);
        CountDownLatch start = new CountDownLatch(1);
        JsonMapper mapper = JsonMapper.builder().build();

        try {
            List<Future<Void>> futures = new ArrayList<>();
            for (int i = 0; i < totalRequests; i++) {
                final boolean fetchJoin = (i % 2 == 1);
                final String mode = fetchJoin ? "fetch-join" : "naive";
                final boolean gated = (i < poolSize);
                Callable<Void> task = () -> {
                    if (gated) {
                        ready.countDown();
                        if (!start.await(5, TimeUnit.SECONDS)) {
                            throw new IllegalStateException("Concurrent test start latch timed out");
                        }
                    }
                    var result = mockMvc.perform(get("/api/tasks/n-plus-one?mode=" + mode))
                        .andExpect(status().isOk())
                        .andExpect(jsonPath("$.success").value(true))
                        .andReturn();

                    String headerCount = result.getResponse().getHeader("X-Sql-Count");
                    JsonNode data = mapper.readTree(result.getResponse().getContentAsString()).path("data");
                    int taskCount = data.path("taskCount").asInt();
                    long sqlCount = data.path("sqlCount").asLong();
                    long expectedSqlCount = fetchJoin ? 1L : 1L + taskCount;

                    assertEquals(mode, data.path("mode").asText());
                    assertEquals(expectedSqlCount, sqlCount);
                    assertEquals(String.valueOf(expectedSqlCount), headerCount);
                    assertFalse(SqlStatementCounter.hasActiveCounter());
                    return null;
                };
                futures.add(pool.submit(task));
            }

            if (!ready.await(5, TimeUnit.SECONDS)) {
                throw new IllegalStateException("Worker threads did not become ready in time");
            }
            start.countDown();

            for (Future<Void> future : futures) {
                future.get(15, TimeUnit.SECONDS);
            }
        } finally {
            pool.shutdownNow();
            pool.awaitTermination(5, TimeUnit.SECONDS);
        }
    }

    @Test
    void sqlStatementCounterCleansUpAfterExceptionAndThreadReuse() throws Exception {
        ExecutorService singleThread = Executors.newSingleThreadExecutor();
        SqlStatementCounter inspector = new SqlStatementCounter();
        try {
            singleThread.submit(() -> {
                assertThrows(IllegalStateException.class, () -> SqlStatementCounter.count(() -> {
                    inspector.inspect("select 1");
                    inspector.inspect("select 2");
                    throw new IllegalStateException("simulated failure");
                }));
                assertFalse(SqlStatementCounter.hasActiveCounter());
            }).get(5, TimeUnit.SECONDS);

            SqlStatementCounter.CountedResult<String> reused = singleThread.submit(() -> {
                assertFalse(SqlStatementCounter.hasActiveCounter());
                SqlStatementCounter.CountedResult<String> res = SqlStatementCounter.count(() -> {
                    inspector.inspect("select 3");
                    return "ok";
                });
                assertFalse(SqlStatementCounter.hasActiveCounter());
                return res;
            }).get(5, TimeUnit.SECONDS);

            assertEquals("ok", reused.value());
            assertEquals(1L, reused.sqlCount());
        } finally {
            singleThread.shutdownNow();
            singleThread.awaitTermination(5, TimeUnit.SECONDS);
        }
    }
}
