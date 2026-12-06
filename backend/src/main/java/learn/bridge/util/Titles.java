package learn.bridge.util;

/** Text helpers that do not depend on Spring or persistence. */
public final class Titles {
    private Titles() {}

    public static String cleanTitle(String title) {
        return title.strip();
    }
}
