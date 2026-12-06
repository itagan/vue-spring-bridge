package learn.bridge.common;

import java.time.Instant;
import java.util.Map;

/**
 * Unified API envelope returned by all endpoints so the frontend
 * can handle success data and structured errors consistently.
 */
public record ApiResponse<T>(
    boolean success,
    T data,
    ApiError error,
    Instant timestamp
) {
    public record ApiError(
        String code,
        String message,
        Map<String, String> fieldErrors
    ) {}

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, null, Instant.now());
    }

    public static ApiResponse<Void> fail(String code, String message) {
        return fail(code, message, Map.of());
    }

    public static ApiResponse<Void> fail(String code, String message, Map<String, String> fieldErrors) {
        return new ApiResponse<>(false, null, new ApiError(code, message, fieldErrors), Instant.now());
    }
}
