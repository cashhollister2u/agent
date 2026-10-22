// Small right-click menu at the cursor; items are { label, action }
export class ContextMenu {
  constructor(client_x, client_y, items) {
    // Only one menu open at a time
    ContextMenu.current?.close();
    ContextMenu.current = this;

    this.element = document.createElement("div");
    this.element.classList.add("context_menu");

    items.forEach(({ label, action }) => {
      const item = document.createElement("button");
      item.innerText = label;
      item.addEventListener("click", () => {
        this.close();
        action();
      });
      this.element.appendChild(item);
    });

    document.body.appendChild(this.element);
    this.setPosition(client_x, client_y);

    // Clicking anywhere else or pressing Escape closes the menu
    this.onPointerDown = (e) => {
      if (!this.element.contains(e.target)) this.close();
    };
    this.onKeyDown = (e) => {
      if (e.key === "Escape") this.close();
    };
    window.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("keydown", this.onKeyDown);
  }

  setPosition(client_x, client_y) {
    // Keep the menu on screen near the window edges
    const max_x = window.innerWidth - this.element.offsetWidth;
    const max_y = window.innerHeight - this.element.offsetHeight;
    this.element.style.left = `${Math.min(client_x, max_x)}px`;
    this.element.style.top = `${Math.min(client_y, max_y)}px`;
  }

  close() {
    this.element.remove();
    window.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("keydown", this.onKeyDown);
    if (ContextMenu.current === this) ContextMenu.current = null;
  }
}
