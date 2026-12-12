(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Revolution = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PI = Math.PI;

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function limits(x1, x2) {
    num(x1, 'x1'); num(x2, 'x2');
    if (x1 === x2) throw new Error('الحدين لازم يكونوا مختلفين');
    if (x2 < x1) throw new Error('الحد الأعلى لازم يكون أكبر من الحد الأدنى');
  }

  function simpson(f, x1, x2, steps) {
    if (!Number.isInteger(steps) || steps < 2 || steps % 2 !== 0) {
      throw new Error('عدد الخطوات لازم يكون زوجي وأكبر من صفر');
    }
    var h = (x2 - x1) / steps;
    var s = f(x1) + f(x2);
    for (var i = 1; i < steps; i++) s += f(x1 + i * h) * (i % 2 ? 4 : 2);
    return s * h / 3;
  }

  // y = a x^2 + b x + c turned about the x axis: V = pi * integral of y^2 dx
  function diskQuadratic(a, b, c, x1, x2) {
    num(a, 'a'); num(b, 'b'); num(c, 'c'); limits(x1, x2);
    var y1 = a * x1 * x1 + b * x1 + c, y2 = a * x2 * x2 + b * x2 + c;
    // expanded (a x^2 + b x + c)^2 = a^2 x^4 + 2ab x^3 + (b^2 + 2ac) x^2 + 2bc x + c^2
    function F(x) {
      return a * a * Math.pow(x, 5) / 5 + 2 * a * b * Math.pow(x, 4) / 4 +
        (b * b + 2 * a * c) * Math.pow(x, 3) / 3 + 2 * b * c * x * x / 2 + c * c * x;
    }
    var value = PI * (F(x2) - F(x1));
    var numeric = PI * simpson(function (x) { var y = a * x * x + b * x + c; return y * y; }, x1, x2, 2000);
    return { radius1: y1, radius2: y2, value: value, numeric: numeric, diff: Math.abs(value - numeric) };
  }

  // y = m x + c turned about the x axis: a cone, a frustum or a cylinder
  function frustum(m, c, x1, x2) {
    num(m, 'm'); num(c, 'c'); limits(x1, x2);
    var y1 = m * x1 + c, y2 = m * x2 + c;
    var value = PI / 3 * (x2 - x1) * (y1 * y1 + y1 * y2 + y2 * y2);
    var numeric = PI * simpson(function (x) { var y = m * x + c; return y * y; }, x1, x2, 2000);
    return { radius1: y1, radius2: y2, height: x2 - x1, value: value, numeric: numeric, diff: Math.abs(value - numeric) };
  }

  // y = a x^2 turned about the y axis by shells: V = 2 pi * integral of x y dx
  function shellQuadratic(a, x1, x2) {
    num(a, 'a'); limits(x1, x2);
    if (x1 < 0) throw new Error('طريقة الأصداف هنا محتاجة الحدين موجبين');
    var value = 2 * PI * a * (Math.pow(x2, 4) - Math.pow(x1, 4)) / 4;
    var numeric = 2 * PI * simpson(function (x) { return x * a * x * x; }, x1, x2, 2000);
    return { radius1: x1, radius2: x2, value: value, numeric: numeric, diff: Math.abs(value - numeric) };
  }

  return { simpson: simpson, diskQuadratic: diskQuadratic, frustum: frustum, shellQuadratic: shellQuadratic, PI: PI };
}));
