package learn.bridge.task;

import java.util.function.Supplier;
import org.hibernate.resource.jdbc.spi.StatementInspector;

/**
 * Thread-local Hibernate {@link StatementInspector} that counts SQL statements
 * executed within a single scoped call without cross-request interference.
 */
public class SqlStatementCounter implements StatementInspector {

    private static final long serialVersionUID = 1L;

    private static final ThreadLocal<CounterFrame> ACTIVE_FRAME = new ThreadLocal<>();

    public SqlStatementCounter() {}

    @Override
    public String inspect(String sql) {
        CounterFrame frame = ACTIVE_FRAME.get();
        if (frame != null) {
            frame.increment();
        }
        return sql;
    }

    public static <T> CountedResult<T> count(Supplier<T> action) {
        CounterFrame previous = ACTIVE_FRAME.get();
        CounterFrame current = new CounterFrame(previous);
        ACTIVE_FRAME.set(current);
        try {
            T value = action.get();
            return new CountedResult<>(value, current.count);
        } finally {
            if (previous == null) {
                ACTIVE_FRAME.remove();
            } else {
                ACTIVE_FRAME.set(previous);
            }
        }
    }

    static boolean hasActiveCounter() {
        return ACTIVE_FRAME.get() != null;
    }

    public record CountedResult<T>(T value, long sqlCount) {}

    private static final class CounterFrame {
        private final CounterFrame parent;
        private long count;

        private CounterFrame(CounterFrame parent) {
            this.parent = parent;
        }

        private void increment() {
            this.count++;
            if (this.parent != null) {
                this.parent.increment();
            }
        }
    }
}
