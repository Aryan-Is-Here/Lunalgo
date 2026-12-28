#include <algorithm>
#include <vector>
using namespace std;

struct Point { int x, y; };

// Twice the area of the triangle p, q, r.
// Positive when r is on the left of the line from p to q.
int cross(Point p, Point q, Point r) {
    return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
}

bool byX(Point p, Point q) {
    return p.x < q.x || (p.x == q.x && p.y < q.y);
}

// Adds the corners between p and q. All of s is left of p to q.
void findHull(const vector<Point>& s, Point p, Point q,
              vector<Point>& hull) {
    if (s.empty()) return;                               //@edge
    Point peak = s[0];
    for (Point r : s)
        if (cross(p, q, r) > cross(p, q, peak))          //@measure
            peak = r;                                    //@measure

    vector<Point> before, after;
    for (Point r : s) {
        if (cross(p, peak, r) > 0) before.push_back(r);  //@split
        if (cross(peak, q, r) > 0) after.push_back(r);   //@split
    }
    findHull(before, p, peak, hull);                     //@before
    hull.push_back(peak);                                //@corner
    findHull(after, peak, q, hull);                      //@after
}

// All points are different, and there are at least two.
vector<Point> quickHull(vector<Point> points) {
    sort(points.begin(), points.end(), byX);             //@sort
    Point p = points.front(), q = points.back();         //@ends
    vector<Point> above, below;
    for (Point r : points) {
        if (cross(p, q, r) > 0) above.push_back(r);      //@sides
        if (cross(p, q, r) < 0) below.push_back(r);      //@sides
    }
    vector<Point> hull = {p};
    findHull(above, p, q, hull);                         //@above
    hull.push_back(q);
    findHull(below, q, p, hull);                         //@below
    return hull;                                         //@done
}
