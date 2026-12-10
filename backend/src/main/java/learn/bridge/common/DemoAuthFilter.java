package learn.bridge.common;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Lightweight Bearer Token auth filter for /api/tasks/admin/** so learners can
 * observe 401 (Unauthorized) vs 403 (Forbidden) interception at the Servlet Filter layer.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
public class DemoAuthFilter extends OncePerRequestFilter {

    private static final String BEARER_PREFIX = "Bearer ";
    private static final String ADMIN_TOKEN = "demo-admin-token";
    private static final String USER_TOKEN = "demo-user-token";

    private final ObjectMapper objectMapper;

    public DemoAuthFilter(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/tasks/admin/");
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith(BEARER_PREFIX)) {
            writeError(
                response,
                HttpServletResponse.SC_UNAUTHORIZED,
                "UNAUTHORIZED",
                "缺少有效 Bearer Token，请先携带认证凭据（如 Authorization: Bearer demo-admin-token）"
            );
            return;
        }

        String token = header.substring(BEARER_PREFIX.length()).trim();
        if (ADMIN_TOKEN.equals(token)) {
            request.setAttribute("authUser", "admin");
            request.setAttribute("authRole", "ADMIN");
            filterChain.doFilter(request, response);
            return;
        }

        if (USER_TOKEN.equals(token)) {
            writeError(
                response,
                HttpServletResponse.SC_FORBIDDEN,
                "FORBIDDEN",
                "当前令牌身份为 USER，无权访问管理员审计接口（需要 ADMIN 角色）"
            );
            return;
        }

        writeError(
            response,
            HttpServletResponse.SC_UNAUTHORIZED,
            "UNAUTHORIZED",
            "Bearer Token 无效或已过期，请重新获取有效令牌"
        );
    }

    private void writeError(HttpServletResponse response, int status, String code, String message) throws IOException {
        response.setStatus(status);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getWriter(), ApiResponse.fail(code, message));
    }
}
