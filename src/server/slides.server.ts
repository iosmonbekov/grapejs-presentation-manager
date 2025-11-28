export type Slide = {
  id: string;
  data: any;
  html: string;
  css: string;
  fullHtml: string;
};

const STORAGE_KEY = 'CUSTOM_GRAPEJS_SLIDES';

class Server {
  private slides: Slide[] = [];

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
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.slides));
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
        if (Array.isArray(parsed)) this.slides = parsed;
      }
    } catch {
      // ignore corrupt JSON
    }
  }

  getSlides(): Slide[] {
    return [...this.slides];
  }

  getSlide(id: Slide['id']): Slide | null {
    return this.slides.find(slide => slide.id === id) || null;
  }

  appendSlide(slide: Slide) {
    this.slides.push(slide);
    this.saveToStorage();
  }

  editSlide(id: Slide['id'], slide: Slide) {
    const index = this.slides.findIndex(s => s.id === id);
    if (index === -1) return;
    this.slides[index] = slide;
    this.saveToStorage();
  }

  removeSlide(id: Slide['id']) {
    const index = this.slides.findIndex(s => s.id === id);
    if (index === -1) return;
    this.slides.splice(index, 1);
    this.saveToStorage();
  }

  clearAll() {
    this.slides = [];
    this.saveToStorage();
  }
}

export const slidesServer = new Server();
