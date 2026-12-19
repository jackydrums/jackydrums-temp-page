/* Jacky Drums — D5 component sheet: shows hover and keyboard focus as fixed states.
   It copies every CSS rule that uses :hover or :focus-visible into a twin rule for the classes
   .is-hover and .is-focus-visible. A part on the sheet with one of these classes then looks exactly
   as it does under the mouse or the keyboard, from the same CSS, so the sheet cannot drift from the pages.
   Sheet only: the pages never load this file. */
(function () {
  'use strict';
  var MAP = [[/:hover\b/g, '.is-hover'], [/:focus-visible\b/g, '.is-focus-visible']];
  var made = 0;

  /* Split a selector list at the commas that are not inside ( ) or [ ] */
  function split(list) {
    var parts = [], depth = 0, cur = '';
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c === '(' || c === '[') depth++;
      if (c === ')' || c === ']') depth--;
      if (c === ',' && depth === 0) { parts.push(cur.trim()); cur = ''; } else { cur += c; }
    }
    parts.push(cur.trim());
    return parts;
  }

  function twin(selectorText) {
    return split(selectorText).map(function (s) {
      var t = s;
      MAP.forEach(function (m) { t = t.replace(m[0], m[1]); });
      return t === s ? null : t;
    }).filter(Boolean).join(', ');
  }

  /* Walk backwards, so a rule inserted after rule i never shifts a rule that is still to come */
  function walk(group) {
    for (var i = group.cssRules.length - 1; i >= 0; i--) {
      var r = group.cssRules[i];
      if (r instanceof CSSStyleRule) {
        var sel = twin(r.selectorText);
        if (sel) { group.insertRule(sel + ' {' + r.style.cssText + '}', i + 1); made++; }
      } else if (r.cssRules && r.insertRule) {
        walk(r);   /* @media, @supports */
      }
    }
  }

  Array.prototype.forEach.call(document.styleSheets, function (sheet) {
    try { walk(sheet); } catch (e) { console.warn('Fixed states: ' + (sheet.href || 'inline') + ': ' + e.message); }
  });
  document.documentElement.dataset.fixedStates = String(made);
})();
