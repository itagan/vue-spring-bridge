package learn.bridge.common;

import java.util.List;
import org.springframework.data.domain.Page;

/**
 * Explicit pagination DTO instead of leaking Spring's raw PageImpl JSON structure.
 */
public record PageResponse<T>(
    List<T> items,
    int page,
    int size,
    long totalElements,
    int totalPages
) {
    public static <T> PageResponse<T> from(Page<T> springPage) {
        return new PageResponse<>(
            springPage.getContent(),
            springPage.getNumber(),
            springPage.getSize(),
            springPage.getTotalElements(),
            springPage.getTotalPages()
        );
    }
}
