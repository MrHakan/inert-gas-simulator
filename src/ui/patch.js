// Updates a part of the page in place. Panels are redrawn several times a second; what did not change keeps its focus,
// its open or closed state and the click that is just being made.
const last = new WeakMap(), template = document.createElement('template');

/** Same as el.innerHTML = html, with all elements new */
export function replace(el, html) { el.innerHTML = html; last.set(el, html); }

/** Same effect as el.innerHTML = html. data-key marks elements that must not be reused for each other. */
export function patch(el, html) {
  if (last.get(el) === html) return;
  last.set(el, html);
  template.innerHTML = html;
  sync(el, template.content);
}

function sync(old, now) {
  const was = [...old.childNodes], is = [...now.childNodes];
  is.forEach((b, i) => {
    const a = was[i];
    if (!a) old.append(b);
    else if (a.nodeName !== b.nodeName || a.dataset?.key !== b.dataset?.key) a.replaceWith(b);
    else if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; }
    else { attributes(a, b); sync(a, b); }
  });
  was.slice(is.length).forEach(a => a.remove());
}

function attributes(a, b) {
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  if (a === document.activeElement && a.matches(':active, select')) return;      // the trainee is using it
  if (a.nodeName === 'INPUT') { a.checked = b.hasAttribute('checked'); if (b.hasAttribute('value')) a.value = b.getAttribute('value'); }
  if (a.nodeName === 'OPTION') a.selected = b.hasAttribute('selected');
}
