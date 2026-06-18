/**
 * Barramento de eventos simples (pub/sub) para desacoplar
 * controllers e views entre si.
 */
(function () {
  class EventBus {
    constructor() {
      this.listeners = new Map();
    }

    on(event, callback) {
      if (!this.listeners.has(event)) {
        this.listeners.set(event, []);
      }
      this.listeners.get(event).push(callback);
    }

    off(event, callback) {
      if (!this.listeners.has(event)) return;
      const filtered = this.listeners.get(event).filter((cb) => cb !== callback);
      this.listeners.set(event, filtered);
    }

    emit(event, payload) {
      if (!this.listeners.has(event)) return;
      this.listeners.get(event).forEach((cb) => cb(payload));
    }
  }

  const eventBus = new EventBus();

  window.EventBus = EventBus;
  window.eventBus = eventBus;
})();
