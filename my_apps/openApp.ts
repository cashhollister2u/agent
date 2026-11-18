// Opens `element` in its own window.
// The element is moved (not copied), so its event listeners and the components
// driving it keep working. That code still runs in *this* window though, so
// closing the window that called openApp stops the app.
export function openApp(element: HTMLElement, title = "App", width = 800, height = 600): Window | null {
  // A blank window is same-origin with this page, so we can edit its DOM directly
  const win = window.open("", "_blank", `width=${width},height=${height}`);
  if (!win) return null;
  const doc = win.document;
  doc.title = title;

  // Bring over this page's stylesheets (link.href is already an absolute URL)
  document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]').forEach((link) => {
    const copy = doc.createElement("link");
    copy.rel = "stylesheet";
    copy.href = link.href;
    doc.head.appendChild(copy);
  });
  document.querySelectorAll("style").forEach((style) => doc.head.appendChild(doc.importNode(style, true)));

  // Same container as my_apps/index.html, so grid placement still works
  const root = doc.createElement("main");
  root.id = "application";
  root.className = "grid";
  doc.body.appendChild(root);
  root.appendChild(element); // moves the element out of this page

  return win;
}
