# Amer Karim · Volume of Revolution

A curve turned about the x axis, a line turned into a cone, a frustum or a cylinder, and a shell about the y axis, each with a numerical integral to check the answer. In Arabic.

**Live:** https://amerkarim996.github.io/Amer-Karim-Volume-of-Revolution/

## What it does

1. **A quadratic about the x axis.** `V = π ∫ y² dx` for `y = a x² + b x + c`, with the square expanded term by term. `y = x²` over 0 to 1 gives `π/5`.
2. **A line about the x axis.** The same integral for `y = m x + c`, which is the cone when the line starts at zero, the frustum when it does not, and the cylinder when `m = 0`. All three come out of one formula, so a student can see they are the same rule.
3. **A shell about the y axis.** `V = 2π ∫ x y dx` for `y = a x²`, the method that turns the same curve round the other axis.

Each card reports the radius at each limit, the volume, a numerical integral of the same integrand, and the difference between them.

Refused in Arabic: two identical limits, a lower limit above the upper one, a negative lower limit in the shell method, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Revolution.frustum(0, 2, 0, 3).value       // 37.6991 (12π, a cylinder)
Revolution.frustum(1, 0, 0, 2).value       // 8.37758 (8π/3, a cone)
Revolution.diskQuadratic(1, 0, 0, 0, 1)    // 0.628319 (π/5)
Revolution.shellQuadratic(1, 0, 1).value   // 1.5708 (π/2)
```

## Tests

```bash
npm test
```

Thirteen tests with the built-in `node:test` runner: the cylinder, the cone and the frustum, `π/5` for `y = x²`, the straight line agreeing whether it goes through the disk formula or the frustum one, the full quadratic keeping every term of the square, the radii at the limits, the two shell cases, every analytic volume against the numerical integral, four refusals with their Arabic messages, the step-count refusal, the library in a bare `vm` context, and the page loading that same library without carrying `π` itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
