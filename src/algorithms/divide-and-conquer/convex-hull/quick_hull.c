#include <stdlib.h>

typedef struct { int x, y; } Point;

// Twice the area of the triangle p, q, r.
// Positive when r is on the left of the line from p to q.
int cross(Point p, Point q, Point r) {
    return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
}

int byX(const void *a, const void *b) {
    const Point *p = a, *q = b;
    return p->x != q->x ? p->x - q->x : p->y - q->y;
}

// Adds the corners between p and q. All of s is left of p to q.
void findHull(Point s[], int n, Point p, Point q,
              Point hull[], int *size) {
    if (n == 0) return;                                  //@edge
    Point peak = s[0];
    for (int i = 0; i < n; i++)
        if (cross(p, q, s[i]) > cross(p, q, peak))       //@measure
            peak = s[i];                                 //@measure

    Point *before = malloc(n * sizeof(Point));
    Point *after = malloc(n * sizeof(Point));
    int b = 0, a = 0;
    for (int i = 0; i < n; i++) {
        if (cross(p, peak, s[i]) > 0) before[b++] = s[i];  //@split
        if (cross(peak, q, s[i]) > 0) after[a++] = s[i];   //@split
    }
    findHull(before, b, p, peak, hull, size);            //@before
    hull[(*size)++] = peak;                              //@corner
    findHull(after, a, peak, q, hull, size);             //@after
    free(before);
    free(after);
}

// All points are different, and there are at least two.
// Fills hull and returns how many corners it has.
int quickHull(Point points[], int n, Point hull[]) {
    qsort(points, n, sizeof(Point), byX);                //@sort
    Point p = points[0], q = points[n - 1];              //@ends
    Point *above = malloc(n * sizeof(Point));
    Point *below = malloc(n * sizeof(Point));
    int a = 0, b = 0, size = 0;
    for (int i = 0; i < n; i++) {
        if (cross(p, q, points[i]) > 0) above[a++] = points[i];  //@sides
        if (cross(p, q, points[i]) < 0) below[b++] = points[i];  //@sides
    }
    hull[size++] = p;
    findHull(above, a, p, q, hull, &size);               //@above
    hull[size++] = q;
    findHull(below, b, q, p, hull, &size);               //@below
    free(above);
    free(below);
    return size;                                         //@done
}
