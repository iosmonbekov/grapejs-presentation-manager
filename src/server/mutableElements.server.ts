export type MutableElement = {
  tagName: string; // unique
  data: any; // analog of jsonContent
  html: string;
  css: string;
};

const STORAGE_KEY = 'CUSTOM_GRAPEJS_MUTABLE_ELEMENTS';

class MutableElementsServer {
  private elements: MutableElement[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private hasLocalStorage(): boolean {
    try {
      return typeof window !== 'undefined' && !!window.localStorage;
    } catch {
      return false;
    }
  }

  private saveToStorage(): void {
    if (!this.hasLocalStorage()) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.elements));
    } catch {
      // swallow write errors (quota, privacy mode, etc.)
    }
  }

  private loadFromStorage(): void {
    if (!this.hasLocalStorage()) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) this.elements = parsed;
      }
    } catch {
      // ignore corrupt JSON
    }
  }

  updatePreviewIframeWithinPage = () => {
    const iframes = document.querySelectorAll('.slide-preview iframe'); // backend 
    const mutableElements = this.getMutableElements();

    for (const iframe of iframes) {
      for (const element of mutableElements) {
        iframe.contentWindow.eval(`
    class GlobalHeader extends HTMLElement {
      connectedCallback() {
        this.innerHTML = '${element.html}';
        const style = document.createElement('style');
        style.textContent = "${element.css}";
        this.appendChild(style);
      }
    }
    if (!customElements.get('${element.tagName}')) {
      customElements.define('${element.tagName}', GlobalHeader);
    }
  `);
      }
    }
  };

  updateAllIframesWithinPage = () => {
    const iframes = document.querySelectorAll('.slides-container iframe');
    const mutableElements = this.getMutableElements();

    for (const iframe of iframes) {
      for (const element of mutableElements) {
        iframe.contentWindow.eval(`
    class GlobalHeader extends HTMLElement {
      connectedCallback() {
        this.innerHTML = '${element.html}';
        const style = document.createElement('style');
        style.textContent = "${element.css}";
        this.appendChild(style);
      }
    }
    if (!customElements.get('${element.tagName}')) {
      customElements.define('${element.tagName}', GlobalHeader);
    }
  `);
      }
    }
  };

  defineAllCustomElements = () => {
    const mutableElements = this.getMutableElements();

    for (const element of mutableElements) {
      if (!customElements.get(element.tagName)) {
        class CustomElement extends HTMLElement {
          connectedCallback() {
            this.innerHTML = element.html;
            const style = document.createElement('style');
            style.textContent = element.css;
            this.appendChild(style);
          }
        }
        customElements.define(element.tagName, CustomElement);
      }
    }
  };

  getMutableElements(): MutableElement[] {
    return [...this.elements];
  }

  getMutableElement(tagName: MutableElement['tagName']): MutableElement | null {
    return this.elements.find((el) => el.tagName === tagName) || null;
  }

  appendMutableElement(element: MutableElement): void {
    this.elements.push(element);
    this.saveToStorage();
  }

  editMutableElement(tagName: MutableElement['tagName'], element: MutableElement): void {
    const index = this.elements.findIndex((el) => el.tagName === tagName);
    if (index === -1) return;
    this.elements[index] = element;
    this.saveToStorage();
  }

  removeMutableElement(tagName: MutableElement['tagName']): void {
    const index = this.elements.findIndex((el) => el.tagName === tagName);
    if (index === -1) return;
    this.elements.splice(index, 1);
    this.saveToStorage();
  }

  clearAll(): void {
    this.elements = [];
    this.saveToStorage();
  }
}

export const mutableElementsServer = new MutableElementsServer();
