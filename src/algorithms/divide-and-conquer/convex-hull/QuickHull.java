import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

record Point(int x, int y) {}

class QuickHull {
    // Twice the area of the triangle p, q, r.
    // Positive when r is on the left of the line from p to q.
    static int cross(Point p, Point q, Point r) {
        return (q.x() - p.x()) * (r.y() - p.y())
             - (q.y() - p.y()) * (r.x() - p.x());
    }

    // Adds the corners between p and q. All of s is left of p to q.
    static void findHull(List<Point> s, Point p, Point q,
                         List<Point> hull) {
        if (s.isEmpty()) return;                             //@edge
        Point peak = s.get(0);
        for (Point r : s)
            if (cross(p, q, r) > cross(p, q, peak))          //@measure
                peak = r;                                    //@measure

        List<Point> before = new ArrayList<>();
        List<Point> after = new ArrayList<>();
        for (Point r : s) {
            if (cross(p, peak, r) > 0) before.add(r);        //@split
            if (cross(peak, q, r) > 0) after.add(r);         //@split
        }
        findHull(before, p, peak, hull);                     //@before
        hull.add(peak);                                      //@corner
        findHull(after, peak, q, hull);                      //@after
    }

    // All points are different, and there are at least two.
    static List<Point> quickHull(List<Point> input) {
        List<Point> points = new ArrayList<>(input);
        points.sort(Comparator.comparing(Point::x)           //@sort
                              .thenComparing(Point::y));     //@sort
        Point p = points.get(0);                             //@ends
        Point q = points.get(points.size() - 1);             //@ends
        List<Point> above = new ArrayList<>();
        List<Point> below = new ArrayList<>();
        for (Point r : points) {
            if (cross(p, q, r) > 0) above.add(r);            //@sides
            if (cross(p, q, r) < 0) below.add(r);            //@sides
        }
        List<Point> hull = new ArrayList<>(List.of(p));
        findHull(above, p, q, hull);                         //@above
        hull.add(q);
        findHull(below, q, p, hull);                         //@below
        return hull;                                         //@done
    }
}
