/*! Bytic Bootstrap Materialize v6.0.0-alpha.1 | MIT | includes Bootstrap v6.0.0-alpha.2 (MIT) */

// node_modules/bootstrap/js/dist/dom/data.js
var elementMap = /* @__PURE__ */ new Map();
var data_default = {
  set(element, key, instance) {
    if (!elementMap.has(element)) elementMap.set(element, /* @__PURE__ */ new Map());
    elementMap.get(element).set(key, instance);
  },
  get(element, key) {
    if (element && elementMap.has(element)) return elementMap.get(element).get(key) || null;
    return null;
  },
  remove(element, key) {
    if (!elementMap.has(element)) return;
    const instanceMap = elementMap.get(element);
    instanceMap.delete(key);
    if (instanceMap.size === 0) elementMap.delete(element);
  }
};

// node_modules/bootstrap/js/dist/dom/event-handler.js
var namespaceRegex = /[^.]*(?=\..*)\.|.*/;
var stripNameRegex = /\..*/;
var stripUidRegex = /::\d+$/;
var eventRegistry = {};
var uidEvent = 1;
var customEvents = {
  mouseenter: "mouseover",
  mouseleave: "mouseout"
};
var nativeEvents = /* @__PURE__ */ new Set([
  "click",
  "dblclick",
  "mouseup",
  "mousedown",
  "contextmenu",
  "mousewheel",
  "DOMMouseScroll",
  "mouseover",
  "mouseout",
  "mousemove",
  "selectstart",
  "selectend",
  "keydown",
  "keypress",
  "keyup",
  "input",
  "compositionstart",
  "compositionupdate",
  "compositionend",
  "paste",
  "orientationchange",
  "touchstart",
  "touchmove",
  "touchend",
  "touchcancel",
  "pointerdown",
  "pointermove",
  "pointerover",
  "pointerup",
  "pointerleave",
  "pointercancel",
  "gesturestart",
  "gesturechange",
  "gestureend",
  "focus",
  "blur",
  "change",
  "reset",
  "select",
  "submit",
  "focusin",
  "focusout",
  "load",
  "unload",
  "beforeunload",
  "resize",
  "move",
  "DOMContentLoaded",
  "readystatechange",
  "error",
  "abort",
  "scroll",
  "scrollend",
  "hashchange"
]);
function makeEventUid(element, uid) {
  return uid && `${uid}::${uidEvent++}` || element.uidEvent || uidEvent++;
}
function getElementEvents(element) {
  const uid = makeEventUid(element);
  element.uidEvent = uid;
  eventRegistry[uid] = eventRegistry[uid] || {};
  return eventRegistry[uid];
}
function isMouseEventWithinTarget(event) {
  const { delegateTarget, relatedTarget } = event;
  return Boolean(relatedTarget && delegateTarget.contains(relatedTarget));
}
function bootstrapHandler(element, fn, handlerTypeEvent) {
  const isCustomMouseEvent = handlerTypeEvent in customEvents;
  return function handler(event) {
    const bootstrapEvent = hydrateObj(event, { delegateTarget: element });
    if (isCustomMouseEvent && isMouseEventWithinTarget(bootstrapEvent)) return;
    if (handler.oneOff) EventHandler.off(element, handlerTypeEvent, fn);
    return fn.apply(element, [bootstrapEvent]);
  };
}
function bootstrapDelegationHandler(element, selector, fn, handlerTypeEvent) {
  const isCustomMouseEvent = handlerTypeEvent in customEvents;
  return function handler(event) {
    const domElements = element.querySelectorAll(selector);
    for (let { target } = event; target && target !== this; target = target.parentNode) for (const domElement of domElements) {
      if (domElement !== target) continue;
      const bootstrapEvent = hydrateObj(event, { delegateTarget: target });
      if (isCustomMouseEvent && isMouseEventWithinTarget(bootstrapEvent)) return;
      if (handler.oneOff) EventHandler.off(element, handlerTypeEvent, selector, fn);
      return fn.apply(target, [bootstrapEvent]);
    }
  };
}
function findHandler(events, callable, handlerTypeEvent, delegationSelector = null) {
  return Object.values(events).find((event) => event.callable === callable && event.handlerTypeEvent === handlerTypeEvent && event.delegationSelector === delegationSelector);
}
function normalizeParameters(originalTypeEvent, handler, delegationFunction) {
  const isDelegated = typeof handler === "string";
  const callable = isDelegated ? delegationFunction : handler || delegationFunction;
  const baseTypeEvent = originalTypeEvent.replace(stripNameRegex, "");
  let typeEvent = customEvents[baseTypeEvent] || baseTypeEvent;
  if (!nativeEvents.has(typeEvent)) typeEvent = originalTypeEvent;
  const handlerTypeEvent = baseTypeEvent in customEvents ? baseTypeEvent : typeEvent;
  return {
    isDelegated,
    callable,
    typeEvent,
    handlerTypeEvent
  };
}
function addHandler(element, originalTypeEvent, handler, delegationFunction, oneOff) {
  if (typeof originalTypeEvent !== "string" || !element) return;
  const { isDelegated, callable, typeEvent, handlerTypeEvent } = normalizeParameters(originalTypeEvent, handler, delegationFunction);
  const events = getElementEvents(element);
  const handlers = events[typeEvent] || (events[typeEvent] = {});
  const previousFunction = findHandler(handlers, callable, handlerTypeEvent, isDelegated ? handler : null);
  if (previousFunction) {
    previousFunction.oneOff = previousFunction.oneOff && oneOff;
    return;
  }
  const uid = makeEventUid(callable, originalTypeEvent.replace(namespaceRegex, ""));
  const fn = isDelegated ? bootstrapDelegationHandler(element, handler, callable, handlerTypeEvent) : bootstrapHandler(element, callable, handlerTypeEvent);
  fn.delegationSelector = isDelegated ? handler : null;
  fn.callable = callable;
  fn.handlerTypeEvent = handlerTypeEvent;
  fn.oneOff = oneOff;
  fn.uidEvent = uid;
  handlers[uid] = fn;
  element.addEventListener(typeEvent, fn, isDelegated);
}
function removeHandler(element, events, typeEvent, handler) {
  element.removeEventListener(typeEvent, handler, Boolean(handler.delegationSelector));
  delete events[typeEvent][handler.uidEvent];
}
function removeNamespacedHandlers(element, events, typeEvent, namespace) {
  const storeElementEvent = events[typeEvent] || {};
  for (const [handlerKey, event] of Object.entries(storeElementEvent)) if (handlerKey.includes(namespace)) removeHandler(element, events, typeEvent, event);
}
function trigger(element, event, args) {
  if (typeof event !== "string" || !element) return null;
  const evt = hydrateObj(new Event(event, {
    bubbles: true,
    cancelable: true
  }), args);
  element.dispatchEvent(evt);
  return evt;
}
var EventHandler = {
  on(element, event, handler, delegationFunction) {
    addHandler(element, event, handler, delegationFunction, false);
  },
  one(element, event, handler, delegationFunction) {
    addHandler(element, event, handler, delegationFunction, true);
  },
  off(element, originalTypeEvent, handler, delegationFunction) {
    if (typeof originalTypeEvent !== "string" || !element) return;
    const { isDelegated, callable, typeEvent, handlerTypeEvent } = normalizeParameters(originalTypeEvent, handler, delegationFunction);
    const inNamespace = typeEvent !== originalTypeEvent && handlerTypeEvent !== originalTypeEvent;
    const events = getElementEvents(element);
    const storeElementEvent = events[typeEvent] || {};
    const isNamespace = originalTypeEvent.startsWith(".");
    if (typeof callable !== "undefined") {
      if (!Object.keys(storeElementEvent).length) return;
      const fn = findHandler(storeElementEvent, callable, handlerTypeEvent, isDelegated ? handler : null);
      if (fn) removeHandler(element, events, typeEvent, fn);
      return;
    }
    if (isNamespace) for (const elementEvent of Object.keys(events)) removeNamespacedHandlers(element, events, elementEvent, originalTypeEvent.slice(1));
    for (const [keyHandlers, event] of Object.entries(storeElementEvent)) {
      const handlerKey = keyHandlers.replace(stripUidRegex, "");
      if (event.handlerTypeEvent === handlerTypeEvent && (!inNamespace || originalTypeEvent.includes(handlerKey))) removeHandler(element, events, typeEvent, event);
    }
  },
  trigger
};
function hydrateObj(obj, meta = {}) {
  for (const [key, value] of Object.entries(meta)) try {
    obj[key] = value;
  } catch {
    Object.defineProperty(obj, key, {
      configurable: true,
      get() {
        return value;
      }
    });
  }
  return obj;
}

// node_modules/bootstrap/js/dist/dom/manipulator.js
function normalizeData(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === Number(value).toString()) return Number(value);
  if (value === "" || value === "null") return null;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(decodeURIComponent(value));
  } catch {
    return value;
  }
}
function normalizeDataKey(key) {
  return key.replace(/[A-Z]/g, (chr) => `-${chr.toLowerCase()}`);
}
var Manipulator = {
  setDataAttribute(element, key, value) {
    element.setAttribute(`data-bs-${normalizeDataKey(key)}`, value);
  },
  removeDataAttribute(element, key) {
    element.removeAttribute(`data-bs-${normalizeDataKey(key)}`);
  },
  getDataAttributes(element) {
    if (!element) return {};
    const attributes = {};
    const bsKeys = Object.keys(element.dataset).filter((key) => key.startsWith("bs") && !key.startsWith("bsConfig"));
    for (const key of bsKeys) {
      let pureKey = key.replace(/^bs/, "");
      pureKey = pureKey.charAt(0).toLowerCase() + pureKey.slice(1);
      attributes[pureKey] = normalizeData(element.dataset[key]);
    }
    return attributes;
  },
  getDataAttribute(element, key) {
    return normalizeData(element.getAttribute(`data-bs-${normalizeDataKey(key)}`));
  }
};

// node_modules/bootstrap/js/dist/util/index.js
var MAX_UID = 1e6;
var MILLISECONDS_MULTIPLIER = 1e3;
var TRANSITION_END = "transitionend";
var parseSelector = (selector) => {
  if (selector && window.CSS && window.CSS.escape) selector = selector.replace(/#([^\s"#']+)/g, (match, id) => `#${CSS.escape(id)}`);
  return selector;
};
var toType = (object) => {
  if (object === null || object === void 0) return `${object}`;
  return Object.prototype.toString.call(object).match(/\s([a-z]+)/i)[1].toLowerCase();
};
var getUID = (prefix) => {
  do
    prefix += Math.floor(Math.random() * MAX_UID);
  while (document.getElementById(prefix));
  return prefix;
};
var getTransitionDurationFromElement = (element) => {
  if (!element) return 0;
  let { transitionDuration, transitionDelay } = window.getComputedStyle(element);
  if (!Number.parseFloat(transitionDuration) && !Number.parseFloat(transitionDelay)) return 0;
  transitionDuration = transitionDuration.split(",")[0];
  transitionDelay = transitionDelay.split(",")[0];
  return (Number.parseFloat(transitionDuration) + Number.parseFloat(transitionDelay)) * MILLISECONDS_MULTIPLIER;
};
var triggerTransitionEnd = (element) => {
  element.dispatchEvent(new Event(TRANSITION_END));
};
var isElement = (object) => {
  if (!object || typeof object !== "object") return false;
  return typeof object.nodeType !== "undefined";
};
var getElement = (object) => {
  if (isElement(object)) return object;
  if (typeof object === "string" && object.length > 0) return document.querySelector(parseSelector(object));
  return null;
};
var isVisible = (element) => {
  if (!isElement(element) || element.getClientRects().length === 0) return false;
  const elementIsVisible = getComputedStyle(element).getPropertyValue("visibility") === "visible";
  const closedDetails = element.closest("details:not([open])");
  if (!closedDetails) return elementIsVisible;
  if (closedDetails !== element) {
    const summary = element.closest("summary");
    if (summary && summary.parentNode !== closedDetails) return false;
    if (summary === null) return false;
  }
  return elementIsVisible;
};
var isDisabled = (element) => {
  if (!element || element.nodeType !== Node.ELEMENT_NODE) return true;
  if (element.classList.contains("disabled")) return true;
  const disableableElement = element;
  if (typeof disableableElement.disabled !== "undefined") return disableableElement.disabled;
  return element.hasAttribute("disabled") && element.getAttribute("disabled") !== "false";
};
var setAriaAttribute = (element, name, value) => {
  element.setAttribute(name, String(value));
};
var findShadowRoot = (element) => {
  if (!document.documentElement.attachShadow) return null;
  if (typeof element.getRootNode === "function") {
    const root = element.getRootNode();
    return root instanceof ShadowRoot ? root : null;
  }
  if (element instanceof ShadowRoot) return element;
  if (!element.parentNode) return null;
  return findShadowRoot(element.parentNode);
};
var noop = () => {
};
var isRTL = () => document.documentElement.dir === "rtl";
var execute = (possibleCallback, args = [], defaultValue = possibleCallback) => {
  return typeof possibleCallback === "function" ? possibleCallback.call(...args) : defaultValue;
};
var executeAfterTransition = (callback, transitionElement, waitForTransition = true) => {
  if (!waitForTransition) {
    execute(callback);
    return;
  }
  const emulatedDuration = getTransitionDurationFromElement(transitionElement) + 5;
  const handler = ({ target }) => {
    if (target !== transitionElement) return;
    cancel();
    execute(callback);
  };
  transitionElement.addEventListener(TRANSITION_END, handler);
  const timeout = setTimeout(() => triggerTransitionEnd(transitionElement), emulatedDuration);
  const cancel = () => {
    clearTimeout(timeout);
    transitionElement.removeEventListener(TRANSITION_END, handler);
  };
  return cancel;
};
var getNextActiveElement = (list, activeElement, shouldGetNext, isCycleAllowed) => {
  const listLength = list.length;
  let index = list.indexOf(activeElement);
  if (index === -1) return !shouldGetNext && isCycleAllowed ? list[listLength - 1] : list[0];
  index += shouldGetNext ? 1 : -1;
  if (isCycleAllowed) index = (index + listLength) % listLength;
  return list[Math.max(0, Math.min(index, listLength - 1))];
};

// node_modules/bootstrap/js/dist/util/config.js
var Config = class {
  static get Default() {
    return {};
  }
  static get DefaultType() {
    return {};
  }
  static get NAME() {
    throw new Error('You have to implement the static method "NAME", for each component!');
  }
  _getConfig(config) {
    config = this._mergeConfigObj(config);
    config = this._configAfterMerge(config);
    this._typeCheckConfig(config);
    return config;
  }
  _configAfterMerge(config) {
    return config;
  }
  _mergeConfigObj(config, element) {
    const jsonConfig = isElement(element) ? Manipulator.getDataAttribute(element, "config") : {};
    return {
      ...this.constructor.Default,
      ...typeof jsonConfig === "object" ? jsonConfig : {},
      ...isElement(element) ? Manipulator.getDataAttributes(element) : {},
      ...typeof config === "object" ? config : {}
    };
  }
  _typeCheckConfig(config, configTypes = this.constructor.DefaultType) {
    for (const [property, expectedTypes] of Object.entries(configTypes)) {
      const value = config[property];
      const valueType = isElement(value) ? "element" : toType(value);
      if (!new RegExp(expectedTypes).test(valueType)) throw new TypeError(`${this.constructor.NAME.toUpperCase()}: Option "${property}" provided type "${valueType}" but expected type "${expectedTypes}".`);
    }
  }
};

// node_modules/bootstrap/js/dist/base-component.js
var VERSION = "6.0.0-alpha.2";
var BaseComponent = class extends Config {
  constructor(element, config) {
    super();
    element = getElement(element);
    if (!element) return;
    this._element = element;
    this._config = this._getConfig(config);
    const existingInstance = data_default.get(this._element, this.constructor.DATA_KEY);
    if (existingInstance) existingInstance.dispose();
    data_default.set(this._element, this.constructor.DATA_KEY, this);
  }
  dispose() {
    data_default.remove(this._element, this.constructor.DATA_KEY);
    EventHandler.off(this._element, this.constructor.EVENT_KEY);
    for (const propertyName of Object.getOwnPropertyNames(this)) this[propertyName] = null;
  }
  _queueCallback(callback, element, isAnimated = true) {
    return new Promise((resolve) => {
      executeAfterTransition(() => {
        if (this._element) callback();
        resolve();
      }, element, isAnimated);
    });
  }
  _getConfig(config) {
    config = this._mergeConfigObj(config, this._element);
    config = this._configAfterMerge(config);
    this._typeCheckConfig(config);
    return config;
  }
  static getInstance(element) {
    return data_default.get(getElement(element), this.DATA_KEY);
  }
  static getOrCreateInstance(element, config = {}) {
    return this.getInstance(element) || new this(element, typeof config === "object" ? config : null);
  }
  static get VERSION() {
    return VERSION;
  }
  static get DATA_KEY() {
    return `bs.${this.NAME}`;
  }
  static get EVENT_KEY() {
    return `.${this.DATA_KEY}`;
  }
  static eventName(name) {
    return `${name}${this.EVENT_KEY}`;
  }
};

// node_modules/bootstrap/js/dist/dom/selector-engine.js
var getSelector = (element) => {
  let selector = element.getAttribute("data-bs-target");
  if (!selector || selector === "#") {
    let hrefAttribute = element.getAttribute("href");
    if (!hrefAttribute || !hrefAttribute.includes("#") && !hrefAttribute.startsWith(".")) return null;
    if (hrefAttribute.includes("#") && !hrefAttribute.startsWith("#")) hrefAttribute = `#${hrefAttribute.split("#")[1]}`;
    selector = hrefAttribute && hrefAttribute !== "#" ? hrefAttribute.trim() : null;
  }
  return selector ? selector.split(",").map((sel) => parseSelector(sel)).join(",") : null;
};
var SelectorEngine = {
  find(selector, element = document.documentElement) {
    return [...Element.prototype.querySelectorAll.call(element, selector)];
  },
  findOne(selector, element = document.documentElement) {
    return Element.prototype.querySelector.call(element, selector);
  },
  parents(element, selector) {
    const parents = [];
    let ancestor = element.parentNode.closest(selector);
    while (ancestor) {
      parents.push(ancestor);
      ancestor = ancestor.parentNode.closest(selector);
    }
    return parents;
  },
  closest(element, selector) {
    return Element.prototype.closest.call(element, selector);
  },
  prev(element, selector) {
    let previous = element.previousElementSibling;
    while (previous) {
      if (previous.matches(selector)) return [previous];
      previous = previous.previousElementSibling;
    }
    return [];
  },
  next(element, selector) {
    let next = element.nextElementSibling;
    while (next) {
      if (next.matches(selector)) return [next];
      next = next.nextElementSibling;
    }
    return [];
  },
  getSelectorFromElement(element) {
    const selector = getSelector(element);
    if (selector) return SelectorEngine.findOne(selector) ? selector : null;
    return null;
  },
  getElementFromSelector(element) {
    const selector = getSelector(element);
    return selector ? SelectorEngine.findOne(selector) : null;
  },
  getMultipleElementsFromSelector(element) {
    const selector = getSelector(element);
    return selector ? SelectorEngine.find(selector) : [];
  }
};

// node_modules/bootstrap/js/dist/util/component-functions.js
var enableDismissTrigger = (component, method = "hide") => {
  const clickEvent = `click.dismiss${component.EVENT_KEY}`;
  const name = component.NAME;
  const usesNativeDialog = name === "dialog" || name === "drawer";
  EventHandler.on(document, clickEvent, `[data-bs-dismiss="${name}"]`, function(event) {
    if (["A", "AREA"].includes(this.tagName)) event.preventDefault();
    if (isDisabled(this)) return;
    const target = SelectorEngine.getElementFromSelector(this) || this.closest(`.${name}, [class*=":${name}"]`);
    if (!target || usesNativeDialog && !(target instanceof HTMLDialogElement)) return;
    component.getOrCreateInstance(target)[method]();
  });
};
var eventActionOnPlugin = (Plugin, onEvent, stringSelector, method, callback = null) => {
  eventAction(`${onEvent}.${Plugin.NAME}`, stringSelector, (data) => {
    const instances = data.targets.filter(Boolean).map((element) => Plugin.getOrCreateInstance(element));
    if (typeof callback === "function") callback({
      ...data,
      instances
    });
    for (const instance of instances) instance[method]();
  });
};
var eventAction = (onEvent, stringSelector, callback) => {
  const selector = `${stringSelector}:not(.disabled):not(:disabled)`;
  EventHandler.on(document, onEvent, selector, function(event) {
    if (["A", "AREA"].includes(this.tagName)) event.preventDefault();
    const selector2 = SelectorEngine.getSelectorFromElement(this);
    callback({
      targets: selector2 ? SelectorEngine.find(selector2) : [this],
      event
    });
  });
};
var onDocumentReady = (eventName, callback) => {
  EventHandler.on(document, eventName, callback);
  if (document.readyState !== "loading") callback();
};

// node_modules/bootstrap/js/dist/alert.js
var NAME = "alert";
var EVENT_KEY = `.bs.alert`;
var EVENT_CLOSE = `close${EVENT_KEY}`;
var EVENT_CLOSED = `closed${EVENT_KEY}`;
var CLASS_NAME_HIDING = "hiding";
var CLASS_NAME_SHOW = "show";
var Alert = class extends BaseComponent {
  static get NAME() {
    return NAME;
  }
  async close() {
    if (EventHandler.trigger(this._element, EVENT_CLOSE).defaultPrevented) return;
    this._element.classList.remove(CLASS_NAME_SHOW);
    this._element.classList.add(CLASS_NAME_HIDING);
    const isAnimated = getTransitionDurationFromElement(this._element) > 0;
    await this._queueCallback(() => this._destroyElement(), this._element, isAnimated);
  }
  _destroyElement() {
    this._element.remove();
    EventHandler.trigger(this._element, EVENT_CLOSED);
    this.dispose();
  }
};
enableDismissTrigger(Alert, "close");

// node_modules/bootstrap/js/dist/button.js
var NAME2 = "button";
var EVENT_KEY2 = `.bs.button`;
var DATA_API_KEY = ".data-api";
var CLASS_NAME_ACTIVE = "active";
var SELECTOR_DATA_TOGGLE = '[data-bs-toggle="button"]';
var EVENT_CLICK_DATA_API = `click${EVENT_KEY2}${DATA_API_KEY}`;
var EVENT_DOM_CONTENT_LOADED = `DOMContentLoaded${EVENT_KEY2}${DATA_API_KEY}`;
var Button = class extends BaseComponent {
  static get NAME() {
    return NAME2;
  }
  toggle() {
    setAriaAttribute(this._element, "aria-pressed", this._element.classList.toggle(CLASS_NAME_ACTIVE));
  }
};
EventHandler.on(document, EVENT_CLICK_DATA_API, SELECTOR_DATA_TOGGLE, (event) => {
  event.preventDefault();
  const button = event.target.closest(SELECTOR_DATA_TOGGLE);
  Button.getOrCreateInstance(button).toggle();
});
onDocumentReady(EVENT_DOM_CONTENT_LOADED, () => {
  for (const element of SelectorEngine.find(SELECTOR_DATA_TOGGLE)) if (!element.hasAttribute("aria-pressed")) setAriaAttribute(element, "aria-pressed", element.classList.contains(CLASS_NAME_ACTIVE));
});

// node_modules/bootstrap/js/dist/carousel.js
var NAME3 = "carousel";
var EVENT_KEY3 = `.bs.carousel`;
var DATA_API_KEY2 = ".data-api";
var ARROW_LEFT_KEY = "ArrowLeft";
var ARROW_RIGHT_KEY = "ArrowRight";
var DIRECTION_LEFT = "left";
var DIRECTION_RIGHT = "right";
var EVENT_SLIDE = `slide${EVENT_KEY3}`;
var EVENT_SLID = `slid${EVENT_KEY3}`;
var EVENT_KEYDOWN = `keydown${EVENT_KEY3}`;
var EVENT_MOUSEENTER = `mouseenter${EVENT_KEY3}`;
var EVENT_MOUSELEAVE = `mouseleave${EVENT_KEY3}`;
var EVENT_POINTERDOWN = `pointerdown${EVENT_KEY3}`;
var EVENT_LOAD_DATA_API = `load${EVENT_KEY3}${DATA_API_KEY2}`;
var EVENT_CLICK_DATA_API2 = `click${EVENT_KEY3}${DATA_API_KEY2}`;
var CLASS_NAME_CAROUSEL = "carousel";
var CLASS_NAME_ACTIVE2 = "active";
var CLASS_NAME_FADE = "carousel-fade";
var CLASS_NAME_CENTER = "carousel-center";
var CLASS_NAME_AUTO = "carousel-auto";
var CLASS_NAME_CLONE = "carousel-item-clone";
var CLASS_NAME_PAUSED = "paused";
var CLASS_NAME_PLAYING = "carousel-playing";
var PROPERTY_INTERVAL = "--bs-carousel-interval";
var SCROLL_DURATION = 300;
var ACTIVE_RATIO_TOLERANCE = 0.05;
var SELECTOR_ACTIVE = ".active";
var SELECTOR_ITEM = `.carousel-item:not(.${CLASS_NAME_CLONE})`;
var SELECTOR_ACTIVE_ITEM = SELECTOR_ACTIVE + SELECTOR_ITEM;
var SELECTOR_INNER = ".carousel-inner";
var SELECTOR_INDICATORS = ".carousel-indicators";
var SELECTOR_PLAY_PAUSE = ".carousel-control-play-pause";
var SELECTOR_DATA_SLIDE = "[data-bs-slide], [data-bs-slide-to]";
var SELECTOR_DATA_SLIDE_PREV = '[data-bs-slide="prev"]';
var SELECTOR_DATA_SLIDE_NEXT = '[data-bs-slide="next"]';
var SELECTOR_DATA_AUTOPLAY = '[data-bs-autoplay="true"]';
var ENDS_STOP = "stop";
var ENDS_WRAP = "wrap";
var ENDS_LOOP = "loop";
var Default = {
  autoplay: false,
  ends: ENDS_LOOP,
  interval: 5e3,
  keyboard: true,
  pause: "hover"
};
var DefaultType = {
  autoplay: "boolean",
  ends: "string",
  interval: "number",
  keyboard: "boolean",
  pause: "(string|boolean)"
};
var easeInOutCubic = (progress) => progress < 0.5 ? 4 * progress * progress * progress : 1 - (-2 * progress + 2) ** 3 / 2;
var Carousel = class extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    this._viewport = SelectorEngine.findOne(SELECTOR_INNER, this._element) || this._element;
    this._indicatorsElement = SelectorEngine.findOne(SELECTOR_INDICATORS, this._element);
    this._playPauseElement = SelectorEngine.findOne(SELECTOR_PLAY_PAUSE, this._element);
    this._prevControls = SelectorEngine.find(SELECTOR_DATA_SLIDE_PREV, this._element);
    this._nextControls = SelectorEngine.find(SELECTOR_DATA_SLIDE_NEXT, this._element);
    this._interval = null;
    this._observer = null;
    this._scrollFrame = null;
    this._looping = false;
    this._visibility = /* @__PURE__ */ new Map();
    this._playing = this._config.autoplay;
    this._activeIndex = this._initialActiveIndex();
    this._addEventListeners();
    this._observeItems();
    this._refreshActiveState();
    if (this._playing) this.cycle();
    this._updatePlayPauseControl();
  }
  static get Default() {
    return Default;
  }
  static get DefaultType() {
    return DefaultType;
  }
  static get NAME() {
    return NAME3;
  }
  next() {
    this.to(this._navIndex() + 1);
  }
  nextWhenVisible() {
    if (document.visibilityState === "visible" && isVisible(this._element)) this.next();
  }
  prev() {
    this.to(this._navIndex() - 1);
  }
  pause() {
    this._clearInterval();
    this._element.classList.remove(CLASS_NAME_PLAYING);
  }
  cycle() {
    this._clearInterval();
    this._scheduleAutoplay();
    this._element.classList.add(CLASS_NAME_PLAYING);
  }
  to(index) {
    if (this._looping) return;
    const items = this._getItems();
    const rawIndex = Number.parseInt(index, 10);
    if (this._config.ends === ENDS_LOOP && !this._prefersReducedMotion() && this._canLoop()) {
      if (rawIndex > items.length - 1) {
        this._loopTransition(true);
        return;
      }
      if (rawIndex < 0) {
        this._loopTransition(false);
        return;
      }
    }
    const targetIndex = this._normalizeIndex(rawIndex, items.length);
    const currentIndex = this._navIndex();
    if (targetIndex === null || targetIndex === currentIndex) return;
    if (EventHandler.trigger(this._element, EVENT_SLIDE, {
      relatedTarget: items[targetIndex],
      direction: this._direction(currentIndex, targetIndex),
      from: currentIndex,
      to: targetIndex
    }).defaultPrevented) return;
    if (this._isFade()) {
      this._fadeTo(targetIndex);
      return;
    }
    this._scrollToIndex(targetIndex);
  }
  dispose() {
    this._clearInterval();
    if (this._observer) this._observer.disconnect();
    if (this._scrollFrame !== null) cancelAnimationFrame(this._scrollFrame);
    for (const clone of SelectorEngine.find(`.${CLASS_NAME_CLONE}`, this._viewport)) clone.remove();
    this._viewport.style.scrollSnapType = "";
    EventHandler.off(this._viewport, EVENT_KEY3);
    super.dispose();
  }
  _configAfterMerge(config) {
    if (![
      ENDS_STOP,
      ENDS_WRAP,
      ENDS_LOOP
    ].includes(config.ends)) config.ends = Default.ends;
    return config;
  }
  _initialActiveIndex() {
    const active = SelectorEngine.findOne(SELECTOR_ACTIVE_ITEM, this._element);
    const index = active ? this._getItems().indexOf(active) : 0;
    return Math.max(index, 0);
  }
  _addEventListeners() {
    if (this._config.keyboard) EventHandler.on(this._element, EVENT_KEYDOWN, (event) => this._keydown(event));
    if (this._config.pause === "hover") {
      EventHandler.on(this._element, EVENT_MOUSEENTER, () => this.pause());
      EventHandler.on(this._element, EVENT_MOUSELEAVE, () => this._maybeEnableCycle());
    }
    EventHandler.on(this._viewport, EVENT_POINTERDOWN, () => this._pauseFromInteraction());
  }
  _keydown(event) {
    if (/input|textarea/i.test(event.target.tagName)) return;
    const { key } = event;
    if (key !== ARROW_LEFT_KEY && key !== ARROW_RIGHT_KEY) return;
    event.preventDefault();
    this._pauseFromInteraction();
    if (key === (isRTL() ? ARROW_LEFT_KEY : ARROW_RIGHT_KEY)) this.next();
    else this.prev();
  }
  _observeItems() {
    if (this._isFade() || typeof IntersectionObserver === "undefined") return;
    this._observer = new IntersectionObserver((entries) => this._handleIntersection(entries), {
      root: this._viewport,
      threshold: [
        0,
        0.25,
        0.5,
        0.75,
        1
      ]
    });
    for (const item of this._getItems()) this._observer.observe(item);
  }
  _handleIntersection(entries) {
    if (this._looping) return;
    for (const entry of entries) this._visibility.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
    const ratios = this._getItems().map((item) => this._visibility.get(item) ?? 0);
    const maxRatio = Math.max(...ratios);
    let bestIndex = this._activeIndex;
    if (maxRatio > 0) bestIndex = ratios.findIndex((ratio) => ratio >= maxRatio - ACTIVE_RATIO_TOLERANCE);
    this._setActive(bestIndex);
    this._updateEndControls();
  }
  _navIndex() {
    if (this._isFade() || this._viewport.scrollWidth - this._viewport.clientWidth <= 0) return this._activeIndex;
    let index = this._activeIndex;
    let smallestDelta = Number.POSITIVE_INFINITY;
    for (const [itemIndex, item] of this._getItems().entries()) {
      const delta = Math.abs(this._scrollDelta(item));
      if (delta < smallestDelta) {
        smallestDelta = delta;
        index = itemIndex;
      }
    }
    return index;
  }
  _scrollToIndex(index) {
    const item = this._getItems()[index];
    if (!item) return;
    const left = this._scrollDelta(item);
    if (Math.abs(left) < 1) return;
    const targetLeft = this._viewport.scrollLeft + left;
    this._viewport.style.scrollSnapType = "none";
    this._animateScroll(targetLeft, () => {
      this._viewport.style.scrollSnapType = "";
      if (!this._observer) this._setActive(index);
      this._updateEndControls();
    });
  }
  _animateScroll(targetLeft, onComplete) {
    if (this._scrollFrame !== null) {
      cancelAnimationFrame(this._scrollFrame);
      this._scrollFrame = null;
    }
    const startLeft = this._viewport.scrollLeft;
    const distance = targetLeft - startLeft;
    if (this._prefersReducedMotion() || typeof requestAnimationFrame === "undefined") {
      this._viewport.scrollTo({
        left: targetLeft,
        behavior: "instant"
      });
      onComplete();
      return;
    }
    let startTime = null;
    const step = (now) => {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / SCROLL_DURATION, 1);
      this._viewport.scrollTo({
        left: startLeft + distance * easeInOutCubic(progress),
        behavior: "instant"
      });
      if (progress < 1) {
        this._scrollFrame = requestAnimationFrame(step);
        return;
      }
      this._viewport.scrollTo({
        left: targetLeft,
        behavior: "instant"
      });
      this._scrollFrame = null;
      onComplete();
    };
    this._scrollFrame = requestAnimationFrame(step);
  }
  _scrollDelta(element) {
    const viewportRect = this._viewport.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    if (this._element.classList.contains(CLASS_NAME_CENTER)) return rect.left + rect.width / 2 - (viewportRect.left + viewportRect.width / 2);
    const padStart = Number.parseFloat(getComputedStyle(this._viewport).scrollPaddingInlineStart) || 0;
    return isRTL() ? rect.right - (viewportRect.right - padStart) : rect.left - (viewportRect.left + padStart);
  }
  _loopTransition(isNext) {
    const items = this._getItems();
    const last = items.length - 1;
    const fromIndex = this._activeIndex;
    const toIndex = isNext ? 0 : last;
    const direction = this._loopDirection(isNext);
    if (EventHandler.trigger(this._element, EVENT_SLIDE, {
      relatedTarget: items[toIndex],
      direction,
      from: fromIndex,
      to: toIndex
    }).defaultPrevented) return;
    this._looping = true;
    const clone = (isNext ? items[0] : items[last]).cloneNode(true);
    clone.classList.add(CLASS_NAME_CLONE);
    clone.classList.remove(CLASS_NAME_ACTIVE2);
    clone.removeAttribute("id");
    for (const node of SelectorEngine.find("[id]", clone)) node.removeAttribute("id");
    clone.setAttribute("aria-hidden", "true");
    clone.inert = true;
    this._viewport.style.scrollSnapType = "none";
    if (isNext) this._viewport.append(clone);
    else {
      this._viewport.prepend(clone);
      this._jumpScroll(this._scrollDelta(items[fromIndex]));
    }
    this._animateScroll(this._viewport.scrollLeft + this._scrollDelta(clone), () => {
      clone.remove();
      this._jumpScroll(this._scrollDelta(items[toIndex]));
      this._activeIndex = toIndex;
      this._refreshActiveState();
      EventHandler.trigger(this._element, EVENT_SLID, {
        relatedTarget: items[toIndex],
        direction,
        from: fromIndex,
        to: toIndex
      });
      this._viewport.style.scrollSnapType = "";
      this._looping = false;
    });
  }
  _loopDirection(isNext) {
    if (isRTL()) return isNext ? DIRECTION_RIGHT : DIRECTION_LEFT;
    return isNext ? DIRECTION_LEFT : DIRECTION_RIGHT;
  }
  _jumpScroll(delta) {
    this._viewport.style.scrollSnapType = "none";
    this._viewport.scrollBy({
      left: delta,
      top: 0,
      behavior: "instant"
    });
  }
  _fadeTo(index) {
    this._setActive(index);
  }
  _setActive(index) {
    const items = this._getItems();
    if (index === this._activeIndex || !items[index]) return;
    const from = this._activeIndex;
    this._activeIndex = index;
    this._refreshActiveState();
    EventHandler.trigger(this._element, EVENT_SLID, {
      relatedTarget: items[index],
      direction: this._direction(from, index),
      from,
      to: index
    });
  }
  _refreshActiveState() {
    const items = this._getItems();
    for (const [index, item] of items.entries()) item.classList.toggle(CLASS_NAME_ACTIVE2, index === this._activeIndex);
    this._setActiveIndicatorElement(this._activeIndex);
    this._updateEndControls();
  }
  _updateEndControls() {
    if (this._config.ends !== ENDS_STOP) return;
    const viewport = this._viewport;
    const maxScroll = viewport.scrollWidth - viewport.clientWidth;
    let atStart;
    let atEnd;
    if (maxScroll > 0) {
      const progress = Math.abs(viewport.scrollLeft);
      atStart = progress <= 1;
      atEnd = progress >= maxScroll - 1;
    } else {
      const last = this._getItems().length - 1;
      atStart = this._activeIndex <= 0;
      atEnd = this._activeIndex >= last;
    }
    this._setControlsDisabled(this._prevControls, atStart);
    this._setControlsDisabled(this._nextControls, atEnd);
  }
  _setControlsDisabled(controls, disabled) {
    for (const control of controls) {
      if (disabled && control === document.activeElement) {
        ((controls === this._prevControls ? this._nextControls : this._prevControls)[0] ?? this._viewport).focus({ preventScroll: true });
        if (document.activeElement === control) control.blur();
      }
      control.disabled = disabled;
    }
  }
  _setActiveIndicatorElement(index) {
    if (!this._indicatorsElement) return;
    const active = SelectorEngine.findOne(SELECTOR_ACTIVE, this._indicatorsElement);
    if (active) {
      active.classList.remove(CLASS_NAME_ACTIVE2);
      active.removeAttribute("aria-current");
    }
    const newActive = SelectorEngine.findOne(`[data-bs-slide-to="${index}"]`, this._indicatorsElement);
    if (newActive) {
      newActive.classList.add(CLASS_NAME_ACTIVE2);
      newActive.setAttribute("aria-current", "true");
    }
  }
  _normalizeIndex(index, length) {
    if (Number.isNaN(index) || length === 0) return null;
    if (index < 0) return this._wrapsAround() ? length - 1 : null;
    if (index > length - 1) return this._wrapsAround() ? 0 : null;
    return index;
  }
  _wrapsAround() {
    return this._config.ends === ENDS_WRAP || this._config.ends === ENDS_LOOP;
  }
  _canLoop() {
    if (this._isFade() || this._getItems().length < 2) return false;
    const styles = getComputedStyle(this._element);
    const num = (name) => Number.parseFloat(styles.getPropertyValue(name)) || 0;
    return (num("--bs-carousel-items") || 1) === 1 && num("--bs-carousel-items-peek") === 0 && !this._element.classList.contains(CLASS_NAME_CENTER) && !this._element.classList.contains(CLASS_NAME_AUTO);
  }
  _direction(from, to) {
    const isNext = to > from;
    if (isRTL()) return isNext ? DIRECTION_RIGHT : DIRECTION_LEFT;
    return isNext ? DIRECTION_LEFT : DIRECTION_RIGHT;
  }
  _scheduleAutoplay(index = this._activeIndex) {
    const interval = this._itemInterval(index);
    this._element.style.setProperty(PROPERTY_INTERVAL, `${interval}ms`);
    this._interval = setTimeout(() => {
      const upcoming = this._upcomingIndex();
      this.nextWhenVisible();
      if (upcoming === null) {
        this.pause();
        return;
      }
      this._scheduleAutoplay(upcoming);
    }, interval);
  }
  _upcomingIndex() {
    return this._normalizeIndex(this._navIndex() + 1, this._getItems().length);
  }
  _itemInterval(index = this._activeIndex) {
    const item = this._getItems()[index];
    const interval = item ? Number.parseInt(item.getAttribute("data-bs-interval"), 10) : NaN;
    return Number.isNaN(interval) ? this._config.interval : interval;
  }
  _maybeEnableCycle() {
    if (!this._playing) return;
    this.cycle();
  }
  _pauseFromInteraction() {
    this._playing = false;
    this.pause();
    this._updatePlayPauseControl();
  }
  _togglePlayPause() {
    if (this._playing) {
      this._pauseFromInteraction();
      return;
    }
    this._playing = true;
    this.cycle();
    this._updatePlayPauseControl();
  }
  _updatePlayPauseControl() {
    if (!this._playPauseElement) return;
    this._playPauseElement.classList.toggle(CLASS_NAME_PAUSED, !this._playing);
    const label = this._playPauseElement.getAttribute(this._playing ? "data-bs-pause-label" : "data-bs-play-label");
    if (label) this._playPauseElement.setAttribute("aria-label", label);
  }
  _isFade() {
    return this._element.classList.contains(CLASS_NAME_FADE);
  }
  _prefersReducedMotion() {
    return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  _getItems() {
    return SelectorEngine.find(SELECTOR_ITEM, this._element);
  }
  _clearInterval() {
    if (this._interval) {
      clearTimeout(this._interval);
      this._interval = null;
    }
  }
};
EventHandler.on(document, EVENT_CLICK_DATA_API2, SELECTOR_DATA_SLIDE, function(event) {
  const target = SelectorEngine.getElementFromSelector(this);
  if (!target || !target.classList.contains(CLASS_NAME_CAROUSEL)) return;
  event.preventDefault();
  const carousel = Carousel.getOrCreateInstance(target);
  carousel._pauseFromInteraction();
  const slideIndex = this.getAttribute("data-bs-slide-to");
  if (slideIndex) {
    carousel.to(slideIndex);
    return;
  }
  if (Manipulator.getDataAttribute(this, "slide") === "next") {
    carousel.next();
    return;
  }
  carousel.prev();
});
EventHandler.on(document, EVENT_CLICK_DATA_API2, SELECTOR_PLAY_PAUSE, function(event) {
  const target = SelectorEngine.getElementFromSelector(this);
  if (!target || !target.classList.contains(CLASS_NAME_CAROUSEL)) return;
  event.preventDefault();
  Carousel.getOrCreateInstance(target)._togglePlayPause();
});
EventHandler.on(window, EVENT_LOAD_DATA_API, () => {
  const carousels = SelectorEngine.find(SELECTOR_DATA_AUTOPLAY);
  for (const carousel of carousels) Carousel.getOrCreateInstance(carousel);
});

// node_modules/bootstrap/js/dist/util/hash-target.js
var decodeFragment = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};
var getHashTarget = () => {
  const { hash } = window.location;
  if (!hash || hash === "#") return null;
  const id = decodeFragment(hash.slice(1));
  if (!id) return null;
  const element = document.getElementById(id);
  if (!element?.hasAttribute("data-bs-hash")) return null;
  return element;
};
var enableHashTarget = (namespace, handler) => {
  let generation = 0;
  const onHash = () => {
    const current = ++generation;
    const element = getHashTarget();
    if (!element || !handler.matches(element)) return;
    const anchor = handler.getAnchor?.(element);
    if (anchor) anchor.scrollIntoView();
    handler.open(element, () => {
      if (current === generation && element.isConnected && getHashTarget() === element) element.scrollIntoView();
    });
  };
  EventHandler.on(window, `load${namespace}`, onHash);
  EventHandler.on(window, `hashchange${namespace}`, onHash);
  if (document.readyState === "complete") onHash();
};

// node_modules/bootstrap/js/dist/collapse.js
var NAME4 = "collapse";
var EVENT_KEY4 = `.bs.collapse`;
var DATA_API_KEY3 = ".data-api";
var EVENT_SHOW = `show${EVENT_KEY4}`;
var EVENT_SHOWN = `shown${EVENT_KEY4}`;
var EVENT_HIDE = `hide${EVENT_KEY4}`;
var EVENT_HIDDEN = `hidden${EVENT_KEY4}`;
var EVENT_CLICK_DATA_API3 = `click${EVENT_KEY4}${DATA_API_KEY3}`;
var CLASS_NAME_SHOW2 = "show";
var CLASS_NAME_COLLAPSE = "collapse";
var CLASS_NAME_DEEPER_CHILDREN = `:scope .${CLASS_NAME_COLLAPSE} .${CLASS_NAME_COLLAPSE}`;
var SELECTOR_ACTIVES = ".collapse.show";
var SELECTOR_DATA_TOGGLE2 = '[data-bs-toggle="collapse"]';
var Default2 = { parent: null };
var DefaultType2 = { parent: "(null|element)" };
var Collapse = class Collapse2 extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    this._isTransitioning = false;
    this._triggerArray = [];
    const toggleList = SelectorEngine.find(SELECTOR_DATA_TOGGLE2);
    for (const elem of toggleList) {
      const selector = SelectorEngine.getSelectorFromElement(elem);
      const filterElement = SelectorEngine.find(selector).filter((foundElement) => foundElement === this._element);
      if (selector !== null && filterElement.length) this._triggerArray.push(elem);
    }
    this._initializeChildren();
    if (!this._config.parent) this._setAriaExpanded(this._triggerArray, this._isShown());
  }
  static get Default() {
    return Default2;
  }
  static get DefaultType() {
    return DefaultType2;
  }
  static get NAME() {
    return NAME4;
  }
  toggle() {
    return this._isShown() ? this.hide() : this.show();
  }
  async show() {
    if (this._isTransitioning || this._isShown()) return;
    let activeChildren = [];
    if (this._config.parent) activeChildren = this._getFirstLevelChildren(SELECTOR_ACTIVES).filter((element) => element !== this._element && !this._sharesTrigger(element)).map((element) => Collapse2.getOrCreateInstance(element));
    if (activeChildren.length && activeChildren[0]._isTransitioning) return;
    if (EventHandler.trigger(this._element, EVENT_SHOW).defaultPrevented) return;
    for (const activeInstance of activeChildren) activeInstance.hide();
    this._element.classList.add(CLASS_NAME_SHOW2);
    this._setAriaExpanded(this._triggerArray, true);
    this._isTransitioning = true;
    const complete = () => {
      this._isTransitioning = false;
      EventHandler.trigger(this._element, EVENT_SHOWN);
    };
    await this._queueCallback(complete, this._element, this._isAnimated());
  }
  async hide() {
    if (this._isTransitioning || !this._isShown()) return;
    if (EventHandler.trigger(this._element, EVENT_HIDE).defaultPrevented) return;
    this._element.classList.remove(CLASS_NAME_SHOW2);
    for (const trigger2 of this._triggerArray) {
      const element = SelectorEngine.getElementFromSelector(trigger2);
      if (element && !this._isShown(element)) this._setAriaExpanded([trigger2], false);
    }
    this._isTransitioning = true;
    const complete = () => {
      this._isTransitioning = false;
      EventHandler.trigger(this._element, EVENT_HIDDEN);
    };
    await this._queueCallback(complete, this._element, this._isAnimated());
  }
  _isShown(element = this._element) {
    return element.classList.contains(CLASS_NAME_SHOW2);
  }
  _isAnimated() {
    return getTransitionDurationFromElement(this._element) > 0;
  }
  _sharesTrigger(element) {
    return this._triggerArray.some((trigger2) => SelectorEngine.getMultipleElementsFromSelector(trigger2).includes(element));
  }
  _configAfterMerge(config) {
    config.parent = getElement(config.parent);
    return config;
  }
  _initializeChildren() {
    if (!this._config.parent) return;
    const children = this._getFirstLevelChildren(SELECTOR_DATA_TOGGLE2);
    for (const element of children) {
      const selected = SelectorEngine.getElementFromSelector(element);
      if (selected) this._setAriaExpanded([element], this._isShown(selected));
    }
  }
  _getFirstLevelChildren(selector) {
    const children = SelectorEngine.find(CLASS_NAME_DEEPER_CHILDREN, this._config.parent);
    return SelectorEngine.find(selector, this._config.parent).filter((element) => !children.includes(element));
  }
  _setAriaExpanded(triggerArray, isOpen) {
    if (!triggerArray.length) return;
    for (const element of triggerArray) setAriaAttribute(element, "aria-expanded", isOpen);
  }
};
EventHandler.on(document, EVENT_CLICK_DATA_API3, SELECTOR_DATA_TOGGLE2, function(event) {
  if (event.target.tagName === "A" || event.delegateTarget && event.delegateTarget.tagName === "A") event.preventDefault();
  for (const element of SelectorEngine.getMultipleElementsFromSelector(this)) Collapse.getOrCreateInstance(element).toggle();
});
var getCollapseTrigger = (collapseEl) => {
  for (const trigger2 of SelectorEngine.find(SELECTOR_DATA_TOGGLE2)) if (SelectorEngine.getMultipleElementsFromSelector(trigger2).includes(collapseEl)) return trigger2;
  return null;
};
enableHashTarget(`${EVENT_KEY4}${DATA_API_KEY3}`, {
  matches: (element) => element.classList.contains(CLASS_NAME_COLLAPSE),
  getAnchor: getCollapseTrigger,
  async open(element, done) {
    if (element.classList.contains(CLASS_NAME_SHOW2)) {
      done();
      return;
    }
    await Collapse.getOrCreateInstance(element).show();
    if (element.classList.contains(CLASS_NAME_SHOW2)) done();
  }
});

// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var min = Math.min;
var max = Math.max;
var round = Math.round;
var floor = Math.floor;
var createCoords = (v2) => ({
  x: v2,
  y: v2
});
var oppositeSideMap = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function clamp(start, value, end) {
  return max(start, min(value, end));
}
function evaluate(value, param) {
  return typeof value === "function" ? value(param) : value;
}
function getSide(placement) {
  return placement.split("-")[0];
}
function getAlignment(placement) {
  return placement.split("-")[1];
}
function getOppositeAxis(axis) {
  return axis === "x" ? "y" : "x";
}
function getAxisLength(axis) {
  return axis === "y" ? "height" : "width";
}
function getSideAxis(placement) {
  const firstChar = placement[0];
  return firstChar === "t" || firstChar === "b" ? "y" : "x";
}
function getAlignmentAxis(placement) {
  return getOppositeAxis(getSideAxis(placement));
}
function getAlignmentSides(placement, rects, rtl) {
  if (rtl === void 0) {
    rtl = false;
  }
  const alignment = getAlignment(placement);
  const alignmentAxis = getAlignmentAxis(placement);
  const length = getAxisLength(alignmentAxis);
  let mainAlignmentSide = alignmentAxis === "x" ? alignment === (rtl ? "end" : "start") ? "right" : "left" : alignment === "start" ? "bottom" : "top";
  if (rects.reference[length] > rects.floating[length]) {
    mainAlignmentSide = getOppositePlacement(mainAlignmentSide);
  }
  return [mainAlignmentSide, getOppositePlacement(mainAlignmentSide)];
}
function getExpandedPlacements(placement) {
  const oppositePlacement = getOppositePlacement(placement);
  return [getOppositeAlignmentPlacement(placement), oppositePlacement, getOppositeAlignmentPlacement(oppositePlacement)];
}
function getOppositeAlignmentPlacement(placement) {
  return placement.includes("start") ? placement.replace("start", "end") : placement.replace("end", "start");
}
function getSideList(placement, isStart, rtl) {
  if (getSideAxis(placement) === "y") {
    return isStart !== !!rtl ? ["left", "right"] : ["right", "left"];
  }
  return isStart ? ["top", "bottom"] : ["bottom", "top"];
}
function getOppositeAxisPlacements(placement, flipAlignment, direction, rtl) {
  const alignment = getAlignment(placement);
  let list = getSideList(placement, direction === "start", rtl);
  if (alignment) {
    list = list.map((side) => side + "-" + alignment);
    if (flipAlignment) {
      list = list.concat(list.map(getOppositeAlignmentPlacement));
    }
  }
  return list;
}
function getOppositePlacement(placement) {
  const side = getSide(placement);
  return oppositeSideMap[side] + placement.slice(side.length);
}
function expandPaddingObject(padding) {
  var _padding$top, _padding$right, _padding$bottom, _padding$left;
  return {
    top: (_padding$top = padding.top) != null ? _padding$top : 0,
    right: (_padding$right = padding.right) != null ? _padding$right : 0,
    bottom: (_padding$bottom = padding.bottom) != null ? _padding$bottom : 0,
    left: (_padding$left = padding.left) != null ? _padding$left : 0
  };
}
function getPaddingObject(padding) {
  return typeof padding !== "number" ? expandPaddingObject(padding) : {
    top: padding,
    right: padding,
    bottom: padding,
    left: padding
  };
}
function rectToClientRect(rect) {
  const {
    x: x2,
    y: y2,
    width,
    height
  } = rect;
  return {
    width,
    height,
    top: y2,
    left: x2,
    right: x2 + width,
    bottom: y2 + height,
    x: x2,
    y: y2
  };
}

// node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function computeCoordsFromPlacement(_ref, placement, rtl) {
  let {
    reference,
    floating
  } = _ref;
  const sideAxis = getSideAxis(placement);
  const alignmentAxis = getAlignmentAxis(placement);
  const sideLength = getAxisLength(sideAxis);
  const alignLength = getAxisLength(alignmentAxis);
  const side = getSide(placement);
  const alignment = getAlignment(placement);
  const commonAlign = reference[alignLength] / 2 - floating[alignLength] / 2;
  return {
    [sideAxis]: side === "top" || side === "left" ? reference[sideAxis] - floating[sideLength] : reference[sideAxis] + reference[sideLength],
    [alignmentAxis]: reference[alignmentAxis] + reference[alignLength] / 2 - floating[alignLength] / 2 + (alignment ? commonAlign * (alignment === "end" ? 1 : -1) * (rtl && sideAxis === "y" ? -1 : 1) : 0)
  };
}
async function detectOverflow(state, options) {
  var _await$platform$isEle;
  if (options === void 0) {
    options = {};
  }
  const {
    x: x2,
    y: y2,
    platform: platform2,
    rects,
    elements,
    strategy
  } = state;
  const {
    boundary = "clippingAncestors",
    rootBoundary = "viewport",
    elementContext = "floating",
    altBoundary = false,
    padding = 0
  } = evaluate(options, state);
  const paddingObject = getPaddingObject(padding);
  const altContext = elementContext === "floating" ? "reference" : "floating";
  const element = elements[altBoundary ? altContext : elementContext];
  const clippingClientRect = rectToClientRect(await platform2.getClippingRect({
    element: ((_await$platform$isEle = await (platform2.isElement == null ? void 0 : platform2.isElement(element))) != null ? _await$platform$isEle : true) ? element : element.contextElement || await (platform2.getDocumentElement == null ? void 0 : platform2.getDocumentElement(elements.floating)),
    boundary,
    rootBoundary,
    strategy
  }));
  const rect = elementContext === "floating" ? {
    x: x2,
    y: y2,
    width: rects.floating.width,
    height: rects.floating.height
  } : rects.reference;
  const offsetParent = await (platform2.getOffsetParent == null ? void 0 : platform2.getOffsetParent(elements.floating));
  const elementClientRect = rectToClientRect(platform2.convertOffsetParentRelativeRectToViewportRelativeRect ? await platform2.convertOffsetParentRelativeRectToViewportRelativeRect({
    elements,
    rect,
    offsetParent,
    strategy
  }) : rect);
  const scaleX = rect.width ? elementClientRect.width / rect.width : 0;
  const scaleY = rect.height ? elementClientRect.height / rect.height : 0;
  const offsetScale = await (platform2.isElement == null ? void 0 : platform2.isElement(offsetParent)) && await (platform2.getScale == null ? void 0 : platform2.getScale(offsetParent)) || {
    x: scaleX || scaleY || 1,
    y: scaleY || scaleX || 1
  };
  return {
    top: (clippingClientRect.top - elementClientRect.top + paddingObject.top) / offsetScale.y,
    bottom: (elementClientRect.bottom - clippingClientRect.bottom + paddingObject.bottom) / offsetScale.y,
    left: (clippingClientRect.left - elementClientRect.left + paddingObject.left) / offsetScale.x,
    right: (elementClientRect.right - clippingClientRect.right + paddingObject.right) / offsetScale.x
  };
}
var MAX_RESET_COUNT = 50;
var computePosition = async (reference, floating, config) => {
  const {
    placement = "bottom",
    strategy = "absolute",
    middleware = [],
    platform: platform2
  } = config;
  const platformWithDetectOverflow = platform2.detectOverflow ? platform2 : {
    ...platform2,
    detectOverflow
  };
  const rtl = await (platform2.isRTL == null ? void 0 : platform2.isRTL(floating));
  let rects = await platform2.getElementRects({
    reference,
    floating,
    strategy
  });
  let {
    x: x2,
    y: y2
  } = computeCoordsFromPlacement(rects, placement, rtl);
  let statefulPlacement = placement;
  let resetCount = 0;
  const middlewareData = {};
  for (let i2 = 0; i2 < middleware.length; i2++) {
    const currentMiddleware = middleware[i2];
    if (!currentMiddleware) {
      continue;
    }
    const {
      name,
      fn
    } = currentMiddleware;
    const {
      x: nextX,
      y: nextY,
      data,
      reset
    } = await fn({
      x: x2,
      y: y2,
      initialPlacement: placement,
      placement: statefulPlacement,
      strategy,
      middlewareData,
      rects,
      platform: platformWithDetectOverflow,
      elements: {
        reference,
        floating
      }
    });
    x2 = nextX != null ? nextX : x2;
    y2 = nextY != null ? nextY : y2;
    middlewareData[name] = {
      ...middlewareData[name],
      ...data
    };
    if (reset && resetCount < MAX_RESET_COUNT) {
      resetCount++;
      if (typeof reset === "object") {
        if (reset.placement) {
          statefulPlacement = reset.placement;
        }
        if (reset.rects) {
          rects = reset.rects === true ? await platform2.getElementRects({
            reference,
            floating,
            strategy
          }) : reset.rects;
        }
        ({
          x: x2,
          y: y2
        } = computeCoordsFromPlacement(rects, statefulPlacement, rtl));
      }
      i2 = -1;
    }
  }
  return {
    x: x2,
    y: y2,
    placement: statefulPlacement,
    strategy,
    middlewareData
  };
};
var arrow = (options) => ({
  name: "arrow",
  options,
  async fn(state) {
    const {
      placement,
      rects,
      platform: platform2,
      elements,
      middlewareData
    } = state;
    const {
      element,
      padding = 0
    } = evaluate(options, state) || {};
    if (element == null) {
      return {};
    }
    const paddingObject = getPaddingObject(padding);
    const axis = getAlignmentAxis(placement);
    const length = getAxisLength(axis);
    const arrowDimensions = await platform2.getDimensions(element);
    const isYAxis = axis === "y";
    const minProp = isYAxis ? "top" : "left";
    const maxProp = isYAxis ? "bottom" : "right";
    const clientProp = isYAxis ? "clientHeight" : "clientWidth";
    const endDiff = rects.reference[length] + rects.reference[axis] - state[axis] - rects.floating[length];
    const startDiff = state[axis] - rects.reference[axis];
    const arrowOffsetParent = await (platform2.getOffsetParent == null ? void 0 : platform2.getOffsetParent(element));
    let clientSize = arrowOffsetParent ? arrowOffsetParent[clientProp] : 0;
    if (!clientSize || !await (platform2.isElement == null ? void 0 : platform2.isElement(arrowOffsetParent))) {
      clientSize = elements.floating[clientProp] || rects.floating[length];
    }
    const centerToReference = endDiff / 2 - startDiff / 2;
    const largestPossiblePadding = clientSize / 2 - arrowDimensions[length] / 2 - 1;
    const minPadding = min(paddingObject[minProp], largestPossiblePadding);
    const maxPadding = min(paddingObject[maxProp], largestPossiblePadding);
    const max2 = clientSize - arrowDimensions[length] - maxPadding;
    const center = clientSize / 2 - arrowDimensions[length] / 2 + centerToReference;
    const offset3 = clamp(minPadding, center, max2);
    const shouldAddOffset = !middlewareData.arrow && getAlignment(placement) != null && center !== offset3 && rects.reference[length] / 2 - (center < minPadding ? minPadding : maxPadding) - arrowDimensions[length] / 2 < 0;
    const alignmentOffset = shouldAddOffset ? center < minPadding ? center - minPadding : center - max2 : 0;
    return {
      [axis]: state[axis] + alignmentOffset,
      data: {
        [axis]: offset3,
        centerOffset: center - offset3 - alignmentOffset,
        ...shouldAddOffset && {
          alignmentOffset
        }
      },
      reset: shouldAddOffset
    };
  }
});
var flip = function(options) {
  if (options === void 0) {
    options = {};
  }
  return {
    name: "flip",
    options,
    async fn(state) {
      var _middlewareData$arrow, _middlewareData$flip;
      const {
        placement,
        middlewareData,
        rects,
        initialPlacement,
        platform: platform2,
        elements
      } = state;
      const {
        mainAxis: checkMainAxis = true,
        crossAxis: checkCrossAxis = true,
        fallbackPlacements: specifiedFallbackPlacements,
        fallbackStrategy = "bestFit",
        fallbackAxisSideDirection = "none",
        flipAlignment = true,
        ...detectOverflowOptions
      } = evaluate(options, state);
      if ((_middlewareData$arrow = middlewareData.arrow) != null && _middlewareData$arrow.alignmentOffset) {
        return {};
      }
      const side = getSide(placement);
      const initialSideAxis = getSideAxis(initialPlacement);
      const isBasePlacement = getSide(initialPlacement) === initialPlacement;
      const rtl = await (platform2.isRTL == null ? void 0 : platform2.isRTL(elements.floating));
      const fallbackPlacements = specifiedFallbackPlacements || (isBasePlacement || !flipAlignment ? [getOppositePlacement(initialPlacement)] : getExpandedPlacements(initialPlacement));
      const hasFallbackAxisSideDirection = fallbackAxisSideDirection !== "none";
      if (!specifiedFallbackPlacements && hasFallbackAxisSideDirection) {
        fallbackPlacements.push(...getOppositeAxisPlacements(initialPlacement, flipAlignment, fallbackAxisSideDirection, rtl));
      }
      const placements2 = [initialPlacement, ...fallbackPlacements];
      const overflow = await platform2.detectOverflow(state, detectOverflowOptions);
      const overflows = [];
      let overflowsData = ((_middlewareData$flip = middlewareData.flip) == null ? void 0 : _middlewareData$flip.overflows) || [];
      if (checkMainAxis) {
        overflows.push(overflow[side]);
      }
      if (checkCrossAxis) {
        const sides2 = getAlignmentSides(placement, rects, rtl);
        overflows.push(overflow[sides2[0]], overflow[sides2[1]]);
      }
      overflowsData = [...overflowsData, {
        placement,
        overflows
      }];
      if (!overflows.every((side2) => side2 <= 0)) {
        var _middlewareData$flip2, _overflowsData$filter;
        const nextIndex = (((_middlewareData$flip2 = middlewareData.flip) == null ? void 0 : _middlewareData$flip2.index) || 0) + 1;
        const nextPlacement = placements2[nextIndex];
        if (nextPlacement) {
          const ignoreCrossAxisOverflow = checkCrossAxis === "alignment" ? initialSideAxis !== getSideAxis(nextPlacement) : false;
          if (!ignoreCrossAxisOverflow || // We leave the current main axis only if every placement on that axis
          // overflows the main axis.
          overflowsData.every((d2) => getSideAxis(d2.placement) === initialSideAxis ? d2.overflows[0] > 0 : true)) {
            return {
              data: {
                index: nextIndex,
                overflows: overflowsData
              },
              reset: {
                placement: nextPlacement
              }
            };
          }
        }
        let resetPlacement = (_overflowsData$filter = overflowsData.filter((d2) => d2.overflows[0] <= 0).sort((a2, b2) => a2.overflows[1] - b2.overflows[1])[0]) == null ? void 0 : _overflowsData$filter.placement;
        if (!resetPlacement) {
          if (fallbackStrategy === "bestFit") {
            var _overflowsData$filter2;
            resetPlacement = (_overflowsData$filter2 = overflowsData.filter((d2) => {
              const currentSideAxis = getSideAxis(d2.placement);
              return !hasFallbackAxisSideDirection || currentSideAxis === initialSideAxis || // Create a bias to the `y` side axis due to horizontal
              // reading directions favoring greater width.
              currentSideAxis === "y";
            }).map((d2) => [d2.placement, d2.overflows.reduce((acc, overflow2) => acc + (overflow2 > 0 ? overflow2 : 0), 0)]).sort((a2, b2) => a2[1] - b2[1])[0]) == null ? void 0 : _overflowsData$filter2[0];
          } else if (fallbackStrategy === "initialPlacement") {
            resetPlacement = initialPlacement;
          }
        }
        if (placement !== resetPlacement) {
          return {
            reset: {
              placement: resetPlacement
            }
          };
        }
      }
      return {};
    }
  };
};
var originSides = /* @__PURE__ */ new Set(["left", "top"]);
async function convertValueToCoords(state, options) {
  const {
    placement,
    platform: platform2,
    elements
  } = state;
  const rtl = await (platform2.isRTL == null ? void 0 : platform2.isRTL(elements.floating));
  const side = getSide(placement);
  const alignment = getAlignment(placement);
  const isVertical = getSideAxis(placement) === "y";
  const mainAxisMulti = originSides.has(side) ? -1 : 1;
  const crossAxisMulti = rtl && isVertical ? -1 : 1;
  const rawValue = evaluate(options, state);
  let mainAxis;
  let crossAxis = 0;
  let alignmentAxis;
  if (typeof rawValue === "number") {
    mainAxis = rawValue;
  } else {
    mainAxis = rawValue.mainAxis || 0;
    crossAxis = rawValue.crossAxis || 0;
    alignmentAxis = rawValue.alignmentAxis;
  }
  if (alignment && typeof alignmentAxis === "number") {
    crossAxis = alignment === "end" ? alignmentAxis * -1 : alignmentAxis;
  }
  return isVertical ? {
    x: crossAxis * crossAxisMulti,
    y: mainAxis * mainAxisMulti
  } : {
    x: mainAxis * mainAxisMulti,
    y: crossAxis * crossAxisMulti
  };
}
var offset = function(options) {
  if (options === void 0) {
    options = 0;
  }
  return {
    name: "offset",
    options,
    async fn(state) {
      var _middlewareData$offse, _middlewareData$arrow;
      const {
        x: x2,
        y: y2,
        placement,
        middlewareData
      } = state;
      const diffCoords = await convertValueToCoords(state, options);
      if (placement === ((_middlewareData$offse = middlewareData.offset) == null ? void 0 : _middlewareData$offse.placement) && (_middlewareData$arrow = middlewareData.arrow) != null && _middlewareData$arrow.alignmentOffset) {
        return {};
      }
      return {
        x: x2 + diffCoords.x,
        y: y2 + diffCoords.y,
        data: {
          ...diffCoords,
          placement
        }
      };
    }
  };
};
var shift = function(options) {
  if (options === void 0) {
    options = {};
  }
  return {
    name: "shift",
    options,
    async fn(state) {
      const {
        x: x2,
        y: y2,
        placement,
        platform: platform2
      } = state;
      const {
        mainAxis: checkMainAxis = true,
        crossAxis: checkCrossAxis = false,
        limiter = {
          fn: (_ref) => {
            let {
              x: x3,
              y: y3
            } = _ref;
            return {
              x: x3,
              y: y3
            };
          }
        },
        ...detectOverflowOptions
      } = evaluate(options, state);
      const overflow = await platform2.detectOverflow(state, detectOverflowOptions);
      const crossAxis = getSideAxis(placement);
      const mainAxis = getOppositeAxis(crossAxis);
      let mainAxisCoord = state[mainAxis];
      let crossAxisCoord = state[crossAxis];
      const clampCoord = (axis, coord) => clamp(coord + overflow[axis === "y" ? "top" : "left"], coord, coord - overflow[axis === "y" ? "bottom" : "right"]);
      if (checkMainAxis) {
        mainAxisCoord = clampCoord(mainAxis, mainAxisCoord);
      }
      if (checkCrossAxis) {
        crossAxisCoord = clampCoord(crossAxis, crossAxisCoord);
      }
      const limitedCoords = limiter.fn({
        ...state,
        [mainAxis]: mainAxisCoord,
        [crossAxis]: crossAxisCoord
      });
      return {
        ...limitedCoords,
        data: {
          x: limitedCoords.x - x2,
          y: limitedCoords.y - y2,
          enabled: {
            [mainAxis]: checkMainAxis,
            [crossAxis]: checkCrossAxis
          }
        }
      };
    }
  };
};
var size = function(options) {
  if (options === void 0) {
    options = {};
  }
  return {
    name: "size",
    options,
    async fn(state) {
      const {
        placement,
        rects,
        platform: platform2,
        elements
      } = state;
      const {
        apply = () => {
        },
        ...detectOverflowOptions
      } = evaluate(options, state);
      const overflow = await platform2.detectOverflow(state, detectOverflowOptions);
      const side = getSide(placement);
      const alignment = getAlignment(placement);
      const isYAxis = getSideAxis(placement) === "y";
      const {
        width,
        height
      } = rects.floating;
      let heightSide;
      let widthSide;
      if (isYAxis) {
        heightSide = side;
        widthSide = alignment === (await (platform2.isRTL == null ? void 0 : platform2.isRTL(elements.floating)) ? "start" : "end") ? "left" : "right";
      } else {
        widthSide = side;
        heightSide = alignment === "end" ? "top" : "bottom";
      }
      const maximumClippingHeight = height - overflow.top - overflow.bottom;
      const maximumClippingWidth = width - overflow.left - overflow.right;
      const overflowAvailableHeight = min(height - overflow[heightSide], maximumClippingHeight);
      const overflowAvailableWidth = min(width - overflow[widthSide], maximumClippingWidth);
      const shiftData = state.middlewareData.shift;
      const noShift = !shiftData;
      let availableHeight = overflowAvailableHeight;
      let availableWidth = overflowAvailableWidth;
      if (shiftData != null && shiftData.enabled.x) {
        availableWidth = maximumClippingWidth;
      }
      if (shiftData != null && shiftData.enabled.y) {
        availableHeight = maximumClippingHeight;
      }
      if (noShift && !alignment) {
        if (isYAxis) {
          availableWidth = width - 2 * max(overflow.left, overflow.right);
        } else {
          availableHeight = height - 2 * max(overflow.top, overflow.bottom);
        }
      }
      await apply({
        ...state,
        availableWidth,
        availableHeight
      });
      const nextDimensions = await platform2.getDimensions(elements.floating);
      if (width !== nextDimensions.width || height !== nextDimensions.height) {
        return {
          reset: {
            rects: true
          }
        };
      }
      return {};
    }
  };
};

// node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function hasWindow() {
  return typeof window !== "undefined";
}
function getNodeName(node) {
  if (isNode(node)) {
    return (node.nodeName || "").toLowerCase();
  }
  return "#document";
}
function getWindow(node) {
  var _node$ownerDocument;
  return (node == null || (_node$ownerDocument = node.ownerDocument) == null ? void 0 : _node$ownerDocument.defaultView) || window;
}
function getDocumentElement(node) {
  var _ref;
  return (_ref = (isNode(node) ? node.ownerDocument : node.document) || window.document) == null ? void 0 : _ref.documentElement;
}
function isNode(value) {
  if (!hasWindow()) {
    return false;
  }
  return value instanceof Node || value instanceof getWindow(value).Node;
}
function isElement2(value) {
  if (!hasWindow()) {
    return false;
  }
  return value instanceof Element || value instanceof getWindow(value).Element;
}
function isHTMLElement(value) {
  if (!hasWindow()) {
    return false;
  }
  return value instanceof HTMLElement || value instanceof getWindow(value).HTMLElement;
}
function isShadowRoot(value) {
  if (!hasWindow() || typeof ShadowRoot === "undefined") {
    return false;
  }
  return value instanceof ShadowRoot || value instanceof getWindow(value).ShadowRoot;
}
function isOverflowElement(element) {
  const {
    overflow,
    overflowX,
    overflowY,
    display
  } = getComputedStyle2(element);
  return /auto|scroll|overlay|hidden|clip/.test(overflow + overflowY + overflowX) && display !== "inline" && display !== "contents";
}
function isTableElement(element) {
  return /^(table|td|th)$/.test(getNodeName(element));
}
var topLayerSelectors = [":popover-open", ":modal"];
function isTopLayer(element) {
  if (typeof element.matches !== "function") {
    return false;
  }
  for (let i2 = 0; i2 < topLayerSelectors.length; ) {
    try {
      if (element.matches(topLayerSelectors[i2])) {
        return true;
      }
      i2++;
    } catch (_e2) {
      topLayerSelectors.splice(i2, 1);
    }
  }
  return false;
}
var willChangeRe = /transform|translate|scale|rotate|perspective|filter/;
var containRe = /paint|layout|strict|content/;
var isNotNone = (value) => !!value && value !== "none";
var isWebKitValue;
function isContainingBlock(elementOrCss) {
  const css = isElement2(elementOrCss) ? getComputedStyle2(elementOrCss) : elementOrCss;
  return isNotNone(css.transform) || isNotNone(css.translate) || isNotNone(css.scale) || isNotNone(css.rotate) || isNotNone(css.perspective) || !isWebKit() && (isNotNone(css.backdropFilter) || isNotNone(css.filter)) || willChangeRe.test(css.willChange || "") || containRe.test(css.contain || "");
}
function getContainingBlock(element) {
  let currentNode = getParentNode(element);
  while (isHTMLElement(currentNode) && !isLastTraversableNode(currentNode)) {
    if (isContainingBlock(currentNode)) {
      return currentNode;
    } else if (isTopLayer(currentNode)) {
      return null;
    }
    currentNode = getParentNode(currentNode);
  }
  return null;
}
function isWebKit() {
  if (isWebKitValue == null) {
    isWebKitValue = typeof CSS !== "undefined" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
  }
  return isWebKitValue;
}
function isLastTraversableNode(node) {
  return /^(html|body|#document)$/.test(getNodeName(node));
}
function getComputedStyle2(element) {
  return getWindow(element).getComputedStyle(element);
}
function getNodeScroll(element) {
  if (isElement2(element)) {
    return {
      scrollLeft: element.scrollLeft,
      scrollTop: element.scrollTop
    };
  }
  return {
    scrollLeft: element.scrollX,
    scrollTop: element.scrollY
  };
}
function getParentNode(node) {
  if (getNodeName(node) === "html") {
    return node;
  }
  const result = (
    // Step into the shadow DOM of the parent of a slotted node.
    node.assignedSlot || // DOM Element detected.
    node.parentNode || // ShadowRoot detected.
    isShadowRoot(node) && node.host || // Fallback.
    getDocumentElement(node)
  );
  return isShadowRoot(result) ? result.host : result;
}
function getNearestOverflowAncestor(node) {
  const parentNode = getParentNode(node);
  if (isLastTraversableNode(parentNode)) {
    return (node.ownerDocument || node).body || getDocumentElement(node);
  }
  if (isHTMLElement(parentNode) && isOverflowElement(parentNode)) {
    return parentNode;
  }
  return getNearestOverflowAncestor(parentNode);
}
function getOverflowAncestors(node, list, traverseIframes) {
  var _node$ownerDocument2;
  if (list === void 0) {
    list = [];
  }
  if (traverseIframes === void 0) {
    traverseIframes = true;
  }
  const scrollableAncestor = getNearestOverflowAncestor(node);
  const isBody = scrollableAncestor === ((_node$ownerDocument2 = node.ownerDocument) == null ? void 0 : _node$ownerDocument2.body) || scrollableAncestor === getDocumentElement(node);
  const win = getWindow(scrollableAncestor);
  if (isBody) {
    const frameElement = getFrameElement(win);
    return list.concat(
      win,
      win.visualViewport || [],
      // A template content document has neither a body nor a document element.
      scrollableAncestor && isOverflowElement(scrollableAncestor) ? scrollableAncestor : [],
      frameElement && traverseIframes ? getOverflowAncestors(frameElement) : []
    );
  } else {
    return list.concat(scrollableAncestor, getOverflowAncestors(scrollableAncestor, [], traverseIframes));
  }
}
function getFrameElement(win) {
  return win.parent && Object.getPrototypeOf(win.parent) ? win.frameElement : null;
}

// node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function getCssDimensions(element) {
  const css = getComputedStyle2(element);
  let width = parseFloat(css.width) || 0;
  let height = parseFloat(css.height) || 0;
  const hasOffset = isHTMLElement(element);
  const offsetWidth = hasOffset ? element.offsetWidth : width;
  const offsetHeight = hasOffset ? element.offsetHeight : height;
  const shouldFallback = round(width) !== offsetWidth || round(height) !== offsetHeight;
  if (shouldFallback) {
    width = offsetWidth;
    height = offsetHeight;
  }
  return {
    width,
    height,
    $: shouldFallback
  };
}
function unwrapElement(element) {
  return !isElement2(element) ? element.contextElement : element;
}
function getScale(element) {
  const domElement = unwrapElement(element);
  if (!isHTMLElement(domElement)) {
    return createCoords(1);
  }
  const rect = domElement.getBoundingClientRect();
  const {
    width,
    height,
    $: $2
  } = getCssDimensions(domElement);
  const x2 = ($2 ? round(rect.width) : rect.width) / width;
  const y2 = ($2 ? round(rect.height) : rect.height) / height;
  return {
    x: x2 && Number.isFinite(x2) ? x2 : 1,
    y: y2 && Number.isFinite(y2) ? y2 : 1
  };
}
var noOffsets = /* @__PURE__ */ createCoords(0);
function getVisualOffsets(element) {
  const win = getWindow(element);
  if (!isWebKit() || !win.visualViewport) {
    return noOffsets;
  }
  return {
    x: win.visualViewport.offsetLeft,
    y: win.visualViewport.offsetTop
  };
}
function shouldAddVisualOffsets(element, isFixed, floatingOffsetParent) {
  if (isFixed === void 0) {
    isFixed = false;
  }
  return !!floatingOffsetParent && isFixed && floatingOffsetParent === getWindow(element);
}
function getBoundingClientRect(element, includeScale, isFixedStrategy, offsetParent) {
  if (includeScale === void 0) {
    includeScale = false;
  }
  if (isFixedStrategy === void 0) {
    isFixedStrategy = false;
  }
  const clientRect = element.getBoundingClientRect();
  const domElement = unwrapElement(element);
  const scale = includeScale && (!offsetParent || isElement2(offsetParent)) ? getScale(offsetParent || element) : createCoords(1);
  const visualOffsets = shouldAddVisualOffsets(domElement, isFixedStrategy, offsetParent) ? getVisualOffsets(domElement) : createCoords(0);
  let x2 = (clientRect.left + visualOffsets.x) / scale.x;
  let y2 = (clientRect.top + visualOffsets.y) / scale.y;
  let width = clientRect.width / scale.x;
  let height = clientRect.height / scale.y;
  if (domElement && offsetParent) {
    const win = getWindow(domElement);
    const offsetWin = isElement2(offsetParent) ? getWindow(offsetParent) : offsetParent;
    let currentWin = win;
    let currentIFrame = getFrameElement(currentWin);
    while (currentIFrame && offsetWin !== currentWin) {
      const iframeScale = getScale(currentIFrame);
      const iframeRect = currentIFrame.getBoundingClientRect();
      const css = getComputedStyle2(currentIFrame);
      const left = iframeRect.left + (currentIFrame.clientLeft + parseFloat(css.paddingLeft)) * iframeScale.x;
      const top = iframeRect.top + (currentIFrame.clientTop + parseFloat(css.paddingTop)) * iframeScale.y;
      x2 *= iframeScale.x;
      y2 *= iframeScale.y;
      width *= iframeScale.x;
      height *= iframeScale.y;
      x2 += left;
      y2 += top;
      currentWin = getWindow(currentIFrame);
      currentIFrame = getFrameElement(currentWin);
    }
  }
  return rectToClientRect({
    width,
    height,
    x: x2,
    y: y2
  });
}
function getCurrentCSSZoom(element) {
  return element.currentCSSZoom || 1;
}
function getWindowScrollBarX(html, rect) {
  if (rect === void 0) {
    rect = html.getBoundingClientRect();
  }
  return rect.left + html.scrollLeft;
}
function getHTMLOffset(documentElement, scroll) {
  const htmlRect = documentElement.getBoundingClientRect();
  const x2 = htmlRect.left + scroll.scrollLeft - getWindowScrollBarX(documentElement, htmlRect);
  const y2 = htmlRect.top + scroll.scrollTop;
  return {
    x: x2,
    y: y2
  };
}
function convertOffsetParentRelativeRectToViewportRelativeRect(_ref) {
  let {
    elements,
    rect,
    offsetParent,
    strategy
  } = _ref;
  const isFixed = strategy === "fixed";
  const documentElement = getDocumentElement(offsetParent);
  if (offsetParent === documentElement) {
    return rect;
  }
  let scroll = {
    scrollLeft: 0,
    scrollTop: 0
  };
  let scale = createCoords(1);
  let offsetX = 0;
  let offsetY = 0;
  const isOffsetParentAnHTMLElement = isHTMLElement(offsetParent);
  if (isOffsetParentAnHTMLElement || !isFixed) {
    if (getNodeName(offsetParent) !== "body" || isOverflowElement(documentElement)) {
      scroll = getNodeScroll(offsetParent);
    }
    if (isOffsetParentAnHTMLElement) {
      const offsetRect = getBoundingClientRect(offsetParent);
      scale = getScale(offsetParent);
      offsetX = offsetRect.x + offsetParent.clientLeft * scale.x;
      offsetY = offsetRect.y + offsetParent.clientTop * scale.y;
    }
  }
  const htmlOffset = !isOffsetParentAnHTMLElement && !isFixed ? getHTMLOffset(documentElement, scroll) : createCoords(0);
  if (!isElement2(offsetParent) && elements) {
    scale = createCoords(getCurrentCSSZoom(elements.floating));
  }
  return {
    width: rect.width * scale.x,
    height: rect.height * scale.y,
    x: rect.x * scale.x - scroll.scrollLeft * (isOffsetParentAnHTMLElement ? scale.x : 1) + offsetX + htmlOffset.x,
    y: rect.y * scale.y - scroll.scrollTop * (isOffsetParentAnHTMLElement ? scale.y : 1) + offsetY + htmlOffset.y
  };
}
function getClientRects(element) {
  return element.getClientRects ? Array.from(element.getClientRects()) : [];
}
function getDocumentRect(html) {
  const scroll = getNodeScroll(html);
  const body = html.ownerDocument.body || html;
  const width = max(html.scrollWidth, html.clientWidth, body.scrollWidth, body.clientWidth);
  const height = max(html.scrollHeight, html.clientHeight, body.scrollHeight, body.clientHeight);
  let x2 = -scroll.scrollLeft + getWindowScrollBarX(html);
  const y2 = -scroll.scrollTop;
  if (getComputedStyle2(body).direction === "rtl") {
    x2 += max(html.clientWidth, body.clientWidth) - width;
  }
  return {
    width,
    height,
    x: x2,
    y: y2
  };
}
var SCROLLBAR_MAX = 25;
function getViewportRect(element, strategy, rootBoundary) {
  if (rootBoundary === void 0) {
    rootBoundary = "viewport";
  }
  const isLayoutViewport = rootBoundary === "layoutViewport";
  const win = getWindow(element);
  const html = getDocumentElement(element);
  const visualViewport = win.visualViewport;
  let width = html.clientWidth;
  let height = html.clientHeight;
  let x2 = 0;
  let y2 = 0;
  if (visualViewport) {
    const layoutRelativeClientCoords = !isWebKit() || strategy === "fixed";
    if (isLayoutViewport) {
      if (!layoutRelativeClientCoords) {
        x2 = -visualViewport.offsetLeft;
        y2 = -visualViewport.offsetTop;
      }
    } else {
      width = visualViewport.width;
      height = visualViewport.height;
      if (layoutRelativeClientCoords) {
        x2 = visualViewport.offsetLeft;
        y2 = visualViewport.offsetTop;
      }
    }
  }
  const htmlRect = html.getBoundingClientRect();
  const windowScrollbarX = getWindowScrollBarX(html, htmlRect);
  const reservedWidth = win.document.compatMode === "BackCompat" ? width - html.clientWidth : html.clientWidth - html.offsetWidth * getCurrentCSSZoom(html);
  if (windowScrollbarX <= 0 && reservedWidth > 0 && reservedWidth / getCurrentCSSZoom(html.ownerDocument.body || html) <= SCROLLBAR_MAX) {
    const scrollbarGutter = getComputedStyle2(html).scrollbarGutter;
    if (scrollbarGutter && scrollbarGutter !== "auto") {
      width -= reservedWidth;
    }
  }
  return {
    width,
    height,
    x: x2,
    y: y2
  };
}
function getInnerBoundingClientRect(element, strategy) {
  const clientRect = getBoundingClientRect(element, true, strategy === "fixed");
  const top = clientRect.top + element.clientTop;
  const left = clientRect.left + element.clientLeft;
  const scale = getScale(element);
  const width = element.clientWidth * scale.x;
  const height = element.clientHeight * scale.y;
  const x2 = left * scale.x;
  const y2 = top * scale.y;
  return {
    width,
    height,
    x: x2,
    y: y2
  };
}
function getClientRectFromClippingAncestor(element, clippingAncestor, strategy) {
  let rect;
  if (clippingAncestor === "viewport" || clippingAncestor === "layoutViewport") {
    rect = getViewportRect(element, strategy, clippingAncestor);
  } else if (clippingAncestor === "document") {
    rect = getDocumentRect(getDocumentElement(element));
  } else if (isElement2(clippingAncestor)) {
    rect = getInnerBoundingClientRect(clippingAncestor, strategy);
  } else {
    const visualOffsets = getVisualOffsets(element);
    rect = {
      x: clippingAncestor.x - visualOffsets.x,
      y: clippingAncestor.y - visualOffsets.y,
      width: clippingAncestor.width,
      height: clippingAncestor.height
    };
  }
  return rectToClientRect(rect);
}
function getClippingElementAncestors(element, cache) {
  const cachedResult = cache.get(element);
  if (cachedResult) {
    return cachedResult;
  }
  let result = getOverflowAncestors(element, [], false).filter((el) => isElement2(el) && !isLastTraversableNode(el));
  let lastKeptComputedStyle = null;
  const elementIsFixed = getComputedStyle2(element).position === "fixed";
  let currentNode = elementIsFixed ? getParentNode(element) : element;
  while (isElement2(currentNode) && !isLastTraversableNode(currentNode)) {
    const computedStyle = getComputedStyle2(currentNode);
    const currentNodeIsContaining = isContainingBlock(currentNode);
    const lastPosition = lastKeptComputedStyle ? lastKeptComputedStyle.position : elementIsFixed ? "fixed" : "";
    const shouldDropCurrentNode = !currentNodeIsContaining && (lastPosition === "fixed" || lastPosition === "absolute" && computedStyle.position === "static");
    if (shouldDropCurrentNode) {
      result = result.filter((ancestor) => ancestor !== currentNode);
    } else {
      lastKeptComputedStyle = computedStyle;
    }
    if (isTopLayer(currentNode)) {
      const externalAncestors = getOverflowAncestors(currentNode, [], false);
      result = result.filter((ancestor) => !externalAncestors.includes(ancestor));
      break;
    }
    currentNode = getParentNode(currentNode);
  }
  cache.set(element, result);
  return result;
}
function getClippingRect(_ref) {
  let {
    element,
    boundary,
    rootBoundary,
    strategy
  } = _ref;
  const elementClippingAncestors = boundary === "clippingAncestors" ? isTopLayer(element) ? [] : getClippingElementAncestors(element, this._c) : [].concat(boundary);
  const clippingAncestors = [...elementClippingAncestors, rootBoundary];
  const firstRect = getClientRectFromClippingAncestor(element, clippingAncestors[0], strategy);
  let top = firstRect.top;
  let right = firstRect.right;
  let bottom = firstRect.bottom;
  let left = firstRect.left;
  for (let i2 = 1; i2 < clippingAncestors.length; i2++) {
    const rect = getClientRectFromClippingAncestor(element, clippingAncestors[i2], strategy);
    top = max(rect.top, top);
    right = min(rect.right, right);
    bottom = min(rect.bottom, bottom);
    left = max(rect.left, left);
  }
  return {
    width: right - left,
    height: bottom - top,
    x: left,
    y: top
  };
}
function getDimensions(element) {
  const {
    width,
    height
  } = getCssDimensions(element);
  return {
    width,
    height
  };
}
function getRectRelativeToOffsetParent(element, offsetParent, strategy, floating) {
  const isOffsetParentAnHTMLElement = isHTMLElement(offsetParent);
  const documentElement = getDocumentElement(offsetParent);
  const isFixed = strategy === "fixed";
  const rect = getBoundingClientRect(element, true, isFixed, offsetParent);
  let scroll = {
    scrollLeft: 0,
    scrollTop: 0
  };
  let offsetX = 0;
  let offsetY = 0;
  if (isOffsetParentAnHTMLElement || !isFixed) {
    if (getNodeName(offsetParent) !== "body" || isOverflowElement(documentElement)) {
      scroll = getNodeScroll(offsetParent);
    }
    if (isOffsetParentAnHTMLElement) {
      const offsetRect = getBoundingClientRect(offsetParent, true, isFixed, offsetParent);
      offsetX = offsetRect.x + offsetParent.clientLeft;
      offsetY = offsetRect.y + offsetParent.clientTop;
    }
  }
  if (!isOffsetParentAnHTMLElement) {
    offsetX = getWindowScrollBarX(documentElement);
  }
  const htmlOffset = !isOffsetParentAnHTMLElement && !isFixed ? getHTMLOffset(documentElement, scroll) : createCoords(0);
  const zoom = isElement2(offsetParent) ? 1 : getCurrentCSSZoom(floating);
  return {
    x: (rect.left + scroll.scrollLeft - offsetX - htmlOffset.x) / zoom,
    y: (rect.top + scroll.scrollTop - offsetY - htmlOffset.y) / zoom,
    width: rect.width / zoom,
    height: rect.height / zoom
  };
}
function isStaticPositioned(element) {
  return getComputedStyle2(element).position === "static";
}
function getTrueOffsetParent(element, polyfill) {
  if (!isHTMLElement(element) || getComputedStyle2(element).position === "fixed") {
    return null;
  }
  if (polyfill) {
    return polyfill(element);
  }
  let rawOffsetParent = element.offsetParent;
  if (getDocumentElement(element) === rawOffsetParent) {
    rawOffsetParent = rawOffsetParent.ownerDocument.body;
  }
  return rawOffsetParent;
}
function getOffsetParent(element, polyfill) {
  const win = getWindow(element);
  if (isTopLayer(element)) {
    return win;
  }
  if (!isHTMLElement(element)) {
    let svgOffsetParent = getParentNode(element);
    while (svgOffsetParent && !isLastTraversableNode(svgOffsetParent)) {
      if (isElement2(svgOffsetParent) && !isStaticPositioned(svgOffsetParent)) {
        return svgOffsetParent;
      }
      svgOffsetParent = getParentNode(svgOffsetParent);
    }
    return win;
  }
  let offsetParent = getTrueOffsetParent(element, polyfill);
  while (offsetParent && isTableElement(offsetParent) && isStaticPositioned(offsetParent)) {
    offsetParent = getTrueOffsetParent(offsetParent, polyfill);
  }
  if (offsetParent && isLastTraversableNode(offsetParent) && isStaticPositioned(offsetParent) && !isContainingBlock(offsetParent)) {
    return win;
  }
  return offsetParent || getContainingBlock(element) || win;
}
var getElementRects = async function(data) {
  const getOffsetParentFn = this.getOffsetParent || getOffsetParent;
  const getDimensionsFn = this.getDimensions;
  const floatingDimensions = await getDimensionsFn(data.floating);
  return {
    reference: getRectRelativeToOffsetParent(data.reference, await getOffsetParentFn(data.floating), data.strategy, data.floating),
    floating: {
      x: 0,
      y: 0,
      width: floatingDimensions.width,
      height: floatingDimensions.height
    }
  };
};
function isRTL2(element) {
  return getComputedStyle2(element).direction === "rtl";
}
var platform = {
  convertOffsetParentRelativeRectToViewportRelativeRect,
  getDocumentElement,
  getClippingRect,
  getOffsetParent,
  getElementRects,
  getClientRects,
  getDimensions,
  getScale,
  isElement: isElement2,
  isRTL: isRTL2
};
function rectsAreEqual(a2, b2) {
  return a2.x === b2.x && a2.y === b2.y && a2.width === b2.width && a2.height === b2.height;
}
function observeMove(element, onMove, ancestorResize) {
  let io = null;
  let timeoutId;
  const root = getDocumentElement(element);
  function cleanup() {
    var _io;
    clearTimeout(timeoutId);
    (_io = io) == null || _io.disconnect();
    io = null;
  }
  function refresh(skip, threshold) {
    if (skip === void 0) {
      skip = false;
    }
    if (threshold === void 0) {
      threshold = 1;
    }
    cleanup();
    const elementRectForRootMargin = element.getBoundingClientRect();
    const {
      left,
      top,
      width,
      height
    } = elementRectForRootMargin;
    if (!skip) {
      onMove();
    }
    if (!width || !height) {
      return;
    }
    const insetTop = floor(top);
    const insetRight = floor(root.clientWidth - (left + width));
    const insetBottom = floor(root.clientHeight - (top + height));
    const insetLeft = floor(left);
    const rootMargin = -insetTop + "px " + -insetRight + "px " + -insetBottom + "px " + -insetLeft + "px";
    const options = {
      rootMargin,
      threshold: clamp(0, threshold, 1) || 1
    };
    let isFirstUpdate = true;
    function handleObserve(entries) {
      const ratio = entries[0].intersectionRatio;
      if (!rectsAreEqual(elementRectForRootMargin, element.getBoundingClientRect())) {
        return refresh();
      }
      if (ratio !== threshold) {
        if (!isFirstUpdate) {
          return refresh();
        }
        if (!ratio) {
          timeoutId = setTimeout(() => {
            refresh(false, 1e-7);
          }, 1e3);
        } else {
          refresh(false, ratio);
        }
      }
      isFirstUpdate = false;
    }
    try {
      io = new IntersectionObserver(handleObserve, {
        ...options,
        // Handle <iframe>s
        root: root.ownerDocument
      });
    } catch (_e2) {
      io = new IntersectionObserver(handleObserve, options);
    }
    io.observe(element);
  }
  const win = getWindow(element);
  const handleResize = () => refresh(ancestorResize);
  win.addEventListener("resize", handleResize);
  refresh(true);
  return () => {
    win.removeEventListener("resize", handleResize);
    cleanup();
  };
}
function autoUpdate(reference, floating, update, options) {
  if (options === void 0) {
    options = {};
  }
  const {
    ancestorScroll = true,
    ancestorResize = true,
    elementResize = typeof ResizeObserver === "function",
    layoutShift = typeof IntersectionObserver === "function",
    animationFrame = false
  } = options;
  const referenceEl = unwrapElement(reference);
  const ancestors = ancestorScroll || ancestorResize ? [...referenceEl ? getOverflowAncestors(referenceEl) : [], ...floating ? getOverflowAncestors(floating) : []] : [];
  ancestors.forEach((ancestor) => {
    ancestorScroll && ancestor.addEventListener("scroll", update);
    ancestorResize && ancestor.addEventListener("resize", update);
  });
  const cleanupIo = referenceEl && layoutShift ? observeMove(referenceEl, update, ancestorResize) : null;
  let reobserveFrame = -1;
  let resizeObserver = null;
  let floatingWidth = -1;
  let floatingHeight = -1;
  let reobserveAfterReferenceResize = false;
  if (elementResize) {
    resizeObserver = new ResizeObserver((entries) => {
      let changed = false;
      let referenceResized = false;
      entries.forEach((_ref) => {
        let {
          target,
          contentRect
        } = _ref;
        if (target !== floating) {
          changed = true;
          referenceResized = true;
          return;
        }
        if (reobserveAfterReferenceResize) {
          reobserveAfterReferenceResize = false;
          changed = true;
        }
        const {
          width,
          height
        } = contentRect;
        if (width !== floatingWidth || height !== floatingHeight) {
          changed = true;
        }
        floatingWidth = width;
        floatingHeight = height;
      });
      if (!changed) {
        return;
      }
      if (resizeObserver && floating) {
        resizeObserver.unobserve(floating);
        cancelAnimationFrame(reobserveFrame);
        reobserveFrame = requestAnimationFrame(() => {
          var _resizeObserver;
          (_resizeObserver = resizeObserver) == null || _resizeObserver.observe(floating);
        });
        reobserveAfterReferenceResize = referenceResized;
      }
      update();
    });
    if (referenceEl && !animationFrame) {
      resizeObserver.observe(referenceEl);
    }
    if (floating) {
      resizeObserver.observe(floating);
    }
  }
  let frameId;
  let prevRefRect = null;
  let animationFrameStopped = false;
  if (animationFrame) {
    frameLoop();
  }
  function frameLoop() {
    const nextRefRect = getBoundingClientRect(reference);
    if (prevRefRect && !rectsAreEqual(prevRefRect, nextRefRect)) {
      update();
    }
    prevRefRect = nextRefRect;
    if (!animationFrameStopped) {
      frameId = requestAnimationFrame(frameLoop);
    }
  }
  update();
  return () => {
    var _resizeObserver2;
    ancestors.forEach((ancestor) => {
      ancestorScroll && ancestor.removeEventListener("scroll", update);
      ancestorResize && ancestor.removeEventListener("resize", update);
    });
    cleanupIo == null || cleanupIo();
    (_resizeObserver2 = resizeObserver) == null || _resizeObserver2.disconnect();
    resizeObserver = null;
    if (animationFrame) {
      animationFrameStopped = true;
      cancelAnimationFrame(frameId);
    }
  };
}
var offset2 = offset;
var shift2 = shift;
var flip2 = flip;
var size2 = size;
var arrow2 = arrow;
var computePosition2 = (reference, floating, options) => {
  const cache = /* @__PURE__ */ new Map();
  const mergedOptions = options != null ? options : {};
  const platformWithCache = {
    ...platform,
    ...mergedOptions.platform,
    _c: cache
  };
  return computePosition(reference, floating, {
    ...mergedOptions,
    platform: platformWithCache
  });
};

// node_modules/bootstrap/js/dist/util/floating-ui.js
var BREAKPOINTS = {
  sm: 576,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536
};
var parseResponsivePlacement = (placementString, defaultPlacement = "bottom") => {
  if (!placementString || !placementString.includes(":")) return null;
  const parts = placementString.split(/\s+/);
  const placements2 = { xs: defaultPlacement };
  for (const part of parts) if (part.includes(":")) {
    const [breakpoint, placement] = part.split(":");
    if (BREAKPOINTS[breakpoint] !== void 0) placements2[breakpoint] = placement;
  } else placements2.xs = part;
  return placements2;
};
var getResponsivePlacement = (responsivePlacements, defaultPlacement = "bottom") => {
  if (!responsivePlacements) return defaultPlacement;
  const viewportWidth = window.innerWidth;
  let activePlacement = responsivePlacements.xs || defaultPlacement;
  for (const breakpoint of [
    "sm",
    "md",
    "lg",
    "xl",
    "2xl"
  ]) if (viewportWidth >= BREAKPOINTS[breakpoint] && responsivePlacements[breakpoint]) activePlacement = responsivePlacements[breakpoint];
  return activePlacement;
};
var createBreakpointListeners = (callback) => {
  const listeners = [];
  for (const breakpoint of Object.keys(BREAKPOINTS)) {
    const minWidth = BREAKPOINTS[breakpoint];
    const mql = window.matchMedia(`(min-width: ${minWidth}px)`);
    mql.addEventListener("change", callback);
    listeners.push({
      mql,
      handler: callback
    });
  }
  return listeners;
};
var disposeBreakpointListeners = (listeners) => {
  for (const { mql, handler } of listeners) mql.removeEventListener("change", handler);
};
var toFloatingOffset = (value) => {
  return Array.isArray(value) ? {
    mainAxis: value[1] || 0,
    crossAxis: value[0] || 0
  } : value;
};

// node_modules/bootstrap/js/dist/menu.js
var NAME5 = "menu";
var EVENT_KEY5 = `.bs.menu`;
var DATA_API_KEY4 = ".data-api";
var ESCAPE_KEY = "Escape";
var TAB_KEY = "Tab";
var ARROW_UP_KEY = "ArrowUp";
var ARROW_DOWN_KEY = "ArrowDown";
var ARROW_LEFT_KEY2 = "ArrowLeft";
var ARROW_RIGHT_KEY2 = "ArrowRight";
var HOME_KEY = "Home";
var END_KEY = "End";
var ENTER_KEY = "Enter";
var SPACE_KEY = " ";
var ITEM_NAVIGATION_KEYS = /* @__PURE__ */ new Set([
  ARROW_UP_KEY,
  ARROW_DOWN_KEY,
  ARROW_LEFT_KEY2,
  ARROW_RIGHT_KEY2,
  HOME_KEY,
  END_KEY
]);
var RIGHT_MOUSE_BUTTON = 2;
var SUBMENU_CLOSE_DELAY = 100;
var EVENT_HIDE2 = `hide${EVENT_KEY5}`;
var EVENT_HIDDEN2 = `hidden${EVENT_KEY5}`;
var EVENT_SHOW2 = `show${EVENT_KEY5}`;
var EVENT_SHOWN2 = `shown${EVENT_KEY5}`;
var EVENT_CLICK_DATA_API4 = `click${EVENT_KEY5}${DATA_API_KEY4}`;
var EVENT_KEYDOWN_DATA_API = `keydown${EVENT_KEY5}${DATA_API_KEY4}`;
var EVENT_KEYUP_DATA_API = `keyup${EVENT_KEY5}${DATA_API_KEY4}`;
var EVENT_TOUCH_MOUSEOVER = `mouseover${EVENT_KEY5}`;
var CLASS_NAME_SHOW3 = "show";
var CLASS_NAME_MENU_BACK = "menu-back";
var SELECTOR_DATA_TOGGLE3 = '[data-bs-toggle="menu"]:not(.disabled):not(:disabled)';
var SELECTOR_MENU = ".menu";
var SELECTOR_SUBMENU = ".submenu";
var SELECTOR_SUBMENU_TOGGLE = ".submenu > .menu-item";
var SELECTOR_NAVBAR_NAV = ".navbar-nav";
var SELECTOR_VISIBLE_ITEMS = ".menu-item:not(.disabled):not(:disabled)";
var SELECTOR_TAB_STOPS = ":is(a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]):not(:disabled, .disabled)";
var DEFAULT_PLACEMENT = "bottom-start";
var SUBMENU_PLACEMENT = "end-start";
var resolveLogicalPlacement = (placement) => {
  if (isRTL()) return placement.replace(/^start(?=-|$)/, "right").replace(/^end(?=-|$)/, "left");
  return placement.replace(/^start(?=-|$)/, "left").replace(/^end(?=-|$)/, "right");
};
var triangleSign = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
var Default3 = {
  autoClose: true,
  boundary: "clippingParents",
  container: false,
  display: "dynamic",
  offset: [0, 2],
  floatingConfig: null,
  menu: null,
  placement: DEFAULT_PLACEMENT,
  reference: "toggle",
  strategy: "absolute",
  submenuTrigger: "both",
  submenuDelay: SUBMENU_CLOSE_DELAY
};
var DefaultType3 = {
  autoClose: "(boolean|string)",
  boundary: "(string|element)",
  container: "(string|element|boolean)",
  display: "string",
  offset: "(array|string|function)",
  floatingConfig: "(null|object|function)",
  menu: "(null|element)",
  placement: "string",
  reference: "(string|element|object)",
  strategy: "string",
  submenuTrigger: "string",
  submenuDelay: "number"
};
var Menu = class Menu2 extends BaseComponent {
  static _openInstances = /* @__PURE__ */ new Set();
  constructor(element, config) {
    if (typeof computePosition2 === "undefined") throw new TypeError("Bootstrap's menus require Floating UI (https://floating-ui.com)");
    super(element, config);
    this._floatingCleanup = null;
    this._mediaQueryListeners = [];
    this._responsivePlacements = null;
    this._parent = this._element.parentNode;
    this._openSubmenus = /* @__PURE__ */ new Map();
    this._submenuCloseTimeouts = /* @__PURE__ */ new Map();
    this._hoverIntentData = null;
    this._submenuPointerType = "mouse";
    this._touchMouseover = () => noop();
    this._touchMouseoverTargets = /* @__PURE__ */ new Set();
    this._menu = this._config.menu || this._findMenu();
    if (!this._config.menu && this._menu) this._parent = this._findWrapper(this._menu);
    this._isSubmenu = this._parent.classList?.contains("submenu");
    this._menuOriginalParent = this._menu?.parentNode;
    this._menuOriginalNextSibling = null;
    this._parseResponsivePlacements();
    this._setupSubmenuListeners();
    this._initSubmenuTriggers();
  }
  static get Default() {
    return Default3;
  }
  static get DefaultType() {
    return DefaultType3;
  }
  static get NAME() {
    return NAME5;
  }
  toggle() {
    return this._isShown() ? this.hide() : this.show();
  }
  show() {
    return this._show();
  }
  async _show(focus) {
    if (isDisabled(this._element) || this._isShown()) return;
    const relatedTarget = { relatedTarget: this._element };
    if (EventHandler.trigger(this._element, EVENT_SHOW2, relatedTarget).defaultPrevented) return;
    this._moveMenuToContainer();
    this._disposeFloating();
    this._submenuPointerType = "mouse";
    if ("ontouchstart" in document.documentElement && !this._parent.closest(SELECTOR_NAVBAR_NAV)) for (const element of document.body.children) {
      EventHandler.on(element, EVENT_TOUCH_MOUSEOVER, this._touchMouseover);
      this._touchMouseoverTargets.add(element);
    }
    this._element.setAttribute("aria-expanded", "true");
    this._menu.classList.add(CLASS_NAME_SHOW3);
    this._element.classList.add(CLASS_NAME_SHOW3);
    if (this._parent) this._parent.classList.add(CLASS_NAME_SHOW3);
    this._syncSubmenuLayout();
    this._createFloating();
    Menu2._openInstances.add(this);
    if (focus) focus();
    else this._element.focus({ focusVisible: false });
    if (!this._element || !this._isShown()) return;
    await this._queueCallback(() => {
      if (this._menu && this._isShown()) EventHandler.trigger(this._element, EVENT_SHOWN2, relatedTarget);
    }, this._menu, this._isAnimated());
  }
  async hide() {
    if (isDisabled(this._element) || !this._isShown()) return;
    const relatedTarget = { relatedTarget: this._element };
    await this._completeHide(relatedTarget);
  }
  dispose() {
    this._removeTouchMouseoverListeners();
    EventHandler.off(this._menu, EVENT_KEY5);
    this._disposeFloating();
    this._clearSize();
    this._restoreMenuToOriginalParent();
    this._disposeMediaQueryListeners();
    this._closeAllSubmenus();
    this._clearAllSubmenuTimeouts();
    Menu2._openInstances.delete(this);
    super.dispose();
  }
  update() {
    if (this._floatingCleanup) this._updateFloatingPosition();
  }
  _findMenu() {
    const wrapper = SelectorEngine.closest(this._element, `:has(${SELECTOR_MENU})`);
    return SelectorEngine.next(this._element, SELECTOR_MENU)[0] || SelectorEngine.prev(this._element, SELECTOR_MENU)[0] || SelectorEngine.findOne(SELECTOR_MENU, wrapper || this._parent);
  }
  _findWrapper(menu) {
    let wrapper = this._element.parentNode;
    while (wrapper instanceof Element && !wrapper.contains(menu)) wrapper = wrapper.parentNode;
    return wrapper instanceof Element ? wrapper : this._element.parentNode;
  }
  async _completeHide(relatedTarget) {
    if (EventHandler.trigger(this._element, EVENT_HIDE2, relatedTarget).defaultPrevented) return;
    this._closeAllSubmenus();
    this._removeTouchMouseoverListeners();
    this._menu.classList.remove(CLASS_NAME_SHOW3);
    this._element.classList.remove(CLASS_NAME_SHOW3);
    if (this._parent) this._parent.classList.remove(CLASS_NAME_SHOW3);
    this._element.setAttribute("aria-expanded", "false");
    Menu2._openInstances.delete(this);
    await this._queueCallback(() => {
      if (!this._menu || this._isShown()) return;
      this._disposeFloating();
      this._clearSize();
      this._restoreMenuToOriginalParent();
      Manipulator.removeDataAttribute(this._menu, "placement");
      Manipulator.removeDataAttribute(this._menu, "display");
      EventHandler.trigger(this._element, EVENT_HIDDEN2, relatedTarget);
    }, this._menu, this._isAnimated());
  }
  _removeTouchMouseoverListeners() {
    for (const element of this._touchMouseoverTargets) EventHandler.off(element, EVENT_TOUCH_MOUSEOVER, this._touchMouseover);
    this._touchMouseoverTargets.clear();
  }
  _getConfig(config) {
    config = super._getConfig(config);
    if (typeof config.reference === "object" && !isElement(config.reference) && typeof config.reference.getBoundingClientRect !== "function") throw new TypeError(`${NAME5.toUpperCase()}: Option "reference" provided type "object" without a required "getBoundingClientRect" method.`);
    return config;
  }
  _createFloating() {
    if (this._config.display === "static") {
      Manipulator.setDataAttribute(this._menu, "display", "static");
      return;
    }
    let referenceElement = this._element;
    if (this._config.reference === "parent") referenceElement = this._parent;
    else if (isElement(this._config.reference)) referenceElement = getElement(this._config.reference);
    else if (typeof this._config.reference === "object") referenceElement = this._config.reference;
    this._floatingCleanup = autoUpdate(referenceElement, this._menu, () => this._updateFloatingPosition(referenceElement));
  }
  async _updateFloatingPosition(referenceElement = null) {
    if (!this._menu) return;
    if (!referenceElement) if (this._config.reference === "parent") referenceElement = this._parent;
    else if (isElement(this._config.reference)) referenceElement = getElement(this._config.reference);
    else if (typeof this._config.reference === "object") referenceElement = this._config.reference;
    else referenceElement = this._element;
    const placement = this._getPlacement();
    const middleware = this._getFloatingMiddleware();
    const floatingConfig = this._getFloatingConfig(placement, middleware);
    await this._applyFloatingPosition(referenceElement, this._menu, floatingConfig.placement, floatingConfig.middleware, floatingConfig.strategy);
  }
  _isShown() {
    return this._menu.classList.contains(CLASS_NAME_SHOW3);
  }
  _isAnimated() {
    return getTransitionDurationFromElement(this._menu) > 0;
  }
  _getPlacement() {
    const placement = this._responsivePlacements ? getResponsivePlacement(this._responsivePlacements, DEFAULT_PLACEMENT) : this._config.placement;
    return resolveLogicalPlacement(placement);
  }
  _parseResponsivePlacements() {
    this._responsivePlacements = parseResponsivePlacement(this._config.placement, DEFAULT_PLACEMENT);
    if (this._responsivePlacements) this._setupMediaQueryListeners();
  }
  _setupMediaQueryListeners() {
    this._disposeMediaQueryListeners();
    this._mediaQueryListeners = createBreakpointListeners(() => {
      if (this._isShown()) this._updateFloatingPosition();
    });
  }
  _disposeMediaQueryListeners() {
    disposeBreakpointListeners(this._mediaQueryListeners);
    this._mediaQueryListeners = [];
  }
  _getOffset() {
    const { offset: offsetConfig } = this._config;
    if (typeof offsetConfig === "string") return offsetConfig.split(",").map((value) => Number.parseInt(value, 10));
    if (typeof offsetConfig === "function") return ({ placement, rects }) => {
      return toFloatingOffset(offsetConfig({
        placement,
        reference: rects.reference,
        floating: rects.floating
      }, this._element));
    };
    return offsetConfig;
  }
  _getFloatingMiddleware() {
    const offsetValue = this._getOffset();
    const boundary = this._config.boundary === "clippingParents" ? "clippingAncestors" : this._config.boundary;
    return [
      offset2(typeof offsetValue === "function" ? offsetValue : toFloatingOffset(offsetValue)),
      flip2({
        boundary,
        fallbackPlacements: this._getFallbackPlacements()
      }),
      shift2({ boundary }),
      size2({
        boundary,
        apply: ({ availableWidth, availableHeight, elements }) => {
          if (this._menu !== elements.floating || !this._isShown() || getComputedStyle(this._menu).position === "static") return;
          this._menu.style.setProperty("--bs-menu-available-width", `${Math.max(0, Math.floor(availableWidth))}px`);
          this._menu.style.setProperty("--bs-menu-available-height", `${Math.max(0, Math.floor(availableHeight))}px`);
          this._syncSubmenuLayout();
        }
      })
    ];
  }
  _syncSubmenuLayout() {
    if (!this._openSubmenus.size) this._menu.toggleAttribute("data-bs-menu-constrained", this._menu.scrollHeight > this._menu.clientHeight);
    else if (this._usesStackedSubmenus() && this._menu.scrollHeight > this._menu.clientHeight) this._menu.setAttribute("data-bs-menu-constrained", "");
    const { overflowX, overflowY } = getComputedStyle(this._menu);
    this._menu.toggleAttribute("data-bs-menu-stacked", overflowX !== "visible" || overflowY !== "visible");
  }
  _clearSize() {
    if (this._menu) {
      this._menu.style.removeProperty("--bs-menu-available-width");
      this._menu.style.removeProperty("--bs-menu-available-height");
      this._menu.removeAttribute("data-bs-menu-constrained");
      this._menu.removeAttribute("data-bs-menu-stacked");
    }
  }
  _getFallbackPlacements() {
    return {
      bottom: [
        "top",
        "bottom-start",
        "bottom-end",
        "top-start",
        "top-end"
      ],
      "bottom-start": [
        "top-start",
        "bottom-end",
        "top-end"
      ],
      "bottom-end": [
        "top-end",
        "bottom-start",
        "top-start"
      ],
      top: [
        "bottom",
        "top-start",
        "top-end",
        "bottom-start",
        "bottom-end"
      ],
      "top-start": [
        "bottom-start",
        "top-end",
        "bottom-end"
      ],
      "top-end": [
        "bottom-end",
        "top-start",
        "bottom-start"
      ],
      right: [
        "left",
        "right-start",
        "right-end",
        "left-start",
        "left-end"
      ],
      "right-start": [
        "left-start",
        "right-end",
        "left-end",
        "top-start",
        "bottom-start"
      ],
      "right-end": [
        "left-end",
        "right-start",
        "left-start",
        "top-end",
        "bottom-end"
      ],
      left: [
        "right",
        "left-start",
        "left-end",
        "right-start",
        "right-end"
      ],
      "left-start": [
        "right-start",
        "left-end",
        "right-end",
        "top-start",
        "bottom-start"
      ],
      "left-end": [
        "right-end",
        "left-start",
        "right-start",
        "top-end",
        "bottom-end"
      ]
    }[this._getPlacement()] || [
      "top",
      "bottom",
      "right",
      "left"
    ];
  }
  _getFloatingConfig(placement, middleware) {
    const defaultConfig = {
      placement,
      middleware,
      strategy: this._config.strategy
    };
    return {
      ...defaultConfig,
      ...execute(this._config.floatingConfig, [void 0, defaultConfig])
    };
  }
  _disposeFloating() {
    if (this._floatingCleanup) {
      this._floatingCleanup();
      this._floatingCleanup = null;
    }
  }
  _getContainer() {
    const { container } = this._config;
    if (container === false) return null;
    return container === true ? document.body : getElement(container);
  }
  _moveMenuToContainer() {
    const container = this._getContainer();
    if (!container || !this._menu) return;
    if (this._menu.parentNode !== container) {
      this._menuOriginalNextSibling = this._menu.nextSibling;
      container.append(this._menu);
    }
  }
  _restoreMenuToOriginalParent() {
    if (!this._menuOriginalParent || !this._menu) return;
    if (this._menu.parentNode !== this._menuOriginalParent) {
      const nextSibling = this._menuOriginalNextSibling;
      this._menuOriginalParent.insertBefore(this._menu, nextSibling?.parentNode === this._menuOriginalParent ? nextSibling : null);
    }
  }
  async _applyFloatingPosition(reference, floating, placement, middleware, strategy = "absolute") {
    if (!floating.isConnected) return null;
    const { x: x2, y: y2, placement: finalPlacement } = await computePosition2(reference, floating, {
      placement,
      middleware,
      strategy
    });
    if (!floating.isConnected) return null;
    Object.assign(floating.style, {
      position: strategy,
      left: `${x2}px`,
      top: `${y2}px`,
      margin: "0"
    });
    Manipulator.setDataAttribute(floating, "placement", finalPlacement);
    return finalPlacement;
  }
  _setupSubmenuListeners() {
    if (this._config.submenuTrigger === "hover" || this._config.submenuTrigger === "both") {
      EventHandler.on(this._menu, `mouseenter${EVENT_KEY5}`, SELECTOR_SUBMENU_TOGGLE, (event) => {
        this._onSubmenuTriggerEnter(event);
      });
      EventHandler.on(this._menu, `mouseleave${EVENT_KEY5}`, SELECTOR_SUBMENU, (event) => {
        this._onSubmenuLeave(event);
      });
      EventHandler.on(this._menu, `mousemove${EVENT_KEY5}`, (event) => {
        this._trackMousePosition(event);
      });
    }
    if (this._config.submenuTrigger === "both") EventHandler.on(this._menu, `pointerover${EVENT_KEY5}`, (event) => {
      this._submenuPointerType = event.pointerType;
    });
    if ([
      "click",
      "hover",
      "both"
    ].includes(this._config.submenuTrigger)) EventHandler.on(this._menu, `click${EVENT_KEY5}`, SELECTOR_SUBMENU_TOGGLE, (event) => {
      if (this._config.submenuTrigger !== "hover" || this._usesStackedSubmenus()) this._onSubmenuTriggerClick(event);
    });
  }
  _usesStackedSubmenus() {
    return getComputedStyle(this._menu).getPropertyValue("--bs-menu-stack-submenus") === "1";
  }
  _onSubmenuTriggerEnter(event) {
    if (this._submenuPointerType !== "mouse" || this._usesStackedSubmenus()) return;
    const trigger2 = event.target.closest(SELECTOR_SUBMENU_TOGGLE);
    if (!trigger2) return;
    const submenuWrapper = trigger2.closest(SELECTOR_SUBMENU);
    const submenu = SelectorEngine.findOne(SELECTOR_MENU, submenuWrapper);
    if (!submenu) return;
    this._cancelSubmenuCloseTimeout(submenu);
    this._closeSiblingSubmenus(submenuWrapper);
    this._openSubmenu(trigger2, submenu, submenuWrapper);
  }
  _onSubmenuLeave(event) {
    if (this._submenuPointerType !== "mouse" || this._usesStackedSubmenus()) return;
    const submenuWrapper = event.target.closest(SELECTOR_SUBMENU);
    const submenu = SelectorEngine.findOne(SELECTOR_MENU, submenuWrapper);
    if (!submenu || !this._openSubmenus.has(submenu)) return;
    if (this._isMovingTowardSubmenu(event, submenu)) return;
    this._scheduleSubmenuClose(submenu, submenuWrapper);
  }
  _onSubmenuTriggerClick(event) {
    const trigger2 = event.target.closest(SELECTOR_SUBMENU_TOGGLE);
    if (!trigger2) return;
    event.preventDefault();
    event.stopPropagation();
    const submenuWrapper = trigger2.closest(SELECTOR_SUBMENU);
    const submenu = SelectorEngine.findOne(SELECTOR_MENU, submenuWrapper);
    if (!submenu) return;
    if (this._openSubmenus.has(submenu)) this._closeSubmenu(submenu, submenuWrapper);
    else {
      this._closeSiblingSubmenus(submenuWrapper);
      this._openSubmenu(trigger2, submenu, submenuWrapper);
      if (this._usesStackedSubmenus()) this._getItemsInMenu(submenu)[0]?.focus();
    }
  }
  _initSubmenuTriggers() {
    if (!this._menu) return;
    for (const trigger2 of SelectorEngine.find(SELECTOR_SUBMENU_TOGGLE, this._menu)) {
      if (!SelectorEngine.findOne(SELECTOR_MENU, trigger2.parentElement)) continue;
      trigger2.setAttribute("aria-haspopup", "true");
      if (!trigger2.hasAttribute("aria-expanded")) trigger2.setAttribute("aria-expanded", "false");
    }
  }
  _openSubmenu(trigger2, submenu, submenuWrapper) {
    if (this._openSubmenus.has(submenu)) return;
    trigger2.setAttribute("aria-expanded", "true");
    trigger2.setAttribute("aria-haspopup", "true");
    submenu.style.opacity = "0";
    submenu.classList.add(CLASS_NAME_SHOW3);
    submenuWrapper.classList.add(CLASS_NAME_SHOW3);
    const backItem = document.createElement(submenu.matches("ul, ol, menu") ? "li" : "div");
    backItem.className = CLASS_NAME_MENU_BACK;
    const backButton = document.createElement("button");
    backButton.type = "button";
    backButton.className = "menu-item";
    backButton.textContent = "Back";
    backButton.addEventListener("click", (event) => {
      event.stopPropagation();
      this._closeSubmenu(submenu, submenuWrapper);
      trigger2.focus();
    });
    backItem.append(backButton);
    submenu.prepend(backItem);
    const cleanup = this._createSubmenuFloating(submenu, submenuWrapper);
    this._openSubmenus.set(submenu, () => {
      cleanup();
      backItem.remove();
    });
    EventHandler.on(submenu, `mouseenter${EVENT_KEY5}`, () => {
      this._cancelSubmenuCloseTimeout(submenu);
    });
  }
  _closeSubmenu(submenu, submenuWrapper) {
    if (!this._openSubmenus.has(submenu)) return;
    const nestedSubmenus = SelectorEngine.find(`${SELECTOR_SUBMENU} ${SELECTOR_MENU}.${CLASS_NAME_SHOW3}`, submenu);
    for (const nested of nestedSubmenus) {
      const nestedWrapper = nested.closest(SELECTOR_SUBMENU);
      this._closeSubmenu(nested, nestedWrapper);
    }
    const trigger2 = SelectorEngine.findOne(SELECTOR_SUBMENU_TOGGLE, submenuWrapper);
    const cleanup = this._openSubmenus.get(submenu);
    if (cleanup) cleanup();
    this._openSubmenus.delete(submenu);
    EventHandler.off(submenu, `mouseenter${EVENT_KEY5}`);
    this._cancelSubmenuCloseTimeout(submenu);
    if (trigger2) trigger2.setAttribute("aria-expanded", "false");
    submenu.classList.remove(CLASS_NAME_SHOW3);
    submenuWrapper.classList.remove(CLASS_NAME_SHOW3);
    submenu.style.opacity = "";
  }
  _closeAllSubmenus() {
    for (const [submenu] of this._openSubmenus) {
      const submenuWrapper = submenu.closest(SELECTOR_SUBMENU);
      this._closeSubmenu(submenu, submenuWrapper);
    }
  }
  _closeSiblingSubmenus(currentSubmenuWrapper) {
    const parent = currentSubmenuWrapper.parentNode;
    const siblingSubmenus = SelectorEngine.find(`${SELECTOR_SUBMENU} > ${SELECTOR_MENU}.${CLASS_NAME_SHOW3}`, parent);
    for (const siblingMenu of siblingSubmenus) {
      const siblingWrapper = siblingMenu.closest(SELECTOR_SUBMENU);
      if (siblingWrapper !== currentSubmenuWrapper) this._closeSubmenu(siblingMenu, siblingWrapper);
    }
  }
  _createSubmenuFloating(submenu, submenuWrapper) {
    const referenceElement = submenuWrapper;
    const placement = resolveLogicalPlacement(SUBMENU_PLACEMENT);
    const middleware = [
      offset2({
        mainAxis: 0,
        crossAxis: -4
      }),
      flip2({ fallbackPlacements: [
        resolveLogicalPlacement("start-start"),
        resolveLogicalPlacement("end-end"),
        resolveLogicalPlacement("start-end")
      ] }),
      shift2({ padding: 8 })
    ];
    const updatePosition = async () => {
      if (this._usesStackedSubmenus()) {
        submenu.style.opacity = "";
        return;
      }
      await this._applyFloatingPosition(referenceElement, submenu, placement, middleware);
      submenu.style.opacity = "";
    };
    return autoUpdate(referenceElement, submenu, updatePosition);
  }
  _scheduleSubmenuClose(submenu, submenuWrapper) {
    this._cancelSubmenuCloseTimeout(submenu);
    const timeoutId = setTimeout(() => {
      this._closeSubmenu(submenu, submenuWrapper);
      this._submenuCloseTimeouts.delete(submenu);
    }, this._config.submenuDelay);
    this._submenuCloseTimeouts.set(submenu, timeoutId);
  }
  _cancelSubmenuCloseTimeout(submenu) {
    const timeoutId = this._submenuCloseTimeouts.get(submenu);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this._submenuCloseTimeouts.delete(submenu);
    }
  }
  _clearAllSubmenuTimeouts() {
    for (const timeoutId of this._submenuCloseTimeouts.values()) clearTimeout(timeoutId);
    this._submenuCloseTimeouts.clear();
  }
  _trackMousePosition(event) {
    this._hoverIntentData = {
      x: event.clientX,
      y: event.clientY,
      timestamp: Date.now()
    };
  }
  _isMovingTowardSubmenu(event, submenu) {
    if (!this._hoverIntentData) return false;
    const submenuRect = submenu.getBoundingClientRect();
    const currentPos = {
      x: event.clientX,
      y: event.clientY
    };
    const lastPos = {
      x: this._hoverIntentData.x,
      y: this._hoverIntentData.y
    };
    const targetX = isRTL() ? submenuRect.right : submenuRect.left;
    const topCorner = {
      x: targetX,
      y: submenuRect.top
    };
    const bottomCorner = {
      x: targetX,
      y: submenuRect.bottom
    };
    return this._pointInTriangle(currentPos, lastPos, topCorner, bottomCorner);
  }
  _pointInTriangle(point, v1, v2, v3) {
    const d1 = triangleSign(point, v1, v2);
    const d2 = triangleSign(point, v2, v3);
    const d3 = triangleSign(point, v3, v1);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }
  _getItemsInMenu(menu) {
    const backSelector = this._usesStackedSubmenus() ? `, :scope > .${CLASS_NAME_MENU_BACK} > ${SELECTOR_VISIBLE_ITEMS}` : "";
    return SelectorEngine.find(`:scope > ${SELECTOR_VISIBLE_ITEMS}, :scope > ${SELECTOR_SUBMENU} > ${SELECTOR_VISIBLE_ITEMS}${backSelector}`, menu).filter((element) => isVisible(element));
  }
  _selectMenuItem({ key, target }) {
    const currentMenu = target.closest(SELECTOR_MENU) || this._menu;
    const items = this._getItemsInMenu(currentMenu);
    if (!items.length) return;
    const nextItem = getNextActiveElement(items, target, key === ARROW_DOWN_KEY, !items.includes(target));
    nextItem.focus();
    this._closeUnrelatedSubmenus(currentMenu, nextItem);
  }
  _handlePortaledTab(event) {
    if (!this._isShown() || this._menu.parentNode === this._menuOriginalParent || event.defaultPrevented) return;
    const stops = SelectorEngine.find(SELECTOR_TAB_STOPS, this._menu).filter((element) => (element.tabIndex >= 0 || element.isContentEditable && !element.hasAttribute("tabindex")) && !element.closest("[inert]") && isVisible(element));
    const first = stops[0];
    if (event.target === this._element && !event.shiftKey && first) {
      event.preventDefault();
      first.focus();
      return;
    }
    if (event.shiftKey && event.target === first) {
      event.preventDefault();
      this._element.focus();
    } else if (!event.shiftKey && event.target === stops.at(-1)) this._element.focus();
  }
  _closeUnrelatedSubmenus(currentMenu, focusedElement) {
    for (const [submenu] of this._openSubmenus) {
      const submenuWrapper = submenu.closest(SELECTOR_SUBMENU);
      if (!submenuWrapper || submenuWrapper.parentElement !== currentMenu || submenuWrapper.contains(focusedElement)) continue;
      this._closeSubmenu(submenu, submenuWrapper);
    }
  }
  _handleSubmenuKeydown(event) {
    const { key, target } = event;
    const isRtl = isRTL();
    const enterKey = isRtl ? ARROW_LEFT_KEY2 : ARROW_RIGHT_KEY2;
    const exitKey = isRtl ? ARROW_RIGHT_KEY2 : ARROW_LEFT_KEY2;
    const submenuWrapper = target.closest(SELECTOR_SUBMENU);
    const isSubmenuToggle = target.matches(SELECTOR_SUBMENU_TOGGLE);
    if ((key === ENTER_KEY || key === SPACE_KEY || key === enterKey) && submenuWrapper && isSubmenuToggle) {
      event.preventDefault();
      event.stopPropagation();
      const submenu = SelectorEngine.findOne(SELECTOR_MENU, submenuWrapper);
      if (submenu) {
        this._closeSiblingSubmenus(submenuWrapper);
        this._openSubmenu(target, submenu, submenuWrapper);
        requestAnimationFrame(() => {
          if (this._openSubmenus?.has(submenu)) (this._usesStackedSubmenus() ? this._getItemsInMenu(submenu)[0] : SelectorEngine.findOne(`${SELECTOR_VISIBLE_ITEMS}:not(.${CLASS_NAME_MENU_BACK} > *)`, submenu))?.focus();
        });
      }
      return true;
    }
    if (key === exitKey) {
      const currentMenu = target.closest(SELECTOR_MENU);
      const parentSubmenuWrapper = currentMenu?.closest(SELECTOR_SUBMENU);
      if (parentSubmenuWrapper) {
        event.preventDefault();
        event.stopPropagation();
        const parentTrigger = SelectorEngine.findOne(SELECTOR_SUBMENU_TOGGLE, parentSubmenuWrapper);
        this._closeSubmenu(currentMenu, parentSubmenuWrapper);
        if (parentTrigger) parentTrigger.focus();
        return true;
      }
    }
    if (key === HOME_KEY || key === END_KEY) {
      const currentMenu = target.closest(SELECTOR_MENU);
      if (!currentMenu) return false;
      event.preventDefault();
      event.stopPropagation();
      const items = this._getItemsInMenu(currentMenu);
      if (items.length) {
        const targetItem = key === HOME_KEY ? items[0] : items.at(-1);
        targetItem.focus();
        this._closeUnrelatedSubmenus(currentMenu, targetItem);
      }
      return true;
    }
    return false;
  }
  _handleEscape(event) {
    if (!this._isShown()) return;
    event.preventDefault();
    event.stopPropagation();
    const currentMenu = event.target.closest(SELECTOR_MENU);
    const parentSubmenuWrapper = currentMenu?.closest(SELECTOR_SUBMENU);
    if (currentMenu && parentSubmenuWrapper && this._openSubmenus.has(currentMenu)) {
      this._closeSubmenu(currentMenu, parentSubmenuWrapper);
      SelectorEngine.findOne(SELECTOR_SUBMENU_TOGGLE, parentSubmenuWrapper)?.focus();
      return;
    }
    this.hide();
    this._element.focus();
  }
  static clearMenus(event) {
    if (event.button === RIGHT_MOUSE_BUTTON || event.type === "keyup" && event.key !== TAB_KEY) return;
    for (const instance of Menu2._openInstances) {
      if (instance._config.autoClose === false) continue;
      const composedPath = event.composedPath();
      const isMenuTarget = composedPath.includes(instance._menu);
      if (composedPath.includes(instance._element) || instance._config.autoClose === "inside" && !isMenuTarget || instance._config.autoClose === "outside" && isMenuTarget) continue;
      const formAncestor = event.target.closest?.("form");
      const isInsideMenuForm = Boolean(formAncestor) && instance._menu.contains(formAncestor);
      if (instance._menu.contains(event.target) && (event.type === "keyup" && event.key === TAB_KEY || /input|select|option|textarea|form/i.test(event.target.tagName) || isInsideMenuForm)) continue;
      const relatedTarget = { relatedTarget: instance._element };
      if (event.type === "click") relatedTarget.clickEvent = event;
      instance._completeHide(relatedTarget);
    }
  }
  static _getToggleFromKeydownContext(element, event) {
    if (element.matches(SELECTOR_DATA_TOGGLE3)) return element;
    for (const instance of Menu2._openInstances) if (instance._element === event.target || instance._menu?.contains(event.target)) return instance._element;
    return SelectorEngine.prev(element, SELECTOR_DATA_TOGGLE3)[0] || SelectorEngine.next(element, SELECTOR_DATA_TOGGLE3)[0] || SelectorEngine.findOne(SELECTOR_DATA_TOGGLE3, event.delegateTarget.parentNode);
  }
  static dataApiKeydownHandler(event) {
    if (event.isComposing || event.keyCode === 229) return;
    const { key, target } = event;
    if (key !== ESCAPE_KEY && key !== TAB_KEY) {
      const activatesSubmenu = (key === ENTER_KEY || key === SPACE_KEY) && target.matches(SELECTOR_SUBMENU_TOGGLE);
      const isMenuItemOrToggle = target.matches(`${SELECTOR_DATA_TOGGLE3}, .menu-item`);
      if (!(ITEM_NAVIGATION_KEYS.has(key) || activatesSubmenu) || !isMenuItemOrToggle || target.isContentEditable || target.matches("input, select, textarea")) return;
    }
    const getToggleButton = Menu2._getToggleFromKeydownContext(this, event);
    if (!getToggleButton) return;
    if (key === TAB_KEY) {
      Menu2.getInstance(getToggleButton)?._handlePortaledTab(event);
      return;
    }
    const instance = Menu2.getOrCreateInstance(getToggleButton);
    if (key === ESCAPE_KEY) instance._handleEscape(event);
    else if (key === ARROW_UP_KEY || key === ARROW_DOWN_KEY) {
      event.preventDefault();
      event.stopPropagation();
      instance.show();
      instance._selectMenuItem(event);
    } else instance._handleSubmenuKeydown(event);
  }
};
EventHandler.on(document, EVENT_KEYDOWN_DATA_API, SELECTOR_DATA_TOGGLE3, Menu.dataApiKeydownHandler);
EventHandler.on(document, EVENT_KEYDOWN_DATA_API, SELECTOR_MENU, Menu.dataApiKeydownHandler);
EventHandler.on(document, EVENT_CLICK_DATA_API4, Menu.clearMenus);
EventHandler.on(document, EVENT_KEYUP_DATA_API, Menu.clearMenus);
EventHandler.on(document, EVENT_CLICK_DATA_API4, SELECTOR_DATA_TOGGLE3, function(event) {
  event.preventDefault();
  Menu.getOrCreateInstance(this).toggle();
});

// node_modules/bootstrap/js/dist/combobox.js
var NAME6 = "combobox";
var EVENT_KEY6 = `.bs.combobox`;
var DATA_API_KEY5 = ".data-api";
var ESCAPE_KEY2 = "Escape";
var TAB_KEY2 = "Tab";
var ARROW_UP_KEY2 = "ArrowUp";
var ARROW_DOWN_KEY2 = "ArrowDown";
var HOME_KEY2 = "Home";
var END_KEY2 = "End";
var ENTER_KEY2 = "Enter";
var SPACE_KEY2 = " ";
var EVENT_CHANGE = `change${EVENT_KEY6}`;
var EVENT_CLICK_DATA_API5 = `click${EVENT_KEY6}${DATA_API_KEY5}`;
var CLASS_NAME_SHOW4 = "show";
var CLASS_NAME_SELECTED = "selected";
var CLASS_NAME_PLACEHOLDER = "combobox-placeholder";
var DISMISS_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="4" x2="12" y2="12"/><line x1="12" y1="4" x2="4" y2="12"/></svg>';
var SELECTOR_DATA_TOGGLE4 = '[data-bs-toggle="combobox"]';
var SELECTOR_MENU2 = ".menu";
var SELECTOR_MENU_ITEM = ".menu-item[data-bs-value]";
var SELECTOR_VISIBLE_ITEMS2 = ".menu-item[data-bs-value]:not(.disabled):not(:disabled)";
var SELECTOR_VALUE = ".combobox-value";
var SELECTOR_SEARCH_INPUT = ".combobox-search-input";
var SELECTOR_NO_RESULTS = ".combobox-no-results";
var ComboboxMenu = class extends Menu {
  show(focus) {
    return this._show(focus);
  }
};
var Default4 = {
  allowCustom: false,
  createOnBlur: false,
  maxItems: null,
  separator: null,
  boundary: "clippingParents",
  input: null,
  multiple: false,
  name: null,
  offset: [0, 2],
  placeholder: "",
  placement: "bottom-start",
  search: false,
  searchNormalize: false
};
var DefaultType4 = {
  allowCustom: "boolean",
  createOnBlur: "boolean",
  maxItems: "(number|null)",
  separator: "(string|null)",
  boundary: "(string|element)",
  input: "(null|element)",
  multiple: "boolean",
  name: "(string|null)",
  offset: "(array|string|function)",
  placeholder: "string",
  placement: "string",
  search: "boolean",
  searchNormalize: "boolean"
};
var Combobox = class extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    this._editor = this._element.matches("input") ? this._element : SelectorEngine.findOne(".combobox-input, .form-ghost", this._element);
    if (this._editor === this._element && this._config.multiple) throw new TypeError("COMBOBOX: Multiple selection requires a wrapping element.");
    this._toggle = this._editor ?? this._element;
    const field = this._editor && !this._element.matches("input") ? this._element : this._toggle;
    this._menu = SelectorEngine.next(field, SELECTOR_MENU2)[0];
    this._ownsMenu = !this._menu && Boolean(this._editor);
    if (this._ownsMenu) {
      this._menu = document.createElement("div");
      this._menu.className = "menu";
      field.after(this._menu);
    }
    this._menuMinWidth = this._menu.style.minWidth;
    this._valueDisplay = SelectorEngine.findOne(SELECTOR_VALUE, this._toggle);
    this._searchInput = this._editor ?? SelectorEngine.findOne(SELECTOR_SEARCH_INPUT, this._menu);
    this._noResults = SelectorEngine.findOne(SELECTOR_NO_RESULTS, this._menu);
    this._activeItem = null;
    this._chips = /* @__PURE__ */ new Map();
    this._selectedChips = /* @__PURE__ */ new Set();
    this._anchorChip = null;
    this._focusingChip = false;
    this._composing = false;
    this._query = null;
    this._status = null;
    this._attributes = /* @__PURE__ */ new Map();
    if (this._editor) this._setupEditor();
    this._hiddenInput = null;
    this._menuInstance = null;
    this._ownsInput = false;
    this._inputDisabled = false;
    this._extraInputs = [];
    this._initialSelection = this._getSelectedItems();
    this._form = null;
    this._menuEventHandlers = /* @__PURE__ */ new Map();
    this._changeId = 0;
    this._formObserver = new MutationObserver((records) => {
      this._readInputDisabled(records);
      this.update();
    });
    this._submitHandler = () => this.update();
    this._resetTimeouts = /* @__PURE__ */ new Set();
    this._resetHandler = (event) => {
      const timeout = window.setTimeout(() => {
        this._resetTimeouts.delete(timeout);
        if (!this._element || event.defaultPrevented || event.target !== this._form) return;
        const selected = new Set(this._initialSelection);
        for (const item of SelectorEngine.find(SELECTOR_MENU_ITEM, this._menu)) {
          item.classList.toggle(CLASS_NAME_SELECTED, selected.has(item));
          setAriaAttribute(item, "aria-selected", selected.has(item));
        }
        this._query = null;
        this._selectedChips.clear();
        this._anchorChip = null;
        this.update();
      });
      this._resetTimeouts.add(timeout);
    };
    this._createHiddenInput();
    this._createMenuInstance();
    this.update();
    this._addEventListeners();
  }
  static get Default() {
    return Default4;
  }
  static get DefaultType() {
    return DefaultType4;
  }
  static get NAME() {
    return NAME6;
  }
  toggle() {
    return this._isShown() ? this.hide() : this.show();
  }
  show() {
    return this._showMenu();
  }
  async hide() {
    await this._menuInstance.hide();
  }
  update() {
    this._changeId++;
    this._readInputDisabled(this._formObserver.takeRecords());
    this._syncOptionRoles();
    this._updateToggleText();
    this._updateHiddenInput();
    this._observeFormState();
    if (this._editor && this._activeItem && !this._getVisibleItems().includes(this._activeItem)) this._setActiveItem(null);
  }
  dispose() {
    this._resetTimeouts.forEach((timeout) => clearTimeout(timeout));
    this._readInputDisabled(this._formObserver.takeRecords());
    this._formObserver.disconnect();
    EventHandler.off(this._form, `reset${EVENT_KEY6}`, this._resetHandler);
    EventHandler.off(this._form, `submit${EVENT_KEY6}`, this._submitHandler);
    for (const [event, handler] of this._menuEventHandlers) EventHandler.off(this._toggle, event, handler);
    this._removeExtraInputs();
    if (this._hiddenInput && !this._ownsInput) this._hiddenInput.disabled = this._inputDisabled;
    if (this._menuInstance) {
      this._menuInstance.dispose();
      this._menuInstance = null;
    }
    if (this._hiddenInput && this._ownsInput) {
      this._hiddenInput.remove();
      this._hiddenInput = null;
    }
    for (const chip of this._chips.values()) chip.remove();
    if (this._editor) {
      this._editor.classList.remove(CLASS_NAME_SHOW4);
      this._element.classList.remove(CLASS_NAME_SHOW4);
      this._menu.classList.remove(CLASS_NAME_SHOW4);
      this._activeItem?.classList.remove("active");
    }
    this._status?.remove();
    this._menu.style.minWidth = this._menuMinWidth;
    for (const [element, attributes] of this._attributes) for (const [name, value] of attributes) if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
    if (this._ownsMenu) this._menu.remove();
    EventHandler.off(this._menu, EVENT_KEY6);
    EventHandler.off(this._toggle, EVENT_KEY6);
    EventHandler.off(this._searchInput, EVENT_KEY6);
    super.dispose();
  }
  getValues() {
    return this._getSelectedItems().map((item) => item.dataset.bsValue ?? "");
  }
  add(value) {
    if (this._isDisabled() || this._config.multiple && this._config.maxItems !== null && this.getValues().length >= this._config.maxItems) return null;
    let item = SelectorEngine.find(SELECTOR_MENU_ITEM, this._menu).find((option) => option.dataset.bsValue === value);
    if (!item && this._config.allowCustom && value.trim()) {
      item = document.createElement("button");
      item.setAttribute("type", "button");
      item.className = "menu-item";
      item.dataset.bsValue = value;
      item.textContent = value;
      this._menu.append(item);
    }
    if (!item || item.classList.contains(CLASS_NAME_SELECTED) || isDisabled(item)) return null;
    this._selectItem(item);
    return this._element && item.classList.contains(CLASS_NAME_SELECTED) ? this._chips.get(item) ?? item : null;
  }
  remove(value) {
    const item = this._getSelectedItems().find((option) => typeof value === "string" ? option.dataset.bsValue === value : option === value || this._chips.get(option) === value);
    if (!item || isDisabled(item) || this._isDisabled()) return false;
    return this._removeItems([item]);
  }
  clear() {
    this._clearSelection(null);
  }
  _clearSelection(query) {
    this._removeItems(this._getSelectedItems(), query);
  }
  focus() {
    this._toggle?.focus();
  }
  getSelectedValues() {
    return this._getSelectedItems().filter((item) => this._selectedChips.has(this._chips.get(item))).map((item) => item.dataset.bsValue ?? "");
  }
  selectChip(chip, options = {}) {
    const chips = this._getChipElements();
    if (this._isDisabled() || !chips.includes(chip)) return;
    const previous = new Set(this._selectedChips);
    const { addToSelection = false, rangeSelect = false } = options;
    if (rangeSelect && this._anchorChip && chips.includes(this._anchorChip)) {
      const anchor = chips.indexOf(this._anchorChip);
      const target = chips.indexOf(chip);
      if (!addToSelection) this._selectedChips.clear();
      for (let index = Math.min(anchor, target); index <= Math.max(anchor, target); index++) this._selectedChips.add(chips[index]);
    } else if (addToSelection) if (this._selectedChips.has(chip)) this._selectedChips.delete(chip);
    else {
      this._selectedChips.add(chip);
      this._anchorChip = chip;
    }
    else {
      this._selectedChips = /* @__PURE__ */ new Set([chip]);
      this._anchorChip = chip;
    }
    if (previous.size !== this._selectedChips.size || [...previous].some((element) => !this._selectedChips.has(element))) this._notifyChipSelection();
  }
  clearSelection() {
    this._anchorChip = null;
    if (!this._selectedChips.size) return;
    this._selectedChips.clear();
    this._notifyChipSelection();
  }
  removeSelected() {
    const chips = this._getChipElements();
    const active = document.activeElement?.closest(".chip");
    const index = Math.max(0, chips.indexOf(active));
    const items = this._getSelectedItems().filter((item) => this._selectedChips.has(this._chips.get(item)));
    const changed = this._removeItems(items);
    if (changed && this._element) {
      const remaining = this._getChipElements();
      const target = remaining[Math.min(index, remaining.length - 1)];
      if (target) this._focusChip(target);
      else this._editor.focus();
    }
    return changed;
  }
  _getChipElements() {
    return this._getSelectedItems().filter((item) => !isDisabled(item)).map((item) => this._chips.get(item)).filter((chip) => Boolean(chip));
  }
  _syncChipSelection() {
    for (const chip of this._chips.values()) {
      const selected = this._selectedChips.has(chip);
      chip.classList.toggle("active", selected);
      if (selected) chip.setAttribute("aria-description", "Selected for removal");
      else chip.removeAttribute("aria-description");
    }
  }
  _notifyChipSelection() {
    this._syncChipSelection();
    const items = this._getSelectedItems().filter((item) => this._selectedChips.has(this._chips.get(item)));
    const selected = items.map((item) => item.dataset.bsValue ?? "");
    if (this._status) this._status.textContent = selected.length ? `${selected.length} chip${selected.length === 1 ? "" : "s"} selected for removal` : "Chip selection cleared";
    EventHandler.trigger(this._element, `select${EVENT_KEY6}`, {
      selected,
      items
    });
  }
  _focusChip(chip, options = {}) {
    this.selectChip(chip, options);
    if (!this._element) return;
    this.hide();
    if (this._element) this._focusSelectedChip(chip);
  }
  _focusSelectedChip(chip) {
    this._focusingChip = true;
    try {
      chip.focus();
    } finally {
      if (this._element) this._focusingChip = false;
    }
  }
  _selectAllChips() {
    const chips = this._getChipElements();
    if (!chips.length) return;
    this._selectedChips = new Set(chips);
    this._anchorChip ??= chips[0];
    this._notifyChipSelection();
  }
  _removeItems(items, query = null) {
    if (this._isDisabled() || !items.length) return false;
    const allowed = [];
    const changeId = this._changeId;
    for (const item of items) {
      if (isDisabled(item)) continue;
      const event = EventHandler.trigger(this._element, `remove${EVENT_KEY6}`, {
        value: item.dataset.bsValue,
        item
      });
      if (!this._element || changeId !== this._changeId) return false;
      if (!event.defaultPrevented) allowed.push(item);
    }
    for (const item of allowed) {
      item.classList.remove(CLASS_NAME_SELECTED);
      setAriaAttribute(item, "aria-selected", false);
    }
    if (allowed.length) this._selectionChanged(allowed.length === 1 ? allowed[0] : null, query);
    return allowed.length > 0;
  }
  _isDisabled() {
    return isDisabled(this._element) || isDisabled(this._toggle) || this._toggle.matches(":disabled");
  }
  _setAttribute(element, name, value) {
    if (!this._attributes.has(element)) this._attributes.set(element, /* @__PURE__ */ new Map());
    const attributes = this._attributes.get(element);
    if (!attributes.has(name)) attributes.set(name, element.getAttribute(name));
    element.setAttribute(name, value);
  }
  _syncOptionRoles() {
    if (!this._menu.id) this._setAttribute(this._menu, "id", getUID("combobox-"));
    this._setAttribute(this._toggle, "aria-controls", this._menu.id);
    this._setAttribute(this._toggle, "aria-haspopup", "listbox");
    this._setAttribute(this._menu, "role", "listbox");
    if (this._config.multiple) this._setAttribute(this._menu, "aria-multiselectable", "true");
    for (const item of SelectorEngine.find(SELECTOR_MENU_ITEM, this._menu)) {
      this._setAttribute(item, "role", "option");
      this._setAttribute(item, "aria-selected", String(item.classList.contains(CLASS_NAME_SELECTED)));
    }
  }
  _setupEditor() {
    const editor = this._editor;
    if (this._config.placeholder && !editor.placeholder) this._setAttribute(editor, "placeholder", this._config.placeholder);
    if (!this._menu.id) this._setAttribute(this._menu, "id", getUID("combobox-"));
    this._setAttribute(editor, "role", "combobox");
    this._setAttribute(editor, "aria-autocomplete", "list");
    this._setAttribute(editor, "aria-expanded", "false");
    this._setAttribute(editor, "aria-controls", this._menu.id);
    this._setAttribute(editor, "autocomplete", "off");
    this._setAttribute(editor, "aria-activedescendant", "");
    editor.removeAttribute("aria-activedescendant");
    this._setAttribute(this._menu, "role", "listbox");
    if (this._config.multiple) this._setAttribute(this._menu, "aria-multiselectable", "true");
    this._status = document.createElement("span");
    this._status.className = "visually-hidden";
    this._status.setAttribute("role", "status");
    this._menu.after(this._status);
  }
  _getItemLabel(item) {
    return SelectorEngine.findOne(".menu-item-content > span:first-child", item)?.textContent ?? item.textContent.trim();
  }
  _renderEditor() {
    const editor = this._editor;
    const selected = this._getSelectedItems();
    const selectedSet = new Set(selected);
    for (const [item, chip] of this._chips) if (!selectedSet.has(item)) {
      chip.remove();
      this._chips.delete(item);
      this._selectedChips.delete(chip);
      if (this._anchorChip === chip) this._anchorChip = null;
    }
    for (const item of SelectorEngine.find(SELECTOR_MENU_ITEM, this._menu)) {
      if (!item.id) this._setAttribute(item, "id", getUID("combobox-option-"));
      this._setAttribute(item, "tabindex", "-1");
    }
    if (!this._config.multiple) {
      const value2 = this._query ?? (selected.length ? this._getItemLabel(selected[0]) : "");
      if (editor.value !== value2) editor.value = value2;
      return;
    }
    let next = this._hiddenInput?.parentElement === editor.parentElement && this._hiddenInput.compareDocumentPosition(editor) === Node.DOCUMENT_POSITION_FOLLOWING ? this._hiddenInput : editor;
    for (let index = selected.length - 1; index >= 0; index--) {
      const item = selected[index];
      let chip = this._chips.get(item);
      const label = this._getItemLabel(item);
      if (!chip) {
        chip = document.createElement("span");
        chip.className = "chip";
        chip.tabIndex = -1;
        const text = document.createElement("span");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chip-dismiss";
        button.innerHTML = DISMISS_ICON;
        chip.append(text, button);
        this._chips.set(item, chip);
      }
      this._updateChipState(item, chip, label);
      if (chip.nextElementSibling !== next) next.before(chip);
      next = chip;
    }
    this._syncChipSelection();
    const value = this._query ?? "";
    if (editor.value !== value) editor.value = value;
    this._menuInstance?.update();
  }
  _updateChipState(item, chip, label) {
    chip.firstElementChild.textContent = label;
    const button = chip.lastElementChild;
    button.setAttribute("aria-label", `Remove ${label}`);
    button.disabled = this._isDisabled() || isDisabled(item);
    chip.setAttribute("role", "group");
    chip.setAttribute("aria-label", label);
    chip.classList.toggle("disabled", button.disabled);
    if (button.disabled) {
      chip.setAttribute("aria-disabled", "true");
      this._selectedChips.delete(chip);
      if (this._anchorChip === chip) this._anchorChip = null;
    } else chip.removeAttribute("aria-disabled");
  }
  _setActiveItem(item) {
    this._activeItem?.classList.remove("active");
    this._activeItem = item;
    if (!item) {
      this._editor.removeAttribute("aria-activedescendant");
      return;
    }
    item.classList.add("active");
    this._editor.setAttribute("aria-activedescendant", item.id);
    item.scrollIntoView({ block: "nearest" });
  }
  _addEditorListeners() {
    const editor = this._editor;
    EventHandler.on(this._menu, `mousedown${EVENT_KEY6}`, SELECTOR_MENU_ITEM, (event) => event.preventDefault());
    EventHandler.on(editor, `input${EVENT_KEY6}`, (event) => {
      if (this._composing || event.isComposing) {
        this._query = editor.value;
        return;
      }
      if (this._isDisabled()) return;
      this._handleEditorInput();
    });
    EventHandler.on(editor, `compositionstart${EVENT_KEY6}`, () => {
      this._composing = true;
    });
    EventHandler.on(editor, `compositionend${EVENT_KEY6}`, () => {
      this._composing = false;
      if (this._element && !this._isDisabled()) this._handleEditorInput(document.activeElement === editor);
    });
    EventHandler.on(editor, `paste${EVENT_KEY6}`, (event) => {
      const { separator, allowCustom } = this._config;
      const text = event.clipboardData?.getData("text") ?? "";
      if (!allowCustom || !separator || !text.includes(separator) || this._isDisabled()) return;
      event.preventDefault();
      for (const value of text.split(separator)) {
        this.add(value.trim());
        if (!this._element) return;
      }
    });
    EventHandler.on(editor, `blur${EVENT_KEY6}`, (event) => {
      if (!this._composing && this._config.allowCustom && this._config.createOnBlur && !event.relatedTarget?.closest(".chip, .menu")) this.add(editor.value.trim());
    });
    EventHandler.on(editor, `focus${EVENT_KEY6}`, () => this.clearSelection());
    EventHandler.on(this._element, `mousedown${EVENT_KEY6}`, ".chip", (event) => {
      if (!event.target.closest(".chip-dismiss")) event.preventDefault();
    });
    EventHandler.on(this._element, `focusin${EVENT_KEY6}`, ".chip", (event) => {
      if (this._focusingChip || this._isDisabled()) return;
      const chip = event.target.closest(".chip");
      if (!this._selectedChips.has(chip)) this.selectChip(chip);
      if (this._element) this.hide();
    });
    EventHandler.on(this._element, `click${EVENT_KEY6}`, ".chip", (event) => {
      if (event.target.closest(".chip-dismiss") || this._isDisabled()) return;
      event.preventDefault();
      event.stopPropagation();
      const chip = event.target.closest(".chip");
      this._focusChip(chip, {
        addToSelection: event.metaKey || event.ctrlKey,
        rangeSelect: event.shiftKey
      });
    });
    EventHandler.on(this._element, `keydown${EVENT_KEY6}`, ".chip", (event) => this._handleChipKeydown(event));
    EventHandler.on(this._element, `click${EVENT_KEY6}`, ".chip-dismiss", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const chip = event.target.closest(".chip");
      this.remove(chip);
      if (this._element) editor.focus();
    });
  }
  _handleEditorInput(openMenu = true) {
    const editor = this._editor;
    let query = editor.value;
    if (this._config.allowCustom && this._config.separator && query.includes(this._config.separator)) {
      const parts = query.split(this._config.separator);
      query = parts.pop();
      for (const part of parts) {
        this.add(part.trim());
        if (!this._element) return;
      }
    }
    if (!this._config.multiple && this._getSelectedItems().length) {
      this._clearSelection(query);
      if (!this._element) return;
      if (this._getSelectedItems().length) {
        this._query = null;
        this._renderEditor();
        return;
      }
    }
    this._query = query;
    if (editor.value !== query) editor.value = query;
    this._filterItems(query);
    this._setActiveItem(null);
    if (openMenu && this._getVisibleItems().length) this.show();
    else this.hide();
  }
  _handleEditorKeydown(event) {
    if (this._composing || event.isComposing || event.keyCode === 229 || this._isDisabled()) return;
    const editor = this._editor;
    if ([ARROW_DOWN_KEY2, ARROW_UP_KEY2].includes(event.key)) {
      event.preventDefault();
      const items = this._getVisibleItems();
      if (items.length) {
        const item = getNextActiveElement(items, this._activeItem, event.key === ARROW_DOWN_KEY2, true);
        this.show();
        if (this._element) this._setActiveItem(item);
      }
      return;
    }
    if (event.key === ENTER_KEY2) {
      if (this._activeItem && this._isShown()) {
        event.preventDefault();
        this._selectItem(this._activeItem);
      } else if (this._config.allowCustom && editor.value.trim()) {
        event.preventDefault();
        this.add(editor.value.trim());
      }
      return;
    }
    if (event.key === ESCAPE_KEY2 || event.key === TAB_KEY2) {
      if (event.key === ESCAPE_KEY2 && this._isShown()) event.preventDefault();
      this.hide();
      if (this._element) this._setActiveItem(null);
      return;
    }
    this._handleEditorChipFocus(event);
  }
  _handleEditorChipFocus(event) {
    const editor = this._editor;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "a" && !editor.value) {
      const chips = this._getChipElements();
      if (chips.length) {
        event.preventDefault();
        this._selectAllChips();
        if (this._element) {
          this.hide();
          if (this._element) this._focusSelectedChip(chips.at(-1));
        }
      }
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const previousKey = getComputedStyle(editor).direction === "rtl" ? "ArrowRight" : "ArrowLeft";
    const backwardDelete = ["Backspace", "Delete"].includes(event.key) && !editor.value;
    const atStart = event.key === previousKey && editor.selectionStart === 0 && editor.selectionEnd === 0;
    if (backwardDelete || atStart) {
      const chip = this._getChipElements().at(-1);
      if (chip) {
        event.preventDefault();
        this._focusChip(chip, { addToSelection: event.shiftKey });
      }
    }
  }
  _handleChipKeydown(event) {
    if (this._composing || event.isComposing || event.keyCode === 229 || this._isDisabled()) return;
    const chip = event.target.closest(".chip");
    const chips = this._getChipElements();
    const index = chips.indexOf(chip);
    if (index === -1) return;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "a") {
      event.preventDefault();
      this._selectAllChips();
      return;
    }
    if (["Backspace", "Delete"].includes(event.key)) {
      event.preventDefault();
      this._deleteChipSelection(chip);
      return;
    }
    const rtl = getComputedStyle(this._editor).direction === "rtl";
    if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      const next = index + (event.key === "ArrowRight" === rtl ? -1 : 1);
      if (next >= chips.length) {
        this.clearSelection();
        if (this._element) this._editor.focus();
      } else this._focusChip(chips[Math.max(0, next)], { rangeSelect: event.shiftKey });
    } else if (event.key === HOME_KEY2 || event.key === END_KEY2 && event.shiftKey) {
      event.preventDefault();
      const target = event.key === HOME_KEY2 ? chips[0] : chips.at(-1);
      this._focusChip(target, { rangeSelect: event.shiftKey });
    } else if ([END_KEY2, ESCAPE_KEY2].includes(event.key)) {
      event.preventDefault();
      this.clearSelection();
      if (this._element) this._editor.focus();
    }
  }
  _deleteChipSelection(chip) {
    if (!this._selectedChips.has(chip)) this.selectChip(chip);
    if (this._element) this.removeSelected();
  }
  _isShown() {
    return this._menu.classList.contains(CLASS_NAME_SHOW4);
  }
  _configAfterMerge(config) {
    if (config.maxItems !== null && (!Number.isSafeInteger(config.maxItems) || config.maxItems < 1)) throw new TypeError('COMBOBOX: Option "maxItems" must be a positive integer or null.');
    if (config.input !== null) {
      const input = getElement(config.input);
      if (!(input instanceof HTMLInputElement) || input.type !== "hidden") throw new TypeError('COMBOBOX: Option "input" must reference a hidden input.');
      config.input = input;
    }
    return config;
  }
  _createHiddenInput() {
    if (this._config.input) {
      this._hiddenInput = this._config.input;
      this._inputDisabled = this._hiddenInput.disabled;
      return;
    }
    if (!this._config.name) return;
    this._hiddenInput = document.createElement("input");
    this._hiddenInput.type = "hidden";
    this._hiddenInput.name = this._config.name;
    (this._editor ? this._element : this._toggle).before(this._hiddenInput);
    this._ownsInput = true;
  }
  _removeExtraInputs() {
    for (const input of this._extraInputs) input.remove();
    this._extraInputs = [];
  }
  _readInputDisabled(records) {
    if (!this._ownsInput && records.some((record) => record.target === this._hiddenInput && record.attributeName === "disabled")) this._inputDisabled = this._hiddenInput.disabled;
  }
  _observeFormState() {
    this._formObserver.disconnect();
    if (this._element !== this._toggle) this._formObserver.observe(this._element, {
      attributes: true,
      attributeFilter: ["class"]
    });
    this._formObserver.observe(this._toggle, {
      attributes: true,
      attributeFilter: [
        "disabled",
        "class",
        "form"
      ]
    });
    if (this._hiddenInput) this._formObserver.observe(this._hiddenInput, {
      attributes: true,
      attributeFilter: [
        "disabled",
        "name",
        "form"
      ]
    });
    const fieldsets = /* @__PURE__ */ new Set();
    for (const element of [this._toggle, this._hiddenInput]) for (let parent = element?.parentElement; parent; parent = parent.parentElement) if (parent.matches("fieldset")) fieldsets.add(parent);
    for (const fieldset of fieldsets) this._formObserver.observe(fieldset, {
      attributes: true,
      attributeFilter: ["disabled"]
    });
    const form = this._hiddenInput ? this._hiddenInput.form : this._toggle instanceof HTMLInputElement || this._toggle instanceof HTMLButtonElement ? this._toggle.form : this._toggle.closest("form");
    if (form !== this._form) {
      EventHandler.off(this._form, `reset${EVENT_KEY6}`, this._resetHandler);
      EventHandler.off(this._form, `submit${EVENT_KEY6}`, this._submitHandler);
      this._form = form;
      EventHandler.on(this._form, `reset${EVENT_KEY6}`, this._resetHandler);
      EventHandler.on(this._form, `submit${EVENT_KEY6}`, this._submitHandler);
    }
  }
  async _showMenu(focus) {
    if (this._isDisabled() || this._isShown() || this._editor && !this._getVisibleItems().length) return;
    const search = this._editor || isDisabled(this._searchInput) ? null : this._searchInput;
    await this._menuInstance.show(focus ?? (search ? () => search.focus({ preventScroll: true }) : void 0));
  }
  _createMenuInstance() {
    this._menuInstance = new ComboboxMenu(this._toggle, {
      menu: this._menu,
      reference: this._editor ? this._element : "toggle",
      autoClose: this._config.multiple ? "outside" : true,
      boundary: this._config.boundary,
      offset: this._config.offset,
      placement: this._config.placement,
      floatingConfig: this._editor ? (config) => ({
        ...config,
        middleware: [...config.middleware, {
          name: "comboboxSize",
          fn: ({ elements, rects }) => {
            if (this._element) elements.floating.style.minWidth = `${rects.reference.width}px`;
            return {};
          }
        }]
      }) : null
    });
  }
  _addEventListeners() {
    for (const type of [
      "show",
      "shown",
      "hide",
      "hidden"
    ]) {
      const event = Menu.eventName(type);
      const handler = (menuEvent) => {
        if (!this._element) return;
        if (type === "hidden" && this._editor) this._setActiveItem(null);
        if (EventHandler.trigger(this._element, this.constructor.eventName(type))?.defaultPrevented || !this._element) {
          menuEvent.preventDefault();
          return;
        }
        if (type === "show" && !menuEvent.defaultPrevented && this._searchInput && !this._editor) {
          this._searchInput.value = "";
          this._filterItems("");
        }
      };
      this._menuEventHandlers.set(event, handler);
      EventHandler.on(this._toggle, event, handler);
    }
    EventHandler.on(this._menu, `click${EVENT_KEY6}`, SELECTOR_MENU_ITEM, (event) => {
      const item = event.target.closest(SELECTOR_MENU_ITEM);
      if (!item || isDisabled(item)) return;
      event.preventDefault();
      event.stopPropagation();
      this._selectItem(item);
    });
    EventHandler.on(this._toggle, `keydown${EVENT_KEY6}`, (event) => {
      if (this._editor) this._handleEditorKeydown(event);
      else this._handleToggleKeydown(event);
    });
    EventHandler.on(this._menu, `keydown${EVENT_KEY6}`, (event) => {
      this._handleMenuKeydown(event);
    });
    if (this._editor) {
      this._addEditorListeners();
      return;
    }
    if (this._searchInput) {
      EventHandler.on(this._toggle, `mousedown${EVENT_KEY6}`, (event) => {
        if (event.button === 0 && !this._isShown() && !this._isDisabled() && !isDisabled(this._searchInput)) event.preventDefault();
      });
      EventHandler.on(this._searchInput, `input${EVENT_KEY6}`, () => {
        this._filterItems(this._searchInput.value);
      });
      EventHandler.on(this._searchInput, `keydown${EVENT_KEY6}`, (event) => {
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === ARROW_DOWN_KEY2) {
          event.preventDefault();
          const items = this._getVisibleItems();
          if (items.length > 0) items[0].focus();
        }
        if (event.key === ESCAPE_KEY2) {
          this.hide();
          this._toggle?.focus();
        }
      });
    }
  }
  _selectItem(item) {
    if (this._isDisabled() || isDisabled(item) || !this._menu.contains(item)) return;
    const previous = this._getSelectedItems();
    if (this._config.multiple && !previous.includes(item) && this._config.maxItems !== null && previous.length >= this._config.maxItems) return;
    if (!this._config.multiple && previous.length === 1 && previous[0] === item) return;
    const changeId = this._changeId;
    const type = this._config.multiple && previous.includes(item) ? "remove" : "add";
    const event = EventHandler.trigger(this._element, `${type}${EVENT_KEY6}`, {
      value: item.dataset.bsValue,
      item
    });
    if (!this._element || event.defaultPrevented || changeId !== this._changeId || this._isDisabled() || isDisabled(item) || !this._menu.contains(item)) return;
    if (this._config.multiple) {
      item.classList.toggle(CLASS_NAME_SELECTED);
      setAriaAttribute(item, "aria-selected", item.classList.contains(CLASS_NAME_SELECTED));
    } else {
      for (const selected of previous) {
        selected.classList.remove(CLASS_NAME_SELECTED);
        selected.setAttribute("aria-selected", "false");
      }
      item.classList.add(CLASS_NAME_SELECTED);
      item.setAttribute("aria-selected", "true");
    }
    this._selectionChanged(item);
  }
  _selectionChanged(item, query = null) {
    this._query = query;
    this.update();
    const changeId = this._changeId;
    const { multiple } = this._config;
    const values = this.getValues();
    const value = multiple ? values : values[0] ?? "";
    const target = this._hiddenInput ?? this._element;
    for (const event of ["input", "change"]) {
      EventHandler.trigger(target, event);
      if (!this._element || changeId !== this._changeId) return;
    }
    EventHandler.trigger(this._element, EVENT_CHANGE, {
      value,
      item
    });
    if (!this._element || changeId !== this._changeId) return;
    if (this._editor) {
      this._setActiveItem(null);
      this._filterItems("");
      if (this._status) this._status.textContent = `${values.length} selected`;
    }
    if (!multiple && query === null) {
      this.hide();
      this._toggle?.focus();
    }
  }
  _updateToggleText() {
    if (this._editor) {
      this._renderEditor();
      return;
    }
    const selectedItems = this._getSelectedItems();
    if (selectedItems.length === 0) {
      this._showPlaceholder();
      return;
    }
    this._valueDisplay.classList.remove(CLASS_NAME_PLACEHOLDER);
    if (this._config.multiple && selectedItems.length > 1) this._valueDisplay.textContent = `${selectedItems.length} selected`;
    else {
      const item = selectedItems[0];
      const label = SelectorEngine.findOne(".menu-item-content > span:first-child", item);
      this._valueDisplay.textContent = label ? label.textContent : item.textContent.trim();
    }
  }
  _showPlaceholder() {
    const { placeholder } = this._config;
    this._valueDisplay.textContent = placeholder;
    this._valueDisplay.classList.toggle(CLASS_NAME_PLACEHOLDER, Boolean(placeholder));
  }
  _updateHiddenInput() {
    const input = this._hiddenInput;
    if (!input) return;
    const selected = this._getSelectedItems();
    const values = selected.filter((item) => !isDisabled(item)).map((item) => item.dataset.bsValue ?? "");
    const submittedValues = this._config.multiple ? values : [values[0] ?? ""];
    const disabled = this._inputDisabled || this._isDisabled() || selected.length > 0 && values.length === 0;
    if (this._ownsInput) {
      const anchor = this._editor ? this._element : this._toggle;
      const fields = [input, ...this._extraInputs];
      if (fields.at(-1).nextElementSibling !== anchor) for (const field of fields) anchor.before(field);
      const form = this._toggle.getAttribute("form");
      if (form === null) input.removeAttribute("form");
      else input.setAttribute("form", form);
    }
    input.value = submittedValues[0] ?? "";
    input.disabled = disabled || submittedValues.length === 0;
    for (let index = 1; index < submittedValues.length; index++) {
      let extra = this._extraInputs[index - 1];
      if (!extra) {
        extra = document.createElement("input");
        extra.type = "hidden";
        this._extraInputs.push(extra);
      }
      const previous = this._extraInputs[index - 2] ?? input;
      if (!previous.parentNode) extra.remove();
      else if (extra.previousElementSibling !== previous) previous.after(extra);
      extra.name = input.name;
      extra.value = submittedValues[index];
      extra.disabled = disabled;
      const form = input.getAttribute("form");
      if (form === null) extra.removeAttribute("form");
      else extra.setAttribute("form", form);
    }
    for (const extra of this._extraInputs.splice(Math.max(0, submittedValues.length - 1))) extra.remove();
    this._formObserver.takeRecords();
  }
  _getSelectedItems() {
    return SelectorEngine.find(`${SELECTOR_MENU_ITEM}.${CLASS_NAME_SELECTED}`, this._menu);
  }
  _getVisibleItems() {
    return SelectorEngine.find(SELECTOR_VISIBLE_ITEMS2, this._menu).filter((item) => {
      if (!this._editor) return isVisible(item);
      for (let current = item; current && current !== this._menu; current = current.parentElement) {
        const style = getComputedStyle(current);
        if (current.hidden || style.display === "none" || style.visibility === "hidden") return false;
      }
      return true;
    });
  }
  _filterItems(query) {
    const normalizedQuery = this._normalizeText(query.toLowerCase().trim());
    const items = SelectorEngine.find(SELECTOR_MENU_ITEM, this._menu);
    let visibleCount = 0;
    for (const item of items) {
      const text = this._normalizeText(item.textContent.toLowerCase().trim());
      const matches = !normalizedQuery || text.includes(normalizedQuery);
      item.style.display = matches ? "" : "none";
      if (matches) visibleCount++;
    }
    if (this._noResults) this._noResults.classList.toggle("d-none", visibleCount > 0);
  }
  _normalizeText(text) {
    if (this._config.searchNormalize) return text.normalize("NFD").replace(/[\u0300-\u036F]/g, "");
    return text;
  }
  _handleToggleKeydown(event) {
    if (event.isComposing || event.keyCode === 229) return;
    const { key } = event;
    if (key === ARROW_DOWN_KEY2 || key === ARROW_UP_KEY2) {
      event.preventDefault();
      const focusItem = () => {
        const items = this._getVisibleItems();
        ((key === ARROW_DOWN_KEY2 ? items[0] : items.at(-1)) ?? (isDisabled(this._searchInput) ? this._toggle : this._searchInput))?.focus();
      };
      if (this._isShown()) focusItem();
      else this._showMenu(focusItem);
      return;
    }
    if (key === ESCAPE_KEY2 && this._isShown()) {
      event.preventDefault();
      event.stopPropagation();
      this.hide();
      return;
    }
    if ((key === ENTER_KEY2 || key === SPACE_KEY2) && !this._isShown()) {
      event.preventDefault();
      this.show();
    }
  }
  _handleMenuKeydown(event) {
    if (event.isComposing || event.keyCode === 229) return;
    const { key, target } = event;
    if (key === ESCAPE_KEY2) {
      event.preventDefault();
      event.stopPropagation();
      this.hide();
      this._toggle?.focus();
      return;
    }
    if (key === TAB_KEY2) {
      this.hide();
      return;
    }
    const isInput = target.matches("input");
    if (key === ARROW_DOWN_KEY2 || key === ARROW_UP_KEY2) {
      event.preventDefault();
      const items = this._getVisibleItems();
      if (items.length > 0) getNextActiveElement(items, target, key === ARROW_DOWN_KEY2, !items.includes(target)).focus();
      return;
    }
    if ((key === HOME_KEY2 || key === END_KEY2) && !isInput) {
      event.preventDefault();
      const items = this._getVisibleItems();
      if (items.length > 0) (key === HOME_KEY2 ? items[0] : items.at(-1)).focus();
      return;
    }
    if ((key === ENTER_KEY2 || key === SPACE_KEY2) && !isInput) {
      event.preventDefault();
      const item = target.closest(SELECTOR_MENU_ITEM);
      if (item && !isDisabled(item)) this._selectItem(item);
    }
  }
};
EventHandler.on(document, EVENT_CLICK_DATA_API5, SELECTOR_DATA_TOGGLE4, function(event) {
  const instance = Combobox.getOrCreateInstance(this);
  if (this.matches("input") || this.querySelector(".combobox-input, .form-ghost")) {
    if (!event.target.closest(".chip")) {
      instance.focus();
      instance.show();
    }
    return;
  }
  event.preventDefault();
  instance.toggle();
});
onDocumentReady("DOMContentLoaded", () => {
  for (const toggle of SelectorEngine.find(SELECTOR_DATA_TOGGLE4)) Combobox.getOrCreateInstance(toggle);
});

// node_modules/vanilla-calendar-pro/index.mjs
var e = (e3) => /* @__PURE__ */ new Date(`${e3}T00:00:00`);
var t = (e3) => `${e3.getFullYear()}-${String(e3.getMonth() + 1).padStart(2, "0")}-${String(e3.getDate()).padStart(2, "0")}`;
var n = (e3) => new Date(e3.getFullYear(), e3.getMonth(), e3.getDate() + 1).getTime() - 1;
var a = (a2, l2) => a2.reduce((a3, o2) => {
  if (o2 instanceof Date || "number" == typeof o2) {
    let e3 = o2 instanceof Date ? o2 : new Date(o2);
    a3.push(t(e3));
  } else o2.match(/^(\d{4}-\d{2}-\d{2})$/g) ? a3.push(o2) : o2.replace(/(\d{4}-\d{2}-\d{2}).*?(\d{4}-\d{2}-\d{2})/g, (o3, r2, i2) => {
    var s2;
    let c2 = `${r2}:${i2}`, d2 = l2 ? l2.start.getTime() : -1 / 0, u2 = null == l2 || null == (s2 = l2.cursors) ? void 0 : s2.get(c2), m2 = void 0 !== u2 && u2 <= d2 ? new Date(u2) : e(r2), p2 = n(e(i2));
    if (l2) {
      if (p2 < d2) return o3;
      p2 = Math.min(p2, n(l2.end));
    }
    let h2 = false;
    for (let e3 = m2.getTime(); e3 <= p2; e3 = m2.setDate(m2.getDate() + 1)) (!l2 || e3 >= d2) && (null != l2 && l2.cursors && !h2 && (l2.cursors.set(c2, e3), h2 = true), a3.push(t(m2)));
    return o3;
  });
  return a3;
}, []);
var l = (e3, t2) => {
  if (t2 && t2.values.length === e3.length) {
    let n2 = 0;
    for (; n2 < e3.length && t2.values[n2] === e3[n2]; ) n2++;
    if (n2 === e3.length) return t2;
  }
  return { values: e3.slice(), set: new Set(e3) };
};
var o = /* @__PURE__ */ new WeakMap();
var r = (e3) => {
  var t2;
  let n2 = null != (t2 = e3.selectedHolidays) && t2[0] ? e3.selectedHolidays : [], r2 = JSON.stringify(n2.map((e4) => e4 instanceof Date ? e4.getTime() : e4)), i2 = o.get(e3);
  o.set(e3, { holidayKey: r2, holidays: (null == i2 ? void 0 : i2.holidayKey) === r2 ? i2.holidays : new Set(a(n2)), selected: l(e3.context.selectedDates, null == i2 ? void 0 : i2.selected), disabled: l(e3.context.disableDates, null == i2 ? void 0 : i2.disabled), enabled: l(e3.context.enableDates, null == i2 ? void 0 : i2.enabled), min: Date.parse(`${e3.context.displayDateMin}T00:00:00`), max: Date.parse(`${e3.context.displayDateMax}T00:00:00`), first: Date.parse(`${e3.context.selectedDates[0]}T00:00:00`), last: Date.parse(`${e3.context.selectedDates[e3.context.selectedDates.length - 1]}T00:00:00`) });
};
var i = (e3) => o.get(e3);
var s = ["motion", "time", "annotations", "weeks", "months"];
var c = /* @__PURE__ */ new WeakMap();
var d = {};
var u = /* @__PURE__ */ Object.freeze([]);
var m = (e3) => {
  var t2;
  return null == (t2 = c.get(e3)) ? d : t2;
};
var p = (e3, t2 = e3) => {
  if (t2.extensions && t2.extensions !== e3.extensions && (new Set(t2.extensions).size !== e3.extensions.length || t2.extensions.some((t3) => !e3.extensions.includes(t3)))) throw Error("Calendar extensions are fixed at construction. Create a new Calendar to change them.");
  let n2 = m(e3), a2 = (e4, t3, a3) => {
    if (e4 && !n2[t3]) throw Error(`The "${a3}" option requires ${t3}. Import { ${t3} } from 'vanilla-calendar-pro' and add it to extensions: [${t3}].`);
  };
  a2(t2.animation || t2.enableSwipe, "motion", t2.animation ? "animation" : "enableSwipe"), a2(t2.selectionTimeMode, "time", "selectionTimeMode"), a2(t2.popups && Object.keys(t2.popups).length || t2.onCreateDateRangeTooltip, "annotations", t2.onCreateDateRangeTooltip ? "onCreateDateRangeTooltip" : "popups"), a2("multiple" === t2.type, "months", "type"), a2("week" === t2.type || t2.enableCollapse || t2.enableWeekNumbers || t2.onClickWeekDay, "weeks", "week" === t2.type ? "type" : t2.enableCollapse ? "enableCollapse" : t2.enableWeekNumbers ? "enableWeekNumbers" : "onClickWeekDay");
};
var h = (e3, t2, n2) => {
  var a2;
  return null == (a2 = m(e3).annotations) ? void 0 : a2.tooltip(e3, t2, n2);
};
var v = /* @__PURE__ */ new WeakMap();
var y = (e3) => {
  let t2 = v.get(e3);
  return t2 || (t2 = { lastDateEl: null, isHovering: false, rangeMin: void 0, rangeMax: void 0, tooltipEl: null, timeoutId: null, frameId: null }, v.set(e3, t2)), t2;
};
var g = (e3) => {
  e3.context.mainElement.querySelectorAll("[data-vc-date-hover]").forEach((e4) => e4.removeAttribute("data-vc-date-hover"));
};
var f = (e3, t2, n2) => {
  e3.context[t2] = n2;
};
var x = (e3, t2) => void 0 === t2 || ("function" == typeof t2 ? t2(e3) : t2);
var b = (e3) => x(e3, e3.enableDateToggle);
var D = (e3) => {
  if (e3.length < 3 || e3.includes(void 0)) return e3.sort((e4, t3) => +new Date(e4) - new Date(t3));
  let t2 = e3.map((e4) => ({ date: e4, time: +new Date(e4) }));
  return t2.sort((e4, t3) => e4.time - t3.time), t2.forEach((t3, n2) => e3[n2] = t3.date), e3;
};
var M = (e3) => {
  var t2;
  let n2 = v.get(e3);
  n2 && (null == (t2 = n2.cleanup) || t2.call(n2), n2.cleanup = void 0, null !== n2.timeoutId && clearTimeout(n2.timeoutId), null !== n2.frameId && cancelAnimationFrame(n2.frameId), n2.lastDateEl = null, n2.tooltipEl = null, n2.timeoutId = null, n2.frameId = null, v.delete(e3));
};
var w = (n2, l2, o2 = true) => {
  let r2 = y(n2);
  if (r2.lastDateEl = l2, g(n2), !r2.cleanup) {
    let a2 = n2.context.mainElement, l3 = /* @__PURE__ */ ((n3) => (a3) => {
      if (!n3.context.selectedDates[0] || 1 !== n3.context.selectedDates.length && !n3.onCreateDateRangeTooltip) return;
      let l4 = y(n3);
      if (l4.isHovering) return;
      let o4 = a3.target;
      l4.isHovering = true, l4.frameId = requestAnimationFrame(() => {
        var a4;
        l4.frameId = null, l4.isHovering = false, !n3.context.isDestroyed && n3.context.mainElement.contains(o4) && (1 === n3.context.selectedDates.length ? ((n4, a5) => {
          var l5;
          let o5 = y(n4);
          if (n4.context.mainElement.hasAttribute("data-vc-dragging") || !a5 || null == n4 || null == (l5 = n4.context) || !l5.selectedDates[0]) return;
          if (!a5.closest('[data-vc="dates"]')) return o5.lastDateEl = null, h(n4, o5.tooltipEl, null), void g(n4);
          let r3 = a5.closest("[data-vc-date]");
          if (!r3 || o5.lastDateEl === r3) return;
          o5.lastDateEl = r3, h(n4, o5.tooltipEl, r3), g(n4);
          let i4 = r3.dataset.vcDate, s2 = e(n4.context.selectedDates[0]), c2 = e(i4), [d2, u2] = s2 < c2 ? [s2, c2] : [c2, s2], [m2, p2] = s2 < c2 ? [n4.context.selectedDates[0], i4] : [i4, n4.context.selectedDates[0]], v2 = new Set(n4.context.disableDates), f2 = new Date(d2);
          for (; f2 <= u2 && v2.has(t(f2)); ) f2.setDate(f2.getDate() + 1);
          f2 <= u2 && n4.context.mainElement.querySelectorAll("[data-vc-date]").forEach((t2) => {
            let n5 = t2.dataset.vcDate;
            if (n5 === m2 || n5 === p2) t2.dataset.vcDateHover = m2 === p2 ? "first-and-last" : n5 === m2 ? "first" : "last";
            else {
              let a6 = e(n5);
              a6 >= d2 && a6 <= u2 && !v2.has(n5) && (t2.dataset.vcDateHover = "");
            }
          });
        })(n3, o4) : n3.context.selectedDates[0] && n3.onCreateDateRangeTooltip && (null == (a4 = m(n3).annotations) || a4.hover(n3, o4)));
      });
    })(n2), o3 = () => ((e3) => {
      let t2 = y(e3);
      null !== t2.timeoutId && clearTimeout(t2.timeoutId), t2.timeoutId = setTimeout(() => {
        t2.timeoutId = null, !e3.context.isDestroyed && (t2.lastDateEl = null, h(e3, t2.tooltipEl, null), g(e3));
      }, 50);
    })(n2), i3 = (e3) => ((e4, t2) => {
      if ("Escape" !== t2.key || 1 !== e4.context.selectedDates.length) return;
      let n3 = y(e4);
      n3.lastDateEl = null, f(e4, "selectedDates", []), h(e4, n3.tooltipEl, null), g(e4);
    })(n2, e3);
    a2.addEventListener("mousemove", l3), a2.addEventListener("mouseleave", o3), a2.addEventListener("keydown", i3), r2.cleanup = () => {
      a2.removeEventListener("mousemove", l3), a2.removeEventListener("mouseleave", o3), a2.removeEventListener("keydown", i3);
    };
  }
  n2.disableDatesGaps && (null != r2.rangeMin || (r2.rangeMin = n2.context.displayDateMin), null != r2.rangeMax || (r2.rangeMax = n2.context.displayDateMax)), r2.tooltipEl = n2.onCreateDateRangeTooltip ? n2.context.mainElement.querySelector("[data-vc-date-range-tooltip]") : null;
  let i2 = null == l2 ? void 0 : l2.dataset.vcDate;
  if (i2) {
    let e3 = 1 === n2.context.selectedDates.length && n2.context.selectedDates[0].includes(i2);
    f(n2, "selectedDates", e3 && !b(n2) ? [i2, i2] : e3 && b(n2) ? [] : n2.context.selectedDates.length > 1 ? [i2] : [...n2.context.selectedDates, i2]), n2.context.selectedDates.length > 1 && D(n2.context.selectedDates);
  }
  ({ set: () => {
    n2.disableDatesGaps && ((n3) => {
      var a2, l3;
      if (null == n3 || null == (a2 = n3.context) || null == (a2 = a2.selectedDates) || !a2[0] || null == (l3 = n3.context.disableDates) || !l3[0]) return;
      let o3 = e(n3.context.selectedDates[0]), [r3, i3] = n3.context.disableDates.map((t2) => e(t2)).reduce(([e3, t2], n4) => [o3 >= n4 ? n4 : e3, o3 < n4 && null === t2 ? n4 : t2], [null, null]);
      r3 && f(n3, "displayDateMin", t(new Date(r3.setDate(r3.getDate() + 1)))), i3 && f(n3, "displayDateMax", t(new Date(i3.setDate(i3.getDate() - 1)))), n3.disableDatesPast && !n3.disableAllDates && e(n3.context.displayDateMin) < e(n3.context.dateToday) && f(n3, "displayDateMin", n3.context.dateToday);
    })(n2), h(n2, r2.tooltipEl, l2);
  }, reset: () => {
    if (!o2) return;
    let [e3, t2] = [n2.context.selectedDates[0], n2.context.selectedDates[n2.context.selectedDates.length - 1]], i3 = n2.context.selectedDates[0] !== n2.context.selectedDates[n2.context.selectedDates.length - 1];
    f(n2, "selectedDates", e3 ? i3 ? n2.enableEdgeDatesOnly ? [e3, t2] : (() => {
      let l3 = new Set(n2.context.disableDates);
      return a([`${e3}:${t2}`]).filter((e4) => !l3.has(e4));
    })() : [n2.context.selectedDates[0], n2.context.selectedDates[0]] : []), n2.disableDatesGaps && (f(n2, "displayDateMin", r2.rangeMin), f(n2, "displayDateMax", r2.rangeMax)), n2.onCreateDateRangeTooltip && h(n2, r2.tooltipEl, n2.context.selectedDates[0] ? l2 : null);
  } })[1 === n2.context.selectedDates.length ? "set" : "reset"]();
};
var E = (e3) => e3.getRootNode ? e3.getRootNode() : document;
var k = /* @__PURE__ */ new WeakSet();
var T = "data-vc-prev-tabindex";
var A = (e3) => e3.tabIndex >= 0 && !e3.hasAttribute("disabled") && "true" !== e3.getAttribute("aria-disabled");
var C = (e3) => {
  if (e3.hasAttribute(T)) return;
  let t2 = e3.getAttribute("tabindex");
  e3.setAttribute(T, null == t2 ? "" : t2);
};
var S = (e3) => {
  if (!e3.hasAttribute(T)) return;
  let t2 = e3.getAttribute(T);
  "" === t2 || null === t2 ? e3.removeAttribute("tabindex") : e3.setAttribute("tabindex", t2), e3.removeAttribute(T);
};
var $ = (e3) => {
  e3.setAttribute("inert", ""), e3.ariaHidden = "true", ((e4) => {
    A(e4) && (C(e4), e4.tabIndex = -1);
    let t2 = document.createTreeWalker(e4, NodeFilter.SHOW_ELEMENT, { acceptNode: (e5) => A(e5) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP });
    for (; t2.nextNode(); ) {
      let e5 = t2.currentNode;
      C(e5), e5.tabIndex = -1;
    }
  })(e3);
};
var Y = (e3) => {
  var t2;
  if (F(e3), !e3.context.isShowInInputMode || !e3.context.currentType) return;
  let n2 = e3.context.mainElement.contains(E(e3.context.mainElement).activeElement);
  e3.context.mainElement.dataset.vcCalendarHidden = "", f(e3, "isShowInInputMode", false), e3.inputMode && $(e3.context.mainElement), null != (t2 = e3.context.inputElement) && t2.hasAttribute("aria-expanded") && e3.context.inputElement.setAttribute("aria-expanded", "false"), e3.context.cleanupHandlers[0] && (e3.context.cleanupHandlers.forEach((e4) => e4()), f(e3, "cleanupHandlers", [])), e3.inputMode && e3.context.inputElement && n2 && (("function" == typeof e3.openOnFocus || true === e3.openOnFocus) && ((e4) => {
    k.add(e4);
  })(e3), e3.context.inputElement.focus()), e3.onHide && e3.onHide(e3);
};
var N = (e3) => {
  let t2 = [], n2 = document.createTreeWalker(e3, NodeFilter.SHOW_ELEMENT, { acceptNode: (e4) => {
    let t3 = e4;
    return t3.hasAttribute("inert") ? NodeFilter.FILTER_REJECT : t3.tabIndex >= 0 && !t3.hasAttribute("disabled") && "true" !== t3.getAttribute("aria-disabled") && "hidden" !== t3.style.visibility ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
  } });
  for (; n2.nextNode(); ) t2.push(n2.currentNode);
  return t2;
};
function I(e3) {
  if (null == e3 || !e3.getBoundingClientRect) return { top: 0, bottom: 0, left: 0, right: 0 };
  let t2 = e3.getBoundingClientRect(), n2 = document.documentElement;
  return { bottom: t2.bottom, right: t2.right, top: t2.top + window.scrollY - n2.clientTop, left: t2.left + window.scrollX - n2.clientLeft };
}
function L() {
  return { vw: Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0), vh: Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0) };
}
function W(e3, t2, n2 = 5) {
  let a2 = { top: true, bottom: true, left: true, right: true }, l2 = [];
  if (!t2 || !e3) return { canShow: a2, parentPositions: l2 };
  let { bottom: o2, top: r2 } = (function(e4) {
    let { top: t3, left: n3 } = { left: window.scrollX || document.documentElement.scrollLeft || 0, top: window.scrollY || document.documentElement.scrollTop || 0 }, { top: a3, left: l3 } = I(e4), { vh: o3, vw: r3 } = L(), i3 = a3 - t3, s3 = l3 - n3;
    return { top: i3, bottom: o3 - (i3 + e4.clientHeight), left: s3, right: r3 - (s3 + e4.clientWidth) };
  })(e3), { top: i2, left: s2 } = I(e3), { height: c2, width: d2 } = t2.getBoundingClientRect(), { vh: u2, vw: m2 } = L(), p2 = m2 / 2, h2 = u2 / 2;
  return [{ condition: i2 < h2, position: "top" }, { condition: i2 > h2, position: "bottom" }, { condition: s2 < p2, position: "left" }, { condition: s2 > p2, position: "right" }].forEach(({ condition: e4, position: t3 }) => {
    e4 && l2.push(t3);
  }), Object.assign(a2, { top: c2 <= r2 - n2, bottom: c2 <= o2 - n2, left: d2 <= s2, right: d2 <= m2 - s2 }), { canShow: a2, parentPositions: l2 };
}
var H = (e3, t2, n2) => {
  if (!e3) return;
  let a2 = "auto" === n2 ? (function(e4, t3) {
    let n3 = "left";
    if (!t3 || !e4) return n3;
    let { canShow: a3, parentPositions: l3 } = W(e4, t3), o3 = a3.left && a3.right;
    return (o3 && a3.bottom ? "center" : o3 && a3.top ? ["top", "center"] : Array.isArray(l3) ? ["bottom" === l3[0] ? "top" : "bottom", ...l3.slice(1)] : l3) || n3;
  })(e3, t2) : n2, l2 = { top: -t2.offsetHeight, bottom: e3.offsetHeight, left: 0, center: e3.offsetWidth / 2 - t2.offsetWidth / 2, right: e3.offsetWidth - t2.offsetWidth }, o2 = Array.isArray(a2) ? a2[0] : "bottom", r2 = Array.isArray(a2) ? a2[1] : a2;
  t2.dataset.vcPosition = o2;
  let { top: i2, left: s2 } = I(e3), c2 = i2 + l2[o2], d2 = s2 + l2[r2], { vw: u2 } = L();
  if (d2 + t2.clientWidth > u2) {
    let e4 = window.innerWidth - document.body.clientWidth;
    d2 = u2 - t2.clientWidth - e4;
  } else d2 < 0 && (d2 = 0);
  Object.assign(t2.style, { left: `${d2}px`, top: `${c2}px` });
};
var O = /* @__PURE__ */ new WeakMap();
var F = (e3) => {
  clearTimeout(O.get(e3)), O.delete(e3);
};
var q = (e3) => {
  F(e3), O.set(e3, setTimeout(() => {
    O.delete(e3), e3.context.isDestroyed || P(e3);
  }));
};
var P = (e3) => {
  var t2, n2;
  if (F(e3), e3.context.isShowInInputMode || e3.context.isDestroyed) return;
  if (!e3.context.currentType) return void e3.context.mainElement.click();
  f(e3, "cleanupHandlers", []), f(e3, "isShowInInputMode", true), e3.inputMode && ((n2 = e3.context.mainElement).removeAttribute("inert"), n2.removeAttribute("aria-hidden"), ((e4) => {
    S(e4), e4.querySelectorAll(`[${T}]`).forEach(S);
  })(n2)), H(e3.context.inputElement, e3.context.mainElement, e3.positionToInput), e3.context.mainElement.removeAttribute("data-vc-calendar-hidden"), null != (t2 = e3.context.inputElement) && t2.hasAttribute("aria-expanded") && e3.context.inputElement.setAttribute("aria-expanded", "true");
  let a2 = () => {
    H(e3.context.inputElement, e3.context.mainElement, e3.positionToInput);
  };
  window.addEventListener("resize", a2), e3.context.cleanupHandlers.push(() => window.removeEventListener("resize", a2));
  let l2 = (t3) => {
    if ("Escape" === t3.key) return Y(e3);
    if ("Tab" !== t3.key) return;
    let n3 = N(e3.context.mainElement);
    t3.composedPath()[0] === n3[t3.shiftKey ? 0 : n3.length - 1] && (t3.shiftKey && t3.preventDefault(), Y(e3));
  };
  document.addEventListener("keydown", l2), e3.context.cleanupHandlers.push(() => document.removeEventListener("keydown", l2));
  let o2 = (t3) => {
    var n3;
    let a3 = null == (n3 = t3.composedPath()[0]) ? t3.target : n3;
    a3 === e3.context.inputElement || e3.context.mainElement.contains(a3) || Y(e3);
  };
  document.addEventListener("click", o2, { capture: true }), e3.context.cleanupHandlers.push(() => document.removeEventListener("click", o2, { capture: true })), e3.onShow && e3.onShow(e3);
};
var R = 'The calendar has not been initialized, please initialize it using the "init()" method first.';
var _ = "You specified an incorrect language label or did not specify the required number of values \u200B\u200Bfor \xABlocale.weekdays\xBB or \xABlocale.months\xBB.";
var j = (e3) => String(e3).replace(/[&<>"']/g, (e4) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e4]);
var z = (e3, t2) => `
  <div class="${j(e3.styles.header)}" data-vc="header" role="group" aria-label="${j(e3.labels.navigation)}">
${t2 ? `    <#ArrowPrev [${t2}] />
` : ""}    <div class="${j(e3.styles.headerContent)}" data-vc-header="content" aria-live="polite" aria-atomic="true">
      <#Month />
      <#Year />
    </div>
${t2 ? `    <#ArrowNext [${t2}] />
` : ""}  </div>
`;
var K = (e3, t2 = "month") => `${z(e3, t2)}  <div class="${j(e3.styles.wrapper)}" data-vc="wrapper">
    <#WeekNumbers />
    <div class="${j(e3.styles.content)}" data-vc="content" role="grid">
      <#Week />
      <#Dates />
      <#DateRangeTooltip />
    </div>
  </div>
  <#Collapse />
  <#ControlTime />
`;
var U = (e3) => e3;
var B = /* @__PURE__ */ new WeakMap();
var X = (e3) => {
  var t2;
  null == (t2 = B.get(e3)) || t2.observer.disconnect(), B.delete(e3);
};
var G = X;
var Z = (e3) => {
  var t2;
  return !(e3.animation || e3.enableCollapse || e3.onCreateDateEls || e3.onCreateDateRangeTooltip || e3.disableDatesGaps || e3.popups && Object.keys(e3.popups).length || e3.sanitizerHTML !== U || "default" !== e3.context.currentType && "multiple" !== e3.context.currentType || e3.layouts[e3.context.currentType] !== ("multiple" === e3.context.currentType ? null == (t2 = m(e3).months) ? void 0 : t2.layout(e3) : K(e3)));
};
var J = (e3) => JSON.stringify(Object.entries(e3).filter(([e4]) => "context" !== e4 && "selectedDates" !== e4), (e4, t2) => "function" == typeof t2 || t2);
var V = ({ context: e3 }) => JSON.stringify([e3.currentType, e3.locale, e3.dateToday, e3.dateMin, e3.dateMax, e3.displayDateMin, e3.displayDateMax, e3.selectedYear, e3.selectedMonth, e3.displayMonthsCount, e3.selectedHours, e3.selectedMinutes, e3.selectedKeeping, e3.selectedTime]);
var Q = (e3) => JSON.stringify([V(e3), e3.context.displayYear, e3.context.displayWeekDate, e3.context.selectedDates, e3.context.disableDates, e3.context.enableDates]);
var ee = (e3, t2 = false) => {
  let n2 = B.get(e3);
  if (!n2 || !t2 && !n2.fullLayout || n2.dirty || n2.observer.takeRecords().length || !Z(e3)) return;
  let a2 = E(e3.context.mainElement).activeElement;
  if (!a2 || a2 === e3.context.mainElement || !e3.context.mainElement.contains(a2) || t2 && !a2.closest('[data-vc="column"], [data-vc="dates"], [data-vc-week="numbers"]')) try {
    if (n2.options === J(e3) && n2.context === Q(e3) && n2.timezone === new Intl.DateTimeFormat().resolvedOptions().timeZone) return n2;
  } catch (l2) {
  }
};
var te = (e3, t2 = false) => {
  if (X(e3), Z(e3) && !e3.context.isDestroyed) try {
    let n2 = J(e3), a2 = Q(e3);
    if (n2.length + a2.length > 262144) return;
    let l2 = Array.from(e3.context.mainElement.querySelectorAll('[data-vc="dates"]'));
    if (l2.length !== e3.context.displayMonthsCount) return;
    let o2 = { observer: new MutationObserver(() => o2.dirty = true), dirty: false, fullLayout: t2, options: n2, context: a2, structure: V(e3), timezone: new Intl.DateTimeFormat().resolvedOptions().timeZone, month: 12 * e3.context.selectedYear + e3.context.selectedMonth, count: l2.length };
    o2.observer.observe(e3.context.mainElement, { subtree: true, childList: true, attributes: true, characterData: true }), B.set(e3, o2);
  } catch (n2) {
    X(e3);
  }
};
var ne = (e3, t2, n2, a2 = "") => {
  t2 ? e3.getAttribute(n2) !== a2 && e3.setAttribute(n2, a2) : e3.getAttribute(n2) === a2 && e3.removeAttribute(n2);
};
var ae = (t2, n2, a2, l2, o2, r2, s2) => {
  var c2;
  let d2 = (p2 = r2, Date.parse(`${p2}T00:00:00`)), u2 = i(t2), m2 = u2.min > d2 || u2.max < d2 || u2.disabled.set.has(r2) || !t2.selectionMonthsMode && "current" !== s2 || !t2.selectionYearsMode && e(r2).getFullYear() !== n2;
  var p2;
  ne(a2, m2, "data-vc-date-disabled"), l2 && ne(l2, m2, "aria-disabled", "true"), l2 && m2 && ne(l2, true, "tabindex", "-1"), l2 && l2.disabled !== !!m2 && (l2.disabled = !!m2), ne(a2, !t2.disableToday && t2.context.dateToday === r2, "data-vc-date-today"), ne(a2, !t2.disableToday && t2.context.dateToday === r2, "aria-current", "date"), ne(a2, null == (c2 = t2.selectedWeekends) ? void 0 : c2.includes(o2), "data-vc-date-weekend"), ne(a2, u2.holidays.has(r2), "data-vc-date-holiday");
  let h2 = u2.selected.set.has(r2), v2 = h2 ? "" : void 0;
  h2 ? (ne(a2, true, "aria-selected", "true"), t2.context.selectedDates.length > 1 && "multiple-ranged" === t2.selectionDatesMode && (t2.context.selectedDates[0] === r2 && t2.context.selectedDates[t2.context.selectedDates.length - 1] === r2 ? v2 = "first-and-last" : t2.context.selectedDates[0] === r2 ? v2 = "first" : t2.context.selectedDates[t2.context.selectedDates.length - 1] === r2 && (v2 = "last"), t2.context.selectedDates[0] !== r2 && t2.context.selectedDates[t2.context.selectedDates.length - 1] !== r2 && (v2 = "middle"))) : a2.hasAttribute("data-vc-date-selected") && a2.removeAttribute("aria-selected"), !u2.disabled.set.has(r2) && t2.enableEdgeDatesOnly && t2.context.selectedDates.length > 1 && "multiple-ranged" === t2.selectionDatesMode && (d2 > u2.first && d2 < u2.last ? v2 = "middle" : "middle" === v2 && (v2 = void 0)), void 0 === v2 ? a2.hasAttribute("data-vc-date-selected") && a2.removeAttribute("data-vc-date-selected") : ne(a2, true, "data-vc-date-selected", v2);
};
var le = /* @__PURE__ */ new Map();
var oe = /* @__PURE__ */ new Map();
var re = (e3, t2, n2) => {
  var a2, l2;
  let o2 = null == (a2 = e3.disableWeekdays) ? void 0 : a2.includes(n2), r2 = e3.disableAllDates && !(null == (l2 = e3.context.enableDates) || !l2[0]), s2 = i(e3);
  if ((o2 || r2) && !s2.enabled.set.has(t2) && !s2.disabled.set.has(t2)) {
    let n3 = e3.context.disableDates;
    if (s2.disabled.set.add(t2), e3.onCreateDateEls) n3.push(t2), D(n3), s2.disabled.values = n3.slice();
    else {
      let e4 = +new Date(t2), a3 = 0, l3 = n3.length;
      for (; a3 < l3; ) {
        let t3 = a3 + l3 >>> 1;
        +new Date(n3[t3]) <= e4 ? a3 = t3 + 1 : l3 = t3;
      }
      n3.splice(a3, 0, t2), s2.disabled.values.splice(a3, 0, t2);
    }
  }
};
var ie = (t2, n2, a2, l2, o2, i2) => {
  var s2;
  let c2, d2 = e(o2).getDay(), u2 = "string" == typeof t2.locale && t2.locale.length ? t2.locale : "en", p2 = document.createElement("div");
  p2.className = t2.styles.date, p2.dataset.vcDate = o2, p2.dataset.vcDateMonth = i2, p2.dataset.vcDateWeekDay = String(d2), p2.role = "gridcell", ("current" === i2 || t2.displayDatesOutside) && (c2 = document.createElement("button"), c2.className = t2.styles.dateBtn, c2.type = "button", c2.dataset.vcDateBtn = "", c2.ariaLabel = ((e3, t3) => {
    let n3 = `${t3}:${e3}`, a3 = oe.get(n3);
    if (void 0 !== a3) return a3;
    let l3 = le.get(t3);
    l3 || (l3 = new Intl.DateTimeFormat(t3, { dateStyle: "long", timeZone: "UTC" }), le.size >= 8 && le.delete(le.keys().next().value), le.set(t3, l3));
    let o3 = l3.format(/* @__PURE__ */ new Date(`${e3}T00:00:00.000Z`));
    return oe.size >= 512 && oe.delete(oe.keys().next().value), oe.set(n3, o3), o3;
  })(o2, u2), c2.innerText = String(l2), p2.appendChild(c2)), t2.enableWeekNumbers && (null == (s2 = m(t2).weeks) || s2.date(t2, p2, o2)), re(t2, o2, d2), ae(t2, n2, p2, c2, d2, o2, i2), a2.addDate(p2), t2.onCreateDateEls && (t2.onCreateDateEls(t2, p2), r(t2));
};
var se = [{ container: '[data-vc="dates"]', item: "[data-vc-date-btn]", active: ["[data-vc-date-selected] [data-vc-date-btn]", "[data-vc-date-today] [data-vc-date-btn]"] }, { container: '[data-vc="months"]', item: "[data-vc-months-month]", active: ["[data-vc-months-month-selected]"] }, { container: '[data-vc="years"]', item: "[data-vc-years-year]", active: ["[data-vc-years-year-selected]"] }];
var ce = (e3) => !e3.hasAttribute("disabled") && "true" !== e3.getAttribute("aria-disabled");
var de = (e3, t2, n2) => {
  if (n2 && ce(n2)) return e3.querySelectorAll(`${t2.item}:not([tabindex="-1"])`).forEach((e4) => {
    e4 !== n2 && (e4.tabIndex = -1);
  }), void ("0" !== n2.getAttribute("tabindex") && (n2.tabIndex = 0));
  let a2 = Array.from(e3.querySelectorAll(t2.item));
  if (!a2[0]) return;
  let l2 = ((e4, t3, n3) => {
    var a3;
    let l3 = t3.active.map((t4) => e4.querySelector(t4)).find((e5) => !!e5 && ce(e5));
    return null == (a3 = null == l3 ? n3.find(ce) : l3) ? n3[0] : a3;
  })(e3, t2, a2);
  a2.forEach((e4) => {
    let t3 = e4 === l2 ? 0 : -1;
    e4.getAttribute("tabindex") !== String(t3) && (e4.tabIndex = t3);
  });
};
var ue = (e3) => {
  let t2 = e3.target, n2 = se.find((e4) => {
    var n3;
    return null == (n3 = t2.matches) ? void 0 : n3.call(t2, e4.item);
  }), a2 = n2 ? t2.closest(n2.container) : null;
  n2 && a2 && de(a2, n2, t2);
};
var me = (e3) => {
  se.forEach((t2) => {
    e3.context.mainElement.querySelectorAll(t2.container).forEach((e4) => {
      e4.closest("[data-vc-ghost]") || de(e4, t2, null);
    });
  });
};
var pe = (e3, t2, n2 = true) => {
  var a2;
  G(e3);
  let l2 = new Date(e3.context.selectedYear, e3.context.selectedMonth, 1), o2 = e3.context.mainElement.querySelectorAll('[data-vc="dates"]'), i2 = m(e3).weeks, s2 = e3.enableWeekNumbers ? e3.context.mainElement.querySelectorAll('[data-vc-week="numbers"]') : [], c2 = null == (a2 = m(e3).annotations) ? void 0 : a2.prepare(e3, o2.length);
  o2.forEach((n3, a3) => {
    e3.selectionDatesMode || (n3.dataset.vcDatesDisabled = "");
    let o3 = t2 ? 12 * e3.context.selectedYear + e3.context.selectedMonth + a3 - t2.month : -1;
    if (t2 && o3 >= 0 && o3 < t2.count) return;
    if (n3.textContent = "", r(e3), "week" === e3.context.currentType) return null == i2 || i2.dates(e3, n3), null == c2 || c2(n3), void (null == i2 || i2.numbers(e3, 0, 7, s2[a3], n3));
    let d2 = new Date(l2);
    d2.setMonth(d2.getMonth() + a3);
    let u2 = d2.getMonth(), m2 = d2.getFullYear(), p2 = (new Date(m2, u2, 1).getDay() - e3.firstWeekday + 7) % 7, h2 = new Date(Date.UTC(m2, u2 + 1, 0)).getUTCDate(), v2 = p2 + h2, y2 = Math.ceil(v2 / 7), g2 = 7 * y2 - v2, f2 = [];
    for (let t3 = 0; t3 < y2; t3++) {
      let t4 = document.createElement("div");
      t4.className = e3.styles.datesRow, t4.setAttribute("data-vc-dates", "row"), t4.setAttribute("role", "row"), f2.push(t4);
    }
    let x2 = 0, b2 = 0, D2 = { addDate: (e4) => {
      f2[x2].appendChild(e4), b2++, b2 >= 7 && (x2++, b2 = 0);
    } };
    ((e4, t3, n4, a4, l3) => {
      let o4 = new Date(Date.UTC(n4, a4, 0)).getUTCDate() - (l3 - 1), r2 = 0 === a4 ? n4 - 1 : n4, i3 = 0 === a4 ? 12 : a4 < 10 ? `0${a4}` : a4;
      for (let s3 = l3; s3 > 0; s3--, o4++) ie(e4, n4, t3, o4, `${r2}-${i3}-${o4}`, "prev");
    })(e3, D2, m2, u2, p2), ((e4, t3, n4, a4, l3) => {
      let o4 = l3 + 1 < 10 ? `0${l3 + 1}` : l3 + 1;
      for (let r2 = 1; r2 <= n4; r2++) ie(e4, a4, t3, r2, `${a4}-${o4}-${r2 < 10 ? `0${r2}` : r2}`, "current");
    })(e3, D2, h2, m2, u2), ((e4, t3, n4, a4, l3) => {
      let o4 = l3 + 1 === 12 ? a4 + 1 : a4, r2 = l3 + 1 === 12 ? "01" : l3 + 2 < 10 ? `0${l3 + 2}` : l3 + 2;
      for (let i3 = 1; i3 <= n4; i3++) {
        let n5 = `${o4}-${r2}-${i3 < 10 ? `0${i3}` : String(i3)}`;
        ie(e4, a4, t3, i3, n5, "next");
      }
    })(e3, D2, g2, m2, u2);
    for (let e4 of f2) n3.appendChild(e4);
    null == c2 || c2(n3), null == i2 || i2.numbers(e3, p2, h2, s2[a3], n3);
  }), me(e3), n2 && te(e3, null == t2 ? void 0 : t2.fullLayout);
};
var he = (e3, t2) => `${z(e3, "Years" === t2 ? "year" : void 0)}  <div class="${j(e3.styles.wrapper)}" data-vc="wrapper">
    <div class="${j(e3.styles.content)}" data-vc="content">
      <#${t2} />
    </div>
  </div>
`;
var ve = (e3) => he(e3, "Months");
var ye = (e3) => he(e3, "Years");
var fe = (e3, t2, n2) => e3.labels["arrow" + ("prev" === t2 ? "Prev" : "Next")][n2];
var xe = { ArrowNext: (e3, t2) => `<button type="button" class="${j(e3.styles.arrowNext)}" data-vc-arrow="next" aria-label="${j(fe(e3, "next", t2))}"></button>`, ArrowPrev: (e3, t2) => `<button type="button" class="${j(e3.styles.arrowPrev)}" data-vc-arrow="prev" aria-label="${j(fe(e3, "prev", t2))}"></button>`, Dates: (e3) => `<div class="${j(e3.styles.dates)}" data-vc="dates" role="rowgroup" aria-label="${j(e3.labels.dates)}"></div>`, Month: (e3) => `<button type="button" class="${j(e3.styles.month)}" data-vc="month"></button>`, Months: (e3) => `<div class="${j(e3.styles.months)}" data-vc="months" role="grid" aria-label="${j(e3.labels.months)}"></div>`, Week: (e3) => `<div class="${j(e3.styles.week)}" data-vc="week" role="row" aria-label="${j(e3.labels.week)}"></div>`, Year: (e3) => `<button type="button" class="${j(e3.styles.year)}" data-vc="year"></button>`, Years: (e3) => `<div class="${j(e3.styles.years)}" data-vc="years" role="grid" aria-label="${j(e3.labels.years)}"></div>` };
var be = (e3, t2) => t2.replace(/[\n\t]/g, "").replace(/<#(?!\/?Multiple)(.*?)>/g, (t3, n2) => {
  let a2 = (n2.match(/\[(.*?)\]/) || [])[1], l2 = ((e4, t4) => {
    var n3, a3, l3, o3;
    return "Collapse" === t4 ? null == (n3 = m(e4).weeks) ? void 0 : n3.component : "WeekNumbers" === t4 ? null == (a3 = m(e4).weeks) ? void 0 : a3.numbersComponent : "DateRangeTooltip" === t4 ? null == (l3 = m(e4).annotations) ? void 0 : l3.component : "ControlTime" === t4 ? null == (o3 = m(e4).time) ? void 0 : o3.component : Object.prototype.hasOwnProperty.call(xe, t4) ? xe[t4] : void 0;
  })(e3, n2.replace(/[/\s\n\t]|\[(.*?)\]/g, "")), o2 = l2 ? l2(e3, null == a2 ? null : a2) : "";
  return e3.sanitizerHTML(o2);
}).replace(/[\n\t]/g, "");
var De = (e3, t2) => {
  var n2, a2, l2;
  let o2 = m(e3), r2 = { default: K, month: ve, year: ye, multiple: null == (n2 = o2.months) ? void 0 : n2.layout, week: null == (a2 = o2.weeks) ? void 0 : a2.layout };
  var i2;
  Object.keys(r2).forEach((t3) => {
    var n3, a3;
    let l3 = t3;
    e3.layouts[l3].length || (e3.layouts[l3] = null == (n3 = null == (a3 = r2[l3]) ? void 0 : a3.call(r2, e3)) ? "" : n3);
  }), e3.context.mainElement.className = e3.styles.calendar, e3.context.mainElement.dataset.vc = "calendar", e3.context.mainElement.dataset.vcType = e3.context.currentType, e3.context.mainElement.toggleAttribute("data-vc-swipe", e3.enableSwipe), e3.context.mainElement.role = e3.inputMode ? "dialog" : "group", e3.context.mainElement.tabIndex = -1, e3.context.mainElement.ariaLabel = e3.labels.application, null != (l2 = o2.months) && l2.render(e3, t2) || (null == (i2 = o2.time) || i2.destroy(e3), e3.context.mainElement.innerHTML = e3.sanitizerHTML(be(e3, e3.layouts[e3.context.currentType]))), ((e4) => {
    let t3 = ["multiple", "multiple-ranged"].includes(String(e4.selectionDatesMode));
    e4.context.mainElement.querySelectorAll('[data-vc="content"][role="grid"]').forEach((e5) => {
      t3 ? e5.setAttribute("aria-multiselectable", "true") : e5.removeAttribute("aria-multiselectable");
    });
  })(e3);
};
var Me = (e3, t2, n2, a2) => {
  e3.style.visibility = n2 ? "hidden" : "", t2.style.visibility = a2 ? "hidden" : "";
};
var we = (n2) => {
  if ("month" === n2.context.currentType) return;
  let a2 = n2.context.mainElement.querySelector('[data-vc-arrow="prev"]'), l2 = n2.context.mainElement.querySelector('[data-vc-arrow="next"]');
  a2 && l2 && { default: () => ((n3, a3, l3) => {
    let o2 = e(t(new Date(n3.context.selectedYear, n3.context.selectedMonth, 1))), r2 = new Date(o2.getTime()), i2 = new Date(o2.getTime());
    r2.setMonth(r2.getMonth() - n3.monthsToSwitch), i2.setMonth(i2.getMonth() + n3.monthsToSwitch);
    let s2 = e(n3.context.dateMin), c2 = e(n3.context.dateMax);
    n3.selectionYearsMode || (s2.setFullYear(o2.getFullYear()), c2.setFullYear(o2.getFullYear())), Me(a3, l3, !n3.selectionMonthsMode || r2.getFullYear() < s2.getFullYear() || r2.getFullYear() === s2.getFullYear() && r2.getMonth() < s2.getMonth(), !n3.selectionMonthsMode || i2.getFullYear() > c2.getFullYear() || i2.getFullYear() === c2.getFullYear() && i2.getMonth() > c2.getMonth() - (n3.context.displayMonthsCount - 1));
  })(n2, a2, l2), year: () => ((t2, n3, a3) => {
    let l3 = e(t2.context.dateMin), o2 = e(t2.context.dateMax);
    Me(n3, a3, !!(l3.getFullYear() && t2.context.displayYear - 7 <= l3.getFullYear()), !!(o2.getFullYear() && t2.context.displayYear + 7 >= o2.getFullYear()));
  })(n2, a2, l2), week: () => {
    var e3;
    return null == (e3 = m(n2).weeks) ? void 0 : e3.arrows(n2, a2, l2);
  } }["multiple" === n2.context.currentType ? "default" : n2.context.currentType]();
};
var Ee = (e3, t2, n2) => String(e3.locale).includes("-u-ca-") ? new Date(t2, n2).toLocaleDateString(e3.locale, { year: "numeric" }) : String(t2);
var ke = (e3, t2) => {
  let n2 = e3.context.mainElement.querySelectorAll('[data-vc="month"]'), a2 = e3.context.mainElement.querySelectorAll('[data-vc="year"]'), l2 = new Date(e3.context.selectedYear, e3.context.selectedMonth, 1);
  [n2, a2].forEach((n3) => null == n3 ? void 0 : n3.forEach((n4, a3) => {
    (!t2 || t2.includes(a3)) && ((e4, t3, n5, a4, l3) => {
      let o2 = new Date(a4.setFullYear(e4.context.selectedYear, e4.context.selectedMonth + n5)).getFullYear(), r2 = new Date(a4.setMonth(e4.context.selectedMonth + n5)).getMonth(), i2 = e4.context.locale.months.long[r2], s2 = Ee(e4, o2, r2), c2 = t3.closest('[data-vc="column"]');
      c2 && (c2.ariaLabel = `${i2} ${s2}`);
      let d2 = { month: { id: r2, label: i2 }, year: { id: o2, label: s2 } };
      t3.innerText = String(d2[l3].label), t3.dataset[`vc${l3.charAt(0).toUpperCase() + l3.slice(1)}`] = String(d2[l3].id), t3.ariaLabel = `${e4.labels[l3]} ${d2[l3].label}`;
      let u2 = { month: e4.selectionMonthsMode, year: e4.selectionYearsMode }, m2 = false === u2[l3] || "only-arrows" === u2[l3];
      m2 && (t3.tabIndex = -1), t3.disabled = m2;
    })(e3, n4, a3, l2, n4.dataset.vc);
  }));
};
var Te = (e3, t2, n2, a2, l2) => {
  let o2 = { month: { selected: "data-vc-months-month-selected", aria: "aria-selected", value: "vcMonthsMonth", selectedProperty: "selectedMonth" }, year: { selected: "data-vc-years-year-selected", aria: "aria-selected", value: "vcYearsYear", selectedProperty: "selectedYear" } };
  var r2, i2;
  l2 && (null == (r2 = e3.context.mainElement.querySelectorAll({ month: "[data-vc-months-month]", year: "[data-vc-years-year]" }[n2])) || r2.forEach((e4) => {
    var t3;
    e4.removeAttribute(o2[n2].selected), null == (t3 = e4.parentElement) || t3.removeAttribute(o2[n2].aria);
  }), f(e3, o2[n2].selectedProperty, Number(t2.dataset[o2[n2].value])), ke(e3), "year" === n2 && we(e3)), a2 && (t2.setAttribute(o2[n2].selected, ""), null == (i2 = t2.parentElement) || i2.setAttribute(o2[n2].aria, "true"));
};
var Ae = (e3, t2, n2, a2, l2, o2, r2, i2) => {
  let s2 = "month" === t2 ? "months" : "years", c2 = document.createElement("div");
  c2.className = e3.styles[`${s2}Cell`], c2.setAttribute(`data-vc-${s2}`, "cell"), c2.role = "gridcell";
  let d2 = n2.cloneNode(false);
  return d2.className = e3.styles["month" === t2 ? "monthsMonth" : "yearsYear"], d2.innerText = r2, d2.ariaLabel = i2, d2.setAttribute(`data-vc-${s2}-${t2}`, String(o2)), l2 && (d2.ariaDisabled = "true"), l2 && (d2.tabIndex = -1), d2.disabled = l2, c2.appendChild(d2), Te(e3, d2, t2, a2 === o2, false), c2;
};
var Ce = (e3, t2) => {
  var n2, a2;
  return null == (n2 = null == (a2 = m(e3).months) ? void 0 : a2.column(e3, t2)) ? { currentValue: null, columnID: 0 } : n2;
};
var Se = (t2, n2) => {
  var a2;
  let l2 = null == n2 || null == (a2 = n2.closest('[data-vc="header"]')) ? void 0 : a2.querySelector('[data-vc="year"]'), o2 = l2 ? Number(l2.dataset.vcYear) : t2.context.selectedYear, r2 = null != n2 && n2.dataset.vcMonth ? Number(n2.dataset.vcMonth) : t2.context.selectedMonth;
  f(t2, "currentType", "month"), De(t2, n2), ke(t2);
  let i2 = t2.context.mainElement.querySelector('[data-vc="months"]');
  if (!t2.selectionMonthsMode || !i2) return;
  let s2 = t2.monthsToSwitch > 1 ? t2.context.locale.months.long.map((e3, n3) => r2 - t2.monthsToSwitch * n3).concat(t2.context.locale.months.long.map((e3, n3) => r2 + t2.monthsToSwitch * n3)).filter((e3) => e3 >= 0 && e3 <= 12) : Array.from(Array(12).keys()), c2 = document.createElement("button");
  c2.type = "button";
  let d2, u2 = () => ({ min: e(t2.context.dateMin), max: e(t2.context.dateMax), monthCount: t2.context.displayMonthsCount - 1, columnID: Ce(t2, "month").columnID }), m2 = t2.onCreateMonthEls ? void 0 : u2();
  for (let e3 = 0; e3 < 12; e3++) {
    e3 % 4 == 0 && (d2 = document.createElement("div"), d2.className = t2.styles.monthsRow, d2.dataset.vcMonths = "row", d2.role = "row", i2.appendChild(d2));
    let { min: n3, max: a3, monthCount: l3, columnID: p2 } = null == m2 ? u2() : m2, h2 = Ae(t2, "month", c2, r2, o2 <= n3.getFullYear() && e3 < n3.getMonth() + p2 || o2 >= a3.getFullYear() && e3 > a3.getMonth() - l3 + p2 || o2 > a3.getFullYear() || e3 !== r2 && !s2.includes(e3), e3, t2.context.locale.months.short[e3], t2.context.locale.months.long[e3]);
    null == d2 || d2.appendChild(h2), t2.onCreateMonthEls && t2.onCreateMonthEls(t2, h2);
  }
  me(t2);
};
var $e = (e3) => {
  var t2;
  let n2 = e3.selectedWeekends ? [...e3.selectedWeekends] : [], a2 = [...e3.context.locale.weekdays.long].map((t3, a3) => ({ id: a3, titleShort: e3.context.locale.weekdays.short[a3], titleLong: t3, isWeekend: n2.includes(a3) })), l2 = [...a2.slice(e3.firstWeekday), ...a2.slice(0, e3.firstWeekday)], o2 = null == (t2 = m(e3).weeks) ? void 0 : t2.weekday(e3), r2 = document.createElement(o2 ? "div" : "b");
  e3.context.mainElement.querySelectorAll('[data-vc="week"]').forEach((t3) => {
    l2.forEach((n3) => {
      let a3 = r2.cloneNode(false);
      a3.className = e3.styles.weekDay, a3.role = "columnheader", a3.ariaLabel = n3.titleLong, a3.dataset.vcWeekDay = String(n3.id), n3.isWeekend && (a3.dataset.vcWeekDayOff = ""), o2 ? o2(a3, n3.titleShort, n3.titleLong) : a3.innerText = n3.titleShort, t3.appendChild(a3);
    });
  });
};
var Ye = (t2, n2) => {
  let a2 = null != n2 && n2.dataset.vcYear ? Number(n2.dataset.vcYear) : t2.context.selectedYear;
  f(t2, "currentType", "year"), De(t2, n2), ke(t2), we(t2);
  let l2 = t2.context.mainElement.querySelector('[data-vc="years"]');
  if (!t2.selectionYearsMode || !l2) return;
  let o2 = "multiple" === t2.type ? t2.context.selectedYear === a2 ? 0 : 1 : 0, r2 = document.createElement("button");
  r2.type = "button";
  let i2, s2 = () => [e(t2.context.dateMin).getFullYear(), e(t2.context.dateMax).getFullYear()], c2 = t2.onCreateYearEls ? void 0 : s2();
  for (let e3 = t2.context.displayYear - 7; e3 < t2.context.displayYear + 8; e3++) {
    (e3 - (t2.context.displayYear - 7)) % 5 == 0 && (i2 = document.createElement("div"), i2.className = t2.styles.yearsRow, i2.dataset.vcYears = "row", i2.role = "row", l2.appendChild(i2));
    let [n3, d2] = null == c2 ? s2() : c2, u2 = e3 < n3 + o2 || e3 > d2, m2 = Ee(t2, e3, t2.context.selectedMonth), p2 = m2.replace(/(\D)(?=[\d元])/, "$1\n"), h2 = Ae(t2, "year", r2, a2, u2, e3, p2, m2);
    null == i2 || i2.appendChild(h2), t2.onCreateYearEls && t2.onCreateYearEls(t2, h2);
  }
  me(t2);
};
var Ne = /* @__PURE__ */ new WeakMap();
var Ie = (e3) => {
  var t2, n2;
  let a2 = "not all" !== window.matchMedia("(prefers-color-scheme)").media;
  var l2, o2;
  if (!a2 || "system" !== e3.selectedTheme) return null == (l2 = (o2 = e3.context).cleanupSystemTheme) || l2.call(o2), void (e3.context.mainElement.dataset.vcTheme = a2 ? e3.selectedTheme : "light");
  let r2 = e3.themeAttrDetect.length ? document.querySelector(e3.themeAttrDetect) : null, i2 = e3.themeAttrDetect.replace(/^.*\[(.+)\]/g, (e4, t3) => t3), s2 = Ne.get(e3);
  if ((null == s2 ? void 0 : s2.element) === r2 && s2.attr === i2) return void s2.update();
  null == (t2 = (n2 = e3.context).cleanupSystemTheme) || t2.call(n2);
  let c2, d2 = window.matchMedia("(prefers-color-scheme: dark)"), u2 = () => {
    let t3 = null == r2 ? void 0 : r2.getAttribute(i2), n3 = !t3 || "system" === t3;
    e3.context.mainElement.dataset.vcTheme = n3 ? d2.matches ? "dark" : "light" : t3, n3 && !c2 ? d2.addEventListener ? (d2.addEventListener("change", u2), c2 = () => d2.removeEventListener("change", u2)) : (d2.addListener(u2), c2 = () => d2.removeListener(u2)) : !n3 && c2 && (c2(), c2 = void 0);
  }, m2 = r2 ? ((e4, t3, n3) => {
    let a3 = new MutationObserver((e5) => {
      for (let a4 = 0; a4 < e5.length; a4++) if (e5[a4].attributeName === t3) {
        n3();
        break;
      }
    });
    return a3.observe(e4, { attributes: true, attributeFilter: [t3] }), () => a3.disconnect();
  })(r2, i2, u2) : void 0;
  Ne.set(e3, { element: r2, attr: i2, update: u2 }), f(e3, "cleanupSystemTheme", () => {
    null == m2 || m2(), null == c2 || c2(), Ne.delete(e3), f(e3, "cleanupSystemTheme", void 0);
  }), u2();
};
function Le(e3) {
  return Le = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(e4) {
    return typeof e4;
  } : function(e4) {
    return e4 && "function" == typeof Symbol && e4.constructor === Symbol && e4 !== Symbol.prototype ? "symbol" : typeof e4;
  }, Le(e3);
}
function We(e3, t2, n2) {
  return (t2 = (function(e4) {
    var t3 = (function(e5) {
      if ("object" != Le(e5) || !e5) return e5;
      var t4 = e5[Symbol.toPrimitive];
      if (void 0 !== t4) {
        var n3 = t4.call(e5, "string");
        if ("object" != Le(n3)) return n3;
        throw TypeError("@@toPrimitive must return a primitive value.");
      }
      return String(e5);
    })(e4);
    return "symbol" == Le(t3) ? t3 : t3 + "";
  })(t2)) in e3 ? Object.defineProperty(e3, t2, { value: n2, enumerable: true, configurable: true, writable: true }) : e3[t2] = n2, e3;
}
function He(e3, t2) {
  var n2 = Object.keys(e3);
  if (Object.getOwnPropertySymbols) {
    var a2 = Object.getOwnPropertySymbols(e3);
    t2 && (a2 = a2.filter(function(t3) {
      return Object.getOwnPropertyDescriptor(e3, t3).enumerable;
    })), n2.push.apply(n2, a2);
  }
  return n2;
}
function Oe(e3) {
  for (var t2 = 1; t2 < arguments.length; t2++) {
    var n2 = null == arguments[t2] ? {} : arguments[t2];
    t2 % 2 ? He(Object(n2), true).forEach(function(t3) {
      We(e3, t3, n2[t3]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e3, Object.getOwnPropertyDescriptors(n2)) : He(Object(n2)).forEach(function(t3) {
      Object.defineProperty(e3, t3, Object.getOwnPropertyDescriptor(n2, t3));
    });
  }
  return e3;
}
var Fe = /* @__PURE__ */ new Map();
var qe = (e3, t2, n2) => {
  let a2 = new Intl.DateTimeFormat(e3, { [t2]: n2, timeZone: "UTC" });
  return Array.from({ length: "weekday" === t2 ? 7 : 12 }, (e4, n3) => {
    return (l2 = a2.format(new Date(Date.UTC(1978, "month" === t2 ? n3 : 0, "weekday" === t2 ? n3 + 1 : 1)))).charAt(0).toUpperCase() + l2.slice(1).replace(/\./, "");
    var l2;
  });
};
var Pe = (e3) => {
  if (e3.context.locale.weekdays.short[6] && e3.context.locale.weekdays.long[6] && e3.context.locale.months.short[11] && e3.context.locale.months.long[11]) return;
  if ("string" != typeof e3.locale) {
    var t2, n2, a2, l2;
    if (!(null != (t2 = e3.locale) && null != (t2 = t2.weekdays) && t2.short[6] && null != (n2 = e3.locale) && null != (n2 = n2.weekdays) && n2.long[6] && null != (a2 = e3.locale) && null != (a2 = a2.months) && a2.short[11] && null != (l2 = e3.locale) && null != (l2 = l2.months) && l2.long[11])) throw Error(_);
    return void f(e3, "locale", Oe({}, e3.locale));
  }
  if ("string" == typeof e3.locale && !e3.locale.length) throw Error(_);
  let o2 = Fe.get(e3.locale);
  o2 || (o2 = { weekdays: { short: qe(e3.locale, "weekday", "short"), long: qe(e3.locale, "weekday", "long") }, months: { short: qe(e3.locale, "month", "short"), long: qe(e3.locale, "month", "long") } }, Fe.size >= 8 && Fe.delete(Fe.keys().next().value), Fe.set(e3.locale, o2));
  for (let r2 of ["weekdays", "months"]) for (let t3 of ["short", "long"]) e3.context.locale[r2][t3].push(...o2[r2][t3]);
};
var Re = (e3, t2 = true) => {
  var n2;
  G(e3), Ie(e3), Pe(e3), De(e3), ke(e3), we(e3), null == (n2 = m(e3).time) || n2.render(e3), { default: () => {
    $e(e3), pe(e3, void 0, false);
  }, multiple: () => {
    $e(e3), pe(e3, void 0, false);
  }, week: () => {
    var t3;
    null == (t3 = m(e3).weeks) || t3.init(e3), $e(e3), pe(e3, void 0, false);
  }, month: () => Se(e3), year: () => Ye(e3) }[e3.context.currentType](), t2 && te(e3, true);
};
var _e = (t2, n2 = false) => {
  r(t2), t2.context.mainElement.querySelectorAll("[data-vc-date]").forEach((a2) => {
    let l2 = a2.querySelector("[data-vc-date-btn]"), o2 = a2.dataset.vcDate, r2 = e(o2), i2 = r2.getDay();
    n2 && re(t2, o2, i2);
    let s2 = n2 ? a2.dataset.vcDateMonth : "current";
    "prev" === s2 && r2.setMonth(r2.getMonth() + 1, 1), "next" === s2 && r2.setMonth(r2.getMonth() - 1, 1), ae(t2, n2 ? r2.getFullYear() : t2.context.selectedYear, a2, l2, i2, o2, s2);
  }), me(t2);
};
var je = (e3) => {
  let t2 = [{ container: '[data-vc="dates"]', row: '[data-vc-dates="row"]', item: "[data-vc-date-btn]" }, { container: '[data-vc="months"]', row: '[data-vc-months="row"]', item: "[data-vc-months-month]" }, { container: '[data-vc="years"]', row: '[data-vc-years="row"]', item: "[data-vc-years-year]" }], n2 = (e4) => !e4.disabled && "true" !== e4.getAttribute("aria-disabled"), a2 = (e4) => {
    let a3 = e4.target.closest("button");
    if (!a3 || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e4.key)) return;
    let l2, o2 = t2.find((e5) => a3.matches(e5.item)), r2 = o2 ? a3.closest(o2.container) : null;
    if (o2 && r2 && !r2.closest("[data-vc-ghost]") && n2(a3)) {
      if ("ArrowUp" === e4.key || "ArrowDown" === e4.key) l2 = ((e5, t3, a4, l3) => {
        var o3;
        let r3 = a4.closest(t3.row);
        if (!r3) return a4;
        let i2 = Array.from(e5.querySelectorAll(t3.row)), s2 = i2.indexOf(r3), c2 = Array.from(r3.children).indexOf(a4.parentElement), d2 = i2[s2 + l3], u2 = null == d2 || null == (o3 = d2.children[c2]) ? void 0 : o3.querySelector(t3.item);
        return u2 && n2(u2) ? u2 : a4;
      })(r2, o2, a3, "ArrowUp" === e4.key ? -1 : 1);
      else {
        let t3 = Array.from(r2.querySelectorAll(o2.item)).filter(n2), i2 = t3.indexOf(a3);
        if (-1 === i2) return;
        l2 = "ArrowLeft" === e4.key ? t3[Math.max(0, i2 - 1)] : t3[Math.min(t3.length - 1, i2 + 1)];
      }
      e4.preventDefault(), null == l2 || l2.focus();
    }
  };
  return e3.context.mainElement.addEventListener("keydown", a2), e3.context.mainElement.addEventListener("focusin", ue), () => {
    e3.context.mainElement.removeEventListener("keydown", a2), e3.context.mainElement.removeEventListener("focusin", ue);
  };
};
var ze = '[data-vc="dates"]';
var Ke = (e3, t2) => "next" === e3 ? t2 : -t2;
var Ue = (n2) => {
  let a2 = { selector: ze, shift: (a3) => ((n3, a4) => {
    let l2 = e(t(new Date(n3.context.selectedYear, n3.context.selectedMonth, 1)));
    l2.setMonth(l2.getMonth() + Ke(a4, n3.monthsToSwitch)), f(n3, "selectedMonth", l2.getMonth()), f(n3, "selectedYear", l2.getFullYear());
  })(n2, a3), render: (e3, t2) => pe(n2, t2) };
  return { default: a2, multiple: a2, week: { selector: ze, shift: (e3) => {
    var t2;
    return null == (t2 = m(n2).weeks) ? void 0 : t2.shift(n2, e3);
  }, render: () => pe(n2) }, year: { selector: '[data-vc="years"]', shift: (e3) => f(n2, "displayYear", n2.context.displayYear + Ke(e3, 15)), render: (e3) => Ye(n2, e3) }, month: null }[n2.context.currentType];
};
var Be = (e3, t2, n2) => {
  var a2;
  let l2 = Ue(e3);
  if (!l2) return;
  let { mainElement: o2 } = e3.context, r2 = o2.contains(E(o2).activeElement), i2 = "multiple" === e3.context.currentType ? ee(e3, true) : void 0;
  G(e3), l2.shift(t2);
  let s2 = i2 ? null == (a2 = m(e3).months) ? void 0 : a2.rotate(e3, i2) : void 0;
  s2 || (i2 = void 0), ke(e3, s2), we(e3);
  let c2 = m(e3).motion;
  c2 && e3.animation ? c2.navigate(e3, l2.selector, t2, () => l2.render(n2, i2)) : l2.render(n2, i2), ((e4, t3, n3) => {
    var a3;
    let { mainElement: l3 } = e4.context;
    if (!n3 || l3.contains(E(l3).activeElement)) return;
    let o3 = l3.querySelector(`[data-vc-arrow="${t3}"]`);
    if (o3 && "hidden" !== o3.style.visibility) return o3.focus();
    null == (a3 = Array.from(l3.querySelectorAll('[tabindex="0"]')).find((e5) => !e5.closest("[data-vc-ghost]"))) || a3.focus();
  })(e3, t2, r2);
};
var Xe = (e3, t2, n2) => {
  let a2 = t2.dataset.vcDate, l2 = t2.closest("[data-vc-date][data-vc-date-selected]"), o2 = b(e3);
  (!l2 || o2) && f(e3, "selectedDates", l2 ? e3.context.selectedDates.filter((e4) => e4 !== a2) : n2 ? [...e3.context.selectedDates, a2] : [a2]);
};
var Ge = (e3) => {
  var t2;
  return e3.inputMode && true === (null == (t2 = e3.context.inputElement) ? void 0 : t2.matches(":disabled"));
};
var Ze = ["month", "year"];
var Je = '[data-vc="column"]';
var Ve = (e3, t2, n2) => {
  let a2 = m(e3).motion;
  a2 && e3.animation ? a2.changeView(e3, t2, n2) : n2();
};
var Qe = (e3, t2) => {
  var n2;
  let { columnID: a2 } = Ce(e3, e3.context.currentType);
  f(e3, "currentType", e3.type), Ve(e3, a2, () => Re(e3)), null == (n2 = e3.context.mainElement.querySelector(`[data-vc="${t2}"]`)) || n2.focus();
};
var et = (e3) => {
  let t2 = (t3) => {
    var n2, a2;
    ((e4, t4) => {
      let n3 = t4.target, a3 = n3.closest("[data-vc-arrow]");
      a3 && (Be(e4, a3.dataset.vcArrow, n3), e4.onClickArrow && e4.onClickArrow(e4, t4));
    })(e3, t3), null == (n2 = m(e3).weeks) || n2.click(e3, t3), ((e4, t4) => {
      let n3 = t4.target, a3 = n3.closest("[data-vc-date-btn]");
      if (!e4.selectionDatesMode || !["single", "multiple", "multiple-ranged"].includes(e4.selectionDatesMode) || !a3 || Ge(e4)) return;
      let l2 = a3.closest("[data-vc-date]");
      ({ single: () => Xe(e4, l2, false), multiple: () => Xe(e4, l2, true), "multiple-ranged": () => w(e4, l2) })[e4.selectionDatesMode](), e4.context.selectedDates && D(e4.context.selectedDates), e4.onClickDate && e4.onClickDate(e4, t4), e4.inputMode && e4.context.inputElement && e4.context.mainElement && e4.onChangeToInput && e4.onChangeToInput(e4, t4);
      let o2 = n3.closest('[data-vc-date-month="prev"]'), r2 = n3.closest('[data-vc-date-month="next"]');
      ({ prev: () => e4.enableMonthChangeOnDayClick ? Be(e4, "prev") : _e(e4), next: () => e4.enableMonthChangeOnDayClick ? Be(e4, "next") : _e(e4), current: () => _e(e4) })[o2 ? "prev" : r2 ? "next" : "current"]();
    })(e3, t3), ((e4, t4) => {
      let n3 = { month: e4.selectionMonthsMode, year: e4.selectionYearsMode };
      Ze.forEach((a3) => {
        n3[a3] && t4.target && ((e5, t5, n4) => {
          let a4 = t5.target, l2 = a4.closest(`[data-vc="${n4}"]`), o2 = ((e6, t6) => {
            let n5 = t6.closest(Je);
            return n5 ? Array.from(e6.context.mainElement.querySelectorAll(Je)).indexOf(n5) : 0;
          })(e5, a4), r2 = { year: () => Ve(e5, o2, () => Ye(e5, a4)), month: () => Ve(e5, o2, () => Se(e5, a4)) };
          if (l2 && e5.onClickTitle && e5.onClickTitle(e5, t5), l2 && e5.context.currentType !== n4) {
            let t6 = a4.closest(Je);
            return r2[n4](), ((e6, t7, n5) => {
              var a5;
              return null == (a5 = (null == n5 ? e6.context.mainElement : n5).querySelector(`[data-vc-${t7}s-${t7}][tabindex="0"]`)) ? void 0 : a5.focus();
            })(e5, n4, t6);
          }
          let i2 = a4.closest(`[data-vc-${n4}s-${n4}]`);
          if (i2) return ((e6, t6, n5, a5) => {
            ({ year: () => {
              var t7;
              if ("multiple" === e6.type) return null == (t7 = m(e6).months) ? void 0 : t7.select(e6, "year", a5);
              f(e6, "selectedYear", Number(a5.dataset.vcYearsYear));
            }, month: () => {
              var t7;
              if ("multiple" === e6.type) return null == (t7 = m(e6).months) ? void 0 : t7.select(e6, "month", a5);
              f(e6, "selectedMonth", Number(a5.dataset.vcMonthsMonth));
            } })[n5](), { year: () => {
              var n6;
              return null == (n6 = e6.onClickYear) ? void 0 : n6.call(e6, e6, t6);
            }, month: () => {
              var n6;
              return null == (n6 = e6.onClickMonth) ? void 0 : n6.call(e6, e6, t6);
            } }[n5](), e6.context.currentType === e6.type ? Te(e6, a5, n5, true, true) : Qe(e6, n5);
          })(e5, t5, n4, i2);
          let s2 = a4.closest('[data-vc="grid"]'), c2 = a4.closest('[data-vc="column"]');
          (e5.context.currentType === n4 && l2 || "multiple" === e5.type && e5.context.currentType === n4 && s2 && !c2) && Qe(e5, n4);
        })(e4, t4, a3);
      });
    })(e3, t3), null == (a2 = m(e3).weeks) || a2.collapseClick(e3, t3);
  };
  return e3.context.mainElement.addEventListener("click", t2), () => e3.context.mainElement.removeEventListener("click", t2);
};
var tt = /* @__PURE__ */ new WeakMap();
var nt = (e3, t2) => {
  let n2 = e3[t2].map((e4) => e4 instanceof Date ? e4.getTime() : e4), l2 = tt.get(e3), o2 = null == l2 ? void 0 : l2[t2];
  if (o2 && n2.length === o2.values.length) {
    let e4 = 0;
    for (; e4 < n2.length && n2[e4] === o2.values[e4]; ) e4++;
    if (e4 === n2.length && o2.timezone === new Intl.DateTimeFormat().resolvedOptions().timeZone) return o2.dates.slice();
  }
  let r2 = a(e3[t2]);
  if (r2.length > 1 && D(r2), r2.length > 128 && r2.length <= 1e4 && n2.length <= 1e4) {
    let a2 = null == l2 ? {} : l2;
    a2[t2] = { values: n2, dates: r2.slice(), timezone: new Intl.DateTimeFormat().resolvedOptions().timeZone }, tt.set(e3, a2);
  } else l2 && delete l2[t2];
  return r2;
};
var at = (e3, t2) => "today" === e3 ? (() => {
  let e4 = /* @__PURE__ */ new Date();
  return new Date(e4.getTime() - 6e4 * e4.getTimezoneOffset()).toISOString().substring(0, 10);
})() : e3 instanceof Date || "number" == typeof e3 || "string" == typeof e3 ? a([e3])[0] : t2;
var lt = (e3, t2, n2) => {
  f(e3, "selectedMonth", t2), f(e3, "selectedYear", n2), f(e3, "displayYear", n2);
};
var ot = (t2) => {
  var n2, l2;
  if (t2.enableCollapse && !["default", "week"].includes(t2.type)) throw Error("The \xABenableCollapse\xBB parameter is only supported by the \xABdefault\xBB and \xABweek\xBB calendar types.");
  f(t2, "currentType", t2.type), ((e3) => {
    if ("multiple" === e3.type && (e3.displayMonthsCount <= 1 || e3.displayMonthsCount > 12) || "multiple" !== e3.type && e3.displayMonthsCount > 1) throw Error("For the \xABmultiple\xBB calendar type, the \xABdisplayMonthsCount\xBB parameter can have a value from 2 to 12, and for all others it cannot be greater than 1.");
    f(e3, "displayMonthsCount", e3.displayMonthsCount ? e3.displayMonthsCount : "multiple" === e3.type ? 2 : 1);
  })(t2), ((t3) => {
    var n3, a2, l3;
    let o2 = at(t3.dateMin, t3.dateMin), r2 = at(t3.dateMax, t3.dateMax), i2 = at(t3.displayDateMin, o2), s2 = at(t3.displayDateMax, r2);
    if (f(t3, "dateToday", at(t3.dateToday, t3.dateToday)), f(t3, "displayDateMin", i2 ? e(o2) >= e(i2) ? o2 : i2 : o2), f(t3, "displayDateMax", s2 ? e(r2) <= e(s2) ? r2 : s2 : r2), f(t3, "displayDateMin", t3.disableDatesPast && !t3.disableAllDates && e(i2) < e(t3.context.dateToday) || t3.disableAllDates ? t3.context.dateToday : i2), f(t3, "displayDateMax", t3.disableAllDates ? t3.context.dateToday : s2), f(t3, "disableDates", t3.disableDates[0] && !t3.disableAllDates ? nt(t3, "disableDates") : t3.disableAllDates ? [t3.context.displayDateMin] : []), f(t3, "enableDates", t3.enableDates[0] ? nt(t3, "enableDates") : []), null != (n3 = t3.context.enableDates) && n3[0] && null != (a2 = t3.context.disableDates) && a2[0]) {
      let e3 = new Set(t3.context.enableDates);
      f(t3, "disableDates", t3.context.disableDates.filter((t4) => !e3.has(t4)));
    }
    null != (l3 = t3.context.enableDates) && l3[0] && t3.disableAllDates && (f(t3, "displayDateMin", t3.context.enableDates[0]), f(t3, "displayDateMax", t3.context.enableDates[t3.context.enableDates.length - 1])), f(t3, "dateMin", t3.displayDisabledDates ? o2 : t3.context.displayDateMin), f(t3, "dateMax", t3.displayDisabledDates ? r2 : t3.context.displayDateMax);
  })(t2), ((t3) => {
    var n3;
    if (t3.enableJumpToSelectedDate && null != (n3 = t3.selectedDates) && n3[0] && void 0 === t3.selectedMonth && void 0 === t3.selectedYear) {
      let n4 = e(a(t3.selectedDates)[0]);
      return void lt(t3, n4.getMonth(), n4.getFullYear());
    }
    if (((t4) => {
      let n4 = t4.context.dateToday, l4 = (e3) => {
        let n5 = new Date(e3);
        lt(t4, n5.getMonth(), n5.getFullYear());
      };
      return t4.displayDateMin && "today" !== t4.displayDateMin && at(t4.displayDateMin, n4) > n4 ? (l4(e(at(t4.selectedDates.length && t4.selectedDates[0] ? a(t4.selectedDates)[0] : t4.displayDateMin, t4.displayDateMin))), true) : !!(t4.displayDateMax && "today" !== t4.displayDateMax && at(t4.displayDateMax, n4) < n4) && (l4(e(at(t4.selectedDates.length && t4.selectedDates[0] ? a(t4.selectedDates)[0] : t4.displayDateMax, t4.displayDateMax))), true);
    })(t3)) return;
    let l3 = void 0 !== t3.selectedMonth && Number(t3.selectedMonth) >= 0 && Number(t3.selectedMonth) < 12, o2 = void 0 !== t3.selectedYear && Number(t3.selectedYear) >= 0 && Number(t3.selectedYear) <= 9999;
    lt(t3, l3 ? Number(t3.selectedMonth) : e(t3.context.dateToday).getMonth(), o2 ? Number(t3.selectedYear) : e(t3.context.dateToday).getFullYear());
  })(t2), ((e3) => {
    var t3;
    f(e3, "selectedDates", null != (t3 = e3.selectedDates) && t3[0] ? a(e3.selectedDates) : []);
  })(t2), null == (n2 = m(t2).weeks) || n2.init(t2), null == (l2 = m(t2).time) || l2.init(t2);
};
var rt = (e3, { year: t2, month: n2, dates: a2, time: l2, locale: o2 }, r2 = true, i2) => {
  var s2, c2, d2, u2;
  G(e3);
  let p2 = m(e3);
  null == (s2 = p2.motion) || s2.reset(e3), null == (c2 = p2.time) || c2.destroy(e3), null == (d2 = p2.annotations) || d2.destroy(e3), M(e3);
  let h2 = { year: e3.selectedYear, month: e3.selectedMonth, dates: e3.selectedDates, time: e3.selectedTime };
  var v2;
  e3.selectedYear = t2 ? h2.year : e3.context.selectedYear, e3.selectedMonth = n2 ? h2.month : e3.context.selectedMonth, e3.selectedTime = l2 ? h2.time : e3.context.selectedTime, e3.selectedDates = "only-first" === a2 && null != (u2 = e3.context.selectedDates) && u2[0] ? [e3.context.selectedDates[0]] : true === a2 ? h2.dates : e3.context.selectedDates, o2 && f(e3, "locale", { months: { short: [], long: [] }, weekdays: { short: [], long: [] } }), ot(e3), r2 && (i2 && Pe(e3), i2 && i2.structure === V(e3) ? (Ie(e3), null == (v2 = p2.time) || v2.render(e3), _e(e3, true)) : Re(e3, false)), e3.selectedYear = h2.year, e3.selectedMonth = h2.month, e3.selectedDates = h2.dates, e3.selectedTime = h2.time, "multiple-ranged" === e3.selectionDatesMode && w(e3, null, !!a2), r2 && te(e3, true);
};
var it = (e3, t2, n2) => {
  if (!e3.context.isInit) throw Error(R);
  p(e3), rt(e3, Oe(Oe({}, { year: true, month: true, dates: true, time: true, locale: true }), t2), !(e3.inputMode && !e3.context.inputModeInit), n2), e3.onUpdate && e3.onUpdate(e3);
};
var st = ["extensions", "context", "init", "update", "destroy", "show", "hide", "set", "queryAndMemoize"];
var ct = (e3, t2, n2 = true) => {
  let a2 = Object.keys(t2);
  for (let l2 = 0; l2 < a2.length; l2++) {
    let o2 = a2[l2];
    "__proto__" !== o2 && "constructor" !== o2 && "prototype" !== o2 && (n2 && st.includes(String(o2)) || ("object" != typeof e3[o2] || null === e3[o2] || "object" != typeof t2[o2] || null === t2[o2] || t2[o2] instanceof Date || Array.isArray(t2[o2]) ? void 0 !== t2[o2] && (e3[o2] = t2[o2]) : ct(e3[o2], t2[o2], false)));
  }
};
var dt = { application: "Calendar", navigation: "Calendar Navigation", arrowNext: { month: "Next month", year: "Next list of years", week: "Next week" }, arrowPrev: { month: "Previous month", year: "Previous list of years", week: "Previous week" }, month: "Select month, current selected month:", months: "List of months", year: "Select year, current selected year:", years: "List of years", week: "Days of the week", weekNumber: "Numbers of weeks in a year", collapse: "Collapse to a single week", expand: "Expand to the whole month", dates: "Dates in the current month", selectingTime: "Selecting a time ", inputHour: "Hours", inputMinute: "Minutes", rangeHour: "Slider for selecting hours", rangeMinute: "Slider for selecting minutes", btnKeeping: "Switch AM/PM, current position:" };
var ut = { calendar: "vc", controls: "vc-controls", grid: "vc-grid", column: "vc-column", header: "vc-header", headerContent: "vc-header__content", month: "vc-month", year: "vc-year", arrowPrev: "vc-arrow vc-arrow_prev", arrowNext: "vc-arrow vc-arrow_next", wrapper: "vc-wrapper", content: "vc-content", months: "vc-months", monthsRow: "vc-months__row", monthsCell: "vc-months__cell", monthsMonth: "vc-months__month", years: "vc-years", yearsRow: "vc-years__row", yearsCell: "vc-years__cell", yearsYear: "vc-years__year", week: "vc-week", weekDay: "vc-week__day", weekDayBtn: "vc-week__day-btn", weekNumbers: "vc-week-numbers", weekNumbersTitle: "vc-week-numbers__title", weekNumbersContent: "vc-week-numbers__content", weekNumber: "vc-week-number", collapse: "vc-collapse", dates: "vc-dates", datesRow: "vc-dates__row", date: "vc-date", dateBtn: "vc-date__btn", datePopup: "vc-date__popup", dateRangeTooltip: "vc-date-range-tooltip", time: "vc-time", timeContent: "vc-time__content", timeHour: "vc-time__hour", timeMinute: "vc-time__minute", timeKeeping: "vc-time__keeping", timeRanges: "vc-time__ranges", timeRange: "vc-time__range" };
var mt = class {
  constructor() {
    We(this, "type", "default"), We(this, "inputMode", false), We(this, "openOnFocus", true), We(this, "positionToInput", "left"), We(this, "animation", false), We(this, "firstWeekday", 1), We(this, "monthsToSwitch", 1), We(this, "themeAttrDetect", "html[data-theme]"), We(this, "locale", "en"), We(this, "dateToday", "today"), We(this, "dateMin", "1970-01-01"), We(this, "dateMax", "2470-12-31"), We(this, "displayDateMin", void 0), We(this, "displayDateMax", void 0), We(this, "displayDatesOutside", true), We(this, "displayDisabledDates", false), We(this, "displayMonthsCount", void 0), We(this, "disableDates", []), We(this, "disableAllDates", false), We(this, "disableDatesPast", false), We(this, "disableDatesGaps", false), We(this, "disableWeekdays", []), We(this, "disableToday", false), We(this, "enableDates", []), We(this, "enableEdgeDatesOnly", true), We(this, "enableDateToggle", true), We(this, "enableWeekNumbers", false), We(this, "enableMonthChangeOnDayClick", true), We(this, "enableJumpToSelectedDate", false), We(this, "enableCollapse", false), We(this, "enableSwipe", false), We(this, "selectionDatesMode", "single"), We(this, "selectionMonthsMode", true), We(this, "selectionYearsMode", true), We(this, "selectionTimeMode", false), We(this, "selectedDates", []), We(this, "selectedMonth", void 0), We(this, "selectedYear", void 0), We(this, "selectedHolidays", []), We(this, "selectedWeekends", [0, 6]), We(this, "selectedTime", void 0), We(this, "selectedTheme", "system"), We(this, "timeMinHour", 0), We(this, "timeMaxHour", 23), We(this, "timeMinMinute", 0), We(this, "timeMaxMinute", 59), We(this, "timeControls", "all"), We(this, "timeStepHour", 1), We(this, "timeStepMinute", 1), We(this, "sanitizerHTML", U), We(this, "onClickDate", void 0), We(this, "onClickWeekDay", void 0), We(this, "onClickWeekNumber", void 0), We(this, "onClickTitle", void 0), We(this, "onClickMonth", void 0), We(this, "onClickYear", void 0), We(this, "onClickArrow", void 0), We(this, "onChangeTime", void 0), We(this, "onChangeToInput", void 0), We(this, "onCreateDateRangeTooltip", void 0), We(this, "onCreateDateEls", void 0), We(this, "onCreateMonthEls", void 0), We(this, "onCreateYearEls", void 0), We(this, "onInit", void 0), We(this, "onUpdate", void 0), We(this, "onDestroy", void 0), We(this, "onShow", void 0), We(this, "onHide", void 0), We(this, "popups", {}), We(this, "labels", Oe(Oe({}, dt), {}, { arrowNext: Oe({}, dt.arrowNext), arrowPrev: Oe({}, dt.arrowPrev) })), We(this, "layouts", { default: "", multiple: "", month: "", year: "", week: "" }), We(this, "styles", Oe({}, ut));
  }
};
var gt = (e3, t2) => {
  var n2;
  if ("multiple" !== e3.type) return { currentValue: null, columnID: 0 };
  let a2 = e3.context.mainElement.querySelectorAll('[data-vc="column"]'), l2 = Array.from(a2).findIndex((e4) => e4.closest(`[data-vc-column="${t2}"]`));
  return { currentValue: l2 >= 0 ? Number(null == (n2 = a2[l2].querySelector(`[data-vc="${t2}"]`)) ? void 0 : n2.getAttribute(`data-vc-${t2}`)) : null, columnID: Math.max(l2, 0) };
};
var ft = (e3, t2, n2) => {
  let { currentValue: a2, columnID: l2 } = gt(e3, t2);
  return "month" === e3.context.currentType && l2 >= 0 ? n2 - l2 : "year" === e3.context.currentType && e3.context.selectedYear !== a2 ? n2 - 1 : n2;
};
var xt = /* @__PURE__ */ Object.freeze({ name: "months", layout: (e3) => `
  <div class="${j(e3.styles.controls)}" data-vc="controls" role="group" aria-label="${j(e3.labels.navigation)}">
    <#ArrowPrev [month] />
    <#ArrowNext [month] />
  </div>
  <div class="${j(e3.styles.grid)}" data-vc="grid">
    <#Multiple>
      <div class="${j(e3.styles.column)}" data-vc="column" role="group">
        <div class="${j(e3.styles.header)}" data-vc="header">
          <div class="${j(e3.styles.headerContent)}" data-vc-header="content" aria-live="polite" aria-atomic="true">
            <#Month />
            <#Year />
          </div>
        </div>
        <div class="${j(e3.styles.wrapper)}" data-vc="wrapper">
          <#WeekNumbers />
          <div class="${j(e3.styles.content)}" data-vc="content" role="grid">
            <#Week />
            <#Dates />
          </div>
        </div>
      </div>
    <#/Multiple>
    <#DateRangeTooltip />
  </div>
  <#ControlTime />
`, render: (e3, t2) => {
  var n2;
  if ("multiple" === e3.context.currentType) return null == (n2 = m(e3).time) || n2.destroy(e3), e3.context.mainElement.innerHTML = e3.sanitizerHTML(((e4, t3) => t3.replace(RegExp("<#Multiple>(.*?)<#\\/Multiple>", "gs"), (t4, n3) => {
    let a3 = Array(e4.context.displayMonthsCount).fill(n3).join("");
    return e4.sanitizerHTML(a3);
  }).replace(/[\n\t]/g, ""))(e3, be(e3, e3.layouts.multiple))), true;
  if ("multiple" !== e3.type || !t2) return false;
  let a2 = e3.context.mainElement.querySelector('[data-vc="controls"]'), l2 = e3.context.mainElement.querySelector('[data-vc="grid"]'), o2 = t2.closest('[data-vc="column"]');
  return a2 && a2.remove(), l2 && (l2.dataset.vcGrid = "hidden"), o2 && (o2.dataset.vcColumn = e3.context.currentType), o2 && (o2.innerHTML = e3.sanitizerHTML(be(e3, e3.layouts[e3.context.currentType]))), true;
}, column: gt, select: (t2, n2, a2) => "month" === n2 ? ((t3, n3) => {
  let a3 = n3.closest('[data-vc-column="month"]').querySelector('[data-vc="year"]'), l2 = ft(t3, "month", Number(n3.dataset.vcMonthsMonth)), o2 = Number(a3.dataset.vcYear), r2 = e(t3.context.dateMin), i2 = e(t3.context.dateMax), s2 = l2 < r2.getMonth() && o2 <= r2.getFullYear(), c2 = l2 > i2.getMonth() && o2 >= i2.getFullYear();
  f(t3, "selectedYear", o2), f(t3, "selectedMonth", s2 ? r2.getMonth() : c2 ? i2.getMonth() : l2);
})(t2, a2) : ((t3, n3) => {
  let a3 = ft(t3, "year", Number(n3.dataset.vcYearsYear)), l2 = e(t3.context.dateMin), o2 = e(t3.context.dateMax), r2 = t3.context.displayMonthsCount - 1, { columnID: i2 } = gt(t3, "year"), s2 = t3.context.selectedMonth < l2.getMonth() && a3 <= l2.getFullYear(), c2 = t3.context.selectedMonth > o2.getMonth() - r2 + i2 && a3 >= o2.getFullYear(), d2 = a3 < l2.getFullYear(), u2 = a3 > o2.getFullYear(), m2 = s2 || d2 ? l2.getFullYear() : c2 || u2 ? o2.getFullYear() : a3, p2 = s2 || d2 ? l2.getMonth() : c2 || u2 ? o2.getMonth() - r2 + i2 : t3.context.selectedMonth;
  f(t3, "selectedYear", m2), f(t3, "selectedMonth", p2);
})(t2, a2), rotate: (e3, t2) => {
  var n2;
  let a2 = 12 * e3.context.selectedYear + e3.context.selectedMonth - t2.month;
  if (!a2 || Math.abs(a2) >= t2.count) return;
  let l2 = Array.from(e3.context.mainElement.querySelectorAll('[data-vc="column"]')), o2 = null == (n2 = l2[0]) ? void 0 : n2.parentElement;
  if (!o2 || l2.length !== t2.count || l2.some((e4) => e4.parentElement !== o2) || Array.from(o2.childNodes).some((e4) => {
    var t3;
    return 1 === e4.nodeType ? !l2.includes(e4) : 3 !== e4.nodeType || !(null == (t3 = e4.textContent) || !t3.trim());
  })) return;
  let r2 = [];
  if (a2 > 0) {
    let e4 = l2[l2.length - 1].nextSibling;
    for (let n3 = 0; n3 < a2; n3++) {
      let i2 = l2[n3].nextSibling;
      3 === (null == i2 ? void 0 : i2.nodeType) && i2 !== e4 && o2.insertBefore(i2, e4), o2.insertBefore(l2[n3], e4), r2.push(t2.count - a2 + n3);
    }
  } else for (let i2 = t2.count + a2; i2 < t2.count; i2++) {
    let e4 = l2[i2].previousSibling;
    o2.insertBefore(l2[i2], l2[0]), 3 === (null == e4 ? void 0 : e4.nodeType) && o2.insertBefore(e4, l2[0]), r2.push(i2 - t2.count - a2);
  }
  return r2;
} });
var dn = class e2 extends mt {
  constructor(t2, n2) {
    var a2;
    super(), We(this, "extensions", void 0), We(this, "init", () => ((e3) => {
      var t3;
      if (e3.context.isInit) throw Error("The calendar has already been initialized, calling init() again is not allowed. Create a new Calendar instance instead.");
      if (p(e3), f(e3, "originalElement", e3.context.mainElement.cloneNode(true)), f(e3, "isInit", true), e3.inputMode) {
        let t4 = ((e4) => {
          f(e4, "inputElement", e4.context.mainElement);
          let t5 = e4.context.inputElement;
          ["input", "button", "textarea"].includes(t5.localName) && (t5.setAttribute("aria-haspopup", "dialog"), ("button" === t5.localName || "combobox" === t5.getAttribute("role")) && t5.setAttribute("aria-expanded", "false"));
          let n3 = () => {
            e4.context.inputModeInit ? q(e4) : ((e5) => {
              var t6;
              let n4 = document.createElement("div");
              n4.className = e5.styles.calendar, n4.dataset.vc = "calendar", n4.dataset.vcInput = "", n4.dataset.vcCalendarHidden = "", Object.assign(n4.style, { left: "0", top: "0" }), $(n4);
              let a4 = E(e5.context.mainElement), l4 = a4 === document ? document.body : a4;
              f(e5, "inputModeInit", true), f(e5, "isShowInInputMode", false), f(e5, "mainElement", n4), l4.appendChild(e5.context.mainElement), rt(e5, { year: true, month: true, dates: true, time: true, locale: true }), q(e5), e5.onInit && e5.onInit(e5), e5.context.isDestroyed || (je(e5), null == (t6 = m(e5).motion) || t6.bind(e5), et(e5));
            })(e4);
          };
          e4.context.inputElement.addEventListener("click", n3);
          let a3 = "function" == typeof e4.openOnFocus || true === e4.openOnFocus, l3 = () => {
            ((e5) => k.has(e5))(e4) ? ((e5) => {
              k.delete(e5);
            })(e4) : ((e5) => x(e5, e5.openOnFocus))(e4) && n3();
          };
          a3 && e4.context.inputElement.addEventListener("focus", l3);
          let o2 = (t6) => {
            let n4 = "Tab" === t6.key && !t6.shiftKey, a4 = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(t6.key);
            (n4 || a4) && ((t7) => {
              if (!e4.context.isShowInInputMode || E(e4.context.mainElement).activeElement !== e4.context.inputElement) return false;
              let n5 = N(e4.context.mainElement)[0];
              n5 && (t7.preventDefault(), n5.focus());
            })(t6);
          };
          return e4.context.inputElement.addEventListener("keydown", o2), () => {
            t5.removeEventListener("click", n3), a3 && t5.removeEventListener("focus", l3), t5.removeEventListener("keydown", o2);
          };
        })(e3);
        return f(e3, "cleanupInput", t4), t4;
      }
      if (ot(e3), Re(e3), "multiple-ranged" === e3.selectionDatesMode && 1 === e3.context.selectedDates.length && (w(e3, null), _e(e3)), e3.onInit && e3.onInit(e3), !e3.context.isDestroyed) return je(e3), null == (t3 = m(e3).motion) || t3.bind(e3), et(e3);
    })(this)), We(this, "update", (e3) => it(this, e3)), We(this, "destroy", () => {
      let t3 = this.inputMode ? this.context.inputElement : this.context.mainElement;
      if (((e3) => {
        var t4, n3, a3, l3, r2, i2, s2, c2;
        if (!e3.context.isInit) throw Error(R);
        if (e3.context.isDestroyed) throw Error("The calendar has already been destroyed, calling destroy() again is not allowed.");
        X(e3);
        let d2 = m(e3);
        var u2, p2, h2, v2, y2;
        null == (t4 = d2.motion) || t4.destroy(e3), null == (n3 = d2.time) || n3.destroy(e3), null == (a3 = d2.annotations) || a3.destroy(e3), M(e3), ((e4) => {
          o.delete(e4);
        })(e3), F(e3), null == (l3 = (r2 = e3.context).cleanupInput) || l3.call(r2), f(e3, "cleanupInput", void 0), null == (i2 = e3.context.cleanupHandlers) || i2.forEach((e4) => e4()), f(e3, "cleanupHandlers", []), f(e3, "isShowInInputMode", false), null == (s2 = (c2 = e3.context).cleanupSystemTheme) || s2.call(c2), e3.inputMode ? (e3.context.mainElement !== e3.context.inputElement && (null == (h2 = e3.context.mainElement.parentElement) || h2.removeChild(e3.context.mainElement)), null == (u2 = e3.context.inputElement) || null == (p2 = u2.replaceWith) || p2.call(u2, e3.context.originalElement), f(e3, "inputElement", void 0)) : null == (v2 = (y2 = e3.context.mainElement).replaceWith) || v2.call(y2, e3.context.originalElement), f(e3, "mainElement", e3.context.originalElement), f(e3, "isDestroyed", true), e3.onDestroy && e3.onDestroy(e3);
      })(this), t3) for (let [n3, a3] of e2.memoizedElements) a3 === t3 && e2.memoizedElements.delete(n3);
    }), We(this, "show", () => P(this)), We(this, "hide", () => Y(this)), We(this, "set", (e3, t3) => ((e4, t4, n3) => {
      p(e4, t4);
      let a3 = Object.keys(t4);
      t4.extensions && a3.splice(a3.indexOf("extensions"), 1);
      let l3 = 1 === a3.length && "selectedDates" === a3[0] ? ee(e4) : void 0;
      ct(e4, t4), e4.context.isInit && it(e4, n3, l3);
    })(this, e3, t3)), We(this, "context", void 0), this.context = Oe(Oe({}, this.context), {}, { locale: { months: { short: [], long: [] }, weekdays: { short: [], long: [] } } }), f(this, "mainElement", "string" == typeof t2 ? null == (a2 = e2.memoizedElements.get(t2)) ? this.queryAndMemoize(t2) : a2 : t2);
    let l2 = null == n2 ? void 0 : n2.extensions;
    this.extensions = null != l2 && l2.length ? Object.freeze(Array.from(new Set(l2))) : u, ((e3) => {
      if (!e3.extensions.length) return;
      let t3 = {};
      for (let n3 of e3.extensions) {
        let e4 = n3, a3 = e4.name;
        if (!s.includes(a3)) throw Error("Unknown calendar extension.");
        if (t3[a3] && t3[a3] !== e4) throw Error(`Conflicting calendar extension: ${a3}.`);
        Object.assign(t3, { [a3]: e4 });
      }
      c.set(e3, t3);
    })(this), n2 && ct(this, n2);
  }
  queryAndMemoize(t2) {
    let n2 = document.querySelector(t2);
    if (!n2) throw Error(((e3) => `${e3} is not found, check the first argument passed to new Calendar. If the element lives inside a Shadow DOM, a string selector can't reach it - resolve the element yourself (e.g. shadowRoot.querySelector(...)) and pass it directly instead.`)(t2));
    return e2.memoizedElements.set(t2, n2), n2;
  }
};
We(dn, "memoizedElements", /* @__PURE__ */ new Map());

// node_modules/bootstrap/js/dist/datepicker.js
var NAME7 = "datepicker";
var EVENT_KEY7 = `.bs.datepicker`;
var DATA_API_KEY6 = ".data-api";
var EVENT_CHANGE2 = `change${EVENT_KEY7}`;
var EVENT_SHOW3 = `show${EVENT_KEY7}`;
var EVENT_SHOWN3 = `shown${EVENT_KEY7}`;
var EVENT_HIDE3 = `hide${EVENT_KEY7}`;
var EVENT_HIDDEN3 = `hidden${EVENT_KEY7}`;
var EVENT_FOCUSIN = `focusin${EVENT_KEY7}`;
var EVENT_POINTERDOWN2 = `pointerdown${EVENT_KEY7}`;
var EVENT_CLICK = `click${EVENT_KEY7}`;
var EVENT_CLICK_DATA_API6 = `click${EVENT_KEY7}${DATA_API_KEY6}`;
var EVENT_FOCUSIN_DATA_API = `focusin${EVENT_KEY7}${DATA_API_KEY6}`;
var SELECTOR_DATA_TOGGLE5 = '[data-bs-toggle="datepicker"]';
var EVENT_KEYDOWN2 = `keydown${EVENT_KEY7}`;
var FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]';
var Default5 = {
  datepickerTheme: null,
  dateMin: null,
  dateMax: null,
  dateFormat: null,
  displayElement: null,
  displayMonthsCount: 1,
  firstWeekday: 1,
  invalidDateMessage: "Enter a valid date available in the calendar.",
  inline: false,
  showOnFocus: true,
  toggleElement: null,
  locale: "default",
  positionElement: null,
  selectedDates: [],
  selectionMode: "single",
  rangeEndMessage: "Choose an end date.",
  placement: "left",
  vcpOptions: {}
};
var DefaultType5 = {
  datepickerTheme: "(null|string)",
  dateMin: "(null|string|number|object)",
  dateMax: "(null|string|number|object)",
  dateFormat: "(null|object|function)",
  displayElement: "(null|string|element|boolean)",
  displayMonthsCount: "number",
  firstWeekday: "number",
  inline: "boolean",
  invalidDateMessage: "string",
  showOnFocus: "boolean",
  toggleElement: "(null|string|element)",
  locale: "string",
  positionElement: "(null|string|element)",
  selectedDates: "array",
  selectionMode: "string",
  placement: "string",
  rangeEndMessage: "string",
  vcpOptions: "object"
};
var formBindings = /* @__PURE__ */ new WeakMap();
var bindFormData = (form, key, serialize) => {
  let binding = formBindings.get(form);
  if (!binding) {
    const state = {
      controls: /* @__PURE__ */ new Map(),
      handler() {
      }
    };
    state.handler = (event) => {
      const entries = [];
      for (const [name, value] of event.formData) {
        const control = state.controls.get(name);
        if (!control) {
          entries.push([name, value]);
          continue;
        }
        const entry = control();
        if (entry) entries.push(entry);
      }
      for (const name of new Set(event.formData.keys())) event.formData.delete(name);
      for (const [name, value] of entries) event.formData.append(name, value);
    };
    binding = state;
    formBindings.set(form, binding);
    form.addEventListener("formdata", binding.handler, true);
  }
  binding.controls.set(key, serialize);
  return () => {
    binding.controls.delete(key);
    if (binding.controls.size === 0) {
      form.removeEventListener("formdata", binding.handler, true);
      formBindings.delete(form);
    }
  };
};
var Datepicker = class extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    this._calendar = null;
    this._toggleElement = null;
    this._returnFocusElement = this._element;
    this._originalToggleAria = /* @__PURE__ */ new Map();
    this._popup = null;
    this._isShown = false;
    this._floatingCleanup = null;
    this._resetTimeouts = /* @__PURE__ */ new Set();
    this._suppressFocus = false;
    this._positionGeneration = 0;
    this._showGeneration = 0;
    this._inputName = null;
    this._inputObserver = null;
    this._form = null;
    this._formCleanup = null;
    this._dialog = null;
    this._initialDates = [];
    this._rangeDates = [];
    this._pendingRange = false;
    this._rangeStatus = null;
    this._inputError = null;
    this._inputErrorMessage = "";
    this._originalInvalid = null;
    this._eventPending = false;
    this._originalAria = new Map([
      "aria-haspopup",
      "aria-expanded",
      "aria-controls"
    ].map((name) => [name, this._element.getAttribute(name)]));
    try {
      this._initCalendar();
    } catch (error) {
      this.dispose();
      throw error;
    }
  }
  static get Default() {
    return Default5;
  }
  static get DefaultType() {
    return DefaultType5;
  }
  static get NAME() {
    return NAME7;
  }
  toggle(relatedTarget) {
    if (this._isInline) return Promise.resolve();
    return this._isShown ? this.hide() : this.show(relatedTarget);
  }
  async show(relatedTarget) {
    if (this._skipFocusTrigger(relatedTarget)) return;
    if (!this._calendar || this._isInline || this._isShown || this._eventPending || this._suppressFocus || isDisabled(this._element) || this._element.matches(":disabled")) return;
    if (this._triggerLifecycleEvent(EVENT_SHOW3).defaultPrevented || !this._calendar || this._isShown) return;
    this._popup.style.removeProperty("max-inline-size");
    this._popup.style.removeProperty("max-block-size");
    this._returnFocusElement = relatedTarget || this._element;
    const generation = ++this._showGeneration;
    this._isShown = true;
    const popup = this._popup;
    this._mountPopup();
    this._syncDisplayMonths();
    this._syncPopupState(this._calendar);
    popup.removeAttribute("data-vc-calendar-closing");
    if (typeof popup.showPopover === "function" && !popup.matches(":popover-open")) popup.showPopover();
    this._element.setAttribute("aria-expanded", "true");
    await this._updatePosition();
    if (!this._isCurrentOpening(generation)) return;
    this._floatingCleanup?.();
    this._floatingCleanup = autoUpdate(this._positionElement, popup, () => {
      this._syncDisplayMonths();
      this._updatePosition();
    });
    if (!this._isInput || relatedTarget && relatedTarget !== this._element) this._focusCalendarDate();
    await this._queueCallback(() => {
      if (this._isCurrentOpening(generation)) EventHandler.trigger(this._element, EVENT_SHOWN3);
    }, popup, getTransitionDurationFromElement(popup) > 0);
  }
  async hide() {
    if (!this._calendar || this._isInline || !this._isShown || this._eventPending) return;
    if (this._triggerLifecycleEvent(EVENT_HIDE3).defaultPrevented || !this._calendar) return;
    const popup = this._popup;
    const animated = getTransitionDurationFromElement(popup) > 0;
    this._closePopup(animated);
    const generation = this._showGeneration;
    await this._queueCallback(() => {
      if (this._calendar && !this._isShown && generation === this._showGeneration) {
        this._finishPopupClose();
        EventHandler.trigger(this._element, EVENT_HIDDEN3);
      }
    }, popup, animated);
  }
  _triggerLifecycleEvent(name) {
    this._eventPending = true;
    try {
      return EventHandler.trigger(this._element, name);
    } finally {
      this._eventPending = false;
    }
  }
  _closePopup(animated = false) {
    this._showGeneration++;
    this._isShown = false;
    this._positionGeneration++;
    if (animated) this._popup?.setAttribute("data-vc-calendar-closing", "");
    else this._finishPopupClose();
    if (this._calendar) {
      this._cancelPendingRange();
      this._syncPopupState(this._calendar);
    }
    this._element?.setAttribute("aria-expanded", "false");
  }
  _finishPopupClose() {
    this._floatingCleanup?.();
    this._floatingCleanup = null;
    if (this._popup?.matches(":popover-open")) this._popup.hidePopover();
    this._popup?.removeAttribute("data-vc-calendar-closing");
  }
  dispose() {
    this._syncBoundInput();
    this._setInputError("");
    if (this._onInvalid) this._element.removeEventListener("invalid", this._onInvalid);
    this._resetTimeouts.forEach((timeout) => clearTimeout(timeout));
    this._closePopup();
    this._themeObserver?.disconnect();
    this._inputObserver?.disconnect();
    this._formCleanup?.();
    if (this._form && this._onReset) EventHandler.off(this._form, `reset${EVENT_KEY7}`, this._onReset);
    if (this._onOutside) {
      EventHandler.off(document, EVENT_FOCUSIN, this._onOutside);
      EventHandler.off(document, EVENT_POINTERDOWN2, this._onOutside);
    }
    if (this._onKeydown) {
      EventHandler.off(this._element, EVENT_KEYDOWN2, this._onKeydown);
      this._popup?.removeEventListener("keydown", this._onKeydown, true);
    }
    if (this._toggleElement) {
      EventHandler.off(this._toggleElement, EVENT_CLICK, this._onToggleClick);
      EventHandler.off(this._toggleElement, EVENT_KEYDOWN2, this._onKeydown);
      this._restoreAria(this._toggleElement, this._originalToggleAria);
    }
    if (this._onTriggerClick) EventHandler.off(this._positionElement, EVENT_CLICK, this._onTriggerClick);
    if (this._dialog) EventHandler.off(this._dialog, "close", this._onDialogClose);
    if (this._calendar?.context.isInit) {
      this._calendar.destroy();
      this._calendar.context.mainElement.remove();
    } else this._popup?.remove();
    if (this._inputName !== null) {
      this._element.setAttribute("name", this._inputName);
      this._boundInput?.remove();
    }
    this._restoreAria(this._element, this._originalAria);
    this._calendar = null;
    super.dispose();
  }
  getSelectedDates() {
    const dates = this._config?.selectionMode === "multiple-ranged" ? this._rangeDates : this._calendar?.context.selectedDates;
    return dates ? [...dates] : [];
  }
  setSelectedDates(dates) {
    if (this._calendar) {
      for (const date of dates) if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) && !this._parseIsoDate(date)) throw new TypeError("Invalid ISO date");
      this._pendingRange = false;
      this._calendar.set({ selectedDates: dates });
      this._rangeDates = [...this._calendar.context.selectedDates];
      this._syncSelectedDates(this.getSelectedDates());
    }
  }
  _getConfig(config) {
    return super._getConfig({
      vcpOptions: Default5.vcpOptions,
      ...config
    });
  }
  _isCurrentOpening(generation) {
    return Boolean(this._calendar) && this._isShown && generation === this._showGeneration;
  }
  _skipFocusTrigger(relatedTarget) {
    return this._isInput && relatedTarget === this._element && !this._config.showOnFocus;
  }
  _containsTrigger(target) {
    return this._positionElement.contains(target) || this._element.contains(target) || Boolean(this._toggleElement?.contains(target));
  }
  _restoreAria(element, original) {
    for (const [name, value] of original) if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
  }
  _initCalendar() {
    this._isInput = this._element.tagName === "INPUT";
    this._isInline = this._config.inline;
    if (this._isInline && !this._isInput) this._boundInput = this._element.querySelector('input[type="hidden"], input[name]');
    if (this._isInput && !this._isInline && this._config.toggleElement) {
      const root = this._element.getRootNode();
      this._toggleElement = typeof this._config.toggleElement === "string" ? root.querySelector(this._config.toggleElement) : this._config.toggleElement;
      if (this._toggleElement === this._element) throw new TypeError("The Datepicker toggle must be separate from its input");
      if (this._toggleElement) this._originalToggleAria = new Map([
        "aria-haspopup",
        "aria-expanded",
        "aria-controls"
      ].map((name) => [name, this._toggleElement.getAttribute(name)]));
    }
    this._positionElement = this._resolvePositionElement();
    this._displayElement = this._resolveDisplayElement();
    const display = this._displayElement;
    this._displayPlaceholder = display && this._element.contains(display) && display.hasAttribute("data-bs-datepicker-display") ? display.textContent : "";
    this._popup = document.createElement("div");
    if (this._isInline) this._element.append(this._popup);
    else {
      this._popup.id = getUID("bs-datepicker-calendar-");
      this._popup.setAttribute("popover", "manual");
      this._element.setAttribute("aria-haspopup", "dialog");
      this._element.setAttribute("aria-expanded", "false");
      this._element.setAttribute("aria-controls", this._popup.id);
      if (this._toggleElement) {
        this._toggleElement.setAttribute("aria-haspopup", "dialog");
        this._toggleElement.setAttribute("aria-controls", this._popup.id);
      }
      this._mountPopup();
    }
    this._calendar = new dn(this._popup, this._buildCalendarOptions());
    this._calendar.init();
    this._rangeDates = [...this._calendar.context.selectedDates];
    if (this._isInput && this._element.value && (!this._element.readOnly || !this._rangeDates.length)) this._parseInputValue();
    this._initialDates = this.getSelectedDates();
    if (this._isInput && !this._isInline) {
      this._createBoundInput();
      this._bindInputForm();
      EventHandler.on(this._element, `input${EVENT_KEY7}`, () => this._parseInputValue());
      this._onInvalid = () => this._showInputError();
      EventHandler.on(this._element, `blur${EVENT_KEY7}`, this._onInvalid);
      this._element.addEventListener("invalid", this._onInvalid);
    }
    this._updateDisplayWithSelectedDates();
    if (this._isInline && this._boundInput) this._bindInputForm();
    this._setupThemeObserver();
    this._setupDismiss();
  }
  _createBoundInput() {
    const name = this._element.getAttribute("name");
    if (!name) return;
    this._inputName = name;
    this._boundInput = document.createElement("input");
    this._boundInput.type = "hidden";
    this._boundInput.id = getUID("bs-datepicker-");
    this._boundInput.name = this._boundInput.id;
    this._element.before(this._boundInput);
    this._element.removeAttribute("name");
    this._syncBoundInput();
    this._inputObserver = new MutationObserver(() => {
      this._syncBoundInput();
      this._bindInputForm();
    });
    this._inputObserver.observe(this._element, {
      attributes: true,
      attributeFilter: [
        "name",
        "disabled",
        "form"
      ]
    });
  }
  _syncBoundInput() {
    if (this._inputName === null || !this._boundInput) return;
    const name = this._element.getAttribute("name");
    if (name !== null) {
      this._inputName = name;
      this._element.removeAttribute("name");
    }
    const form = this._element.getAttribute("form");
    if (form === null) this._boundInput.removeAttribute("form");
    else this._boundInput.setAttribute("form", form);
    this._boundInput.value = this.getSelectedDates().join(",");
  }
  _bindInputForm() {
    const form = this._isInput ? this._element.form : this._boundInput?.form ?? null;
    if (form === this._form) return;
    this._formCleanup?.();
    this._resetTimeouts.forEach((timeout) => clearTimeout(timeout));
    this._resetTimeouts.clear();
    if (this._form) EventHandler.off(this._form, `reset${EVENT_KEY7}`, this._onReset);
    this._form = form;
    if (!form) return;
    if (this._inputName !== null && this._boundInput) this._formCleanup = bindFormData(form, this._boundInput.name, () => {
      this._syncBoundInput();
      return this._element.matches(":disabled") || isDisabled(this._element) || !this._inputName ? null : [this._inputName, this.getSelectedDates().join(",")];
    });
    this._onReset = (event) => {
      const timeout = setTimeout(() => {
        this._resetTimeouts.delete(timeout);
        if (!event.defaultPrevented && this._calendar && event.target === this._form) this.setSelectedDates(this._initialDates);
      }, 0);
      this._resetTimeouts.add(timeout);
    };
    EventHandler.on(form, `reset${EVENT_KEY7}`, this._onReset);
  }
  _mountPopup() {
    let ancestor = this._element;
    let dialog = null;
    while (ancestor && !dialog) {
      dialog = ancestor.closest("dialog[open]");
      const root2 = ancestor.getRootNode();
      ancestor = root2 instanceof ShadowRoot ? root2.host : null;
    }
    if (dialog !== this._dialog) {
      if (this._dialog) EventHandler.off(this._dialog, "close", this._onDialogClose);
      this._dialog = dialog;
      this._onDialogClose = () => this._closePopup();
      if (dialog) EventHandler.on(dialog, "close", this._onDialogClose);
    }
    const root = this._element.getRootNode();
    const parent = root instanceof ShadowRoot ? root : dialog || document.body;
    if (this._popup.parentNode !== parent) parent.append(this._popup);
  }
  async _updatePosition() {
    const popup = this._popup;
    if (!popup || !this._isShown && !popup.hasAttribute("data-vc-calendar-closing")) return;
    const generation = ++this._positionGeneration;
    const left = popup.dir === "rtl" ? "-end" : "-start";
    const right = popup.dir === "rtl" ? "-start" : "-end";
    const alignment = this._config.placement === "center" ? "" : this._config.placement === "right" ? right : left;
    const result = await computePosition2(this._positionElement, popup, {
      placement: `bottom${alignment}`,
      strategy: "fixed",
      middleware: [
        offset2(4),
        flip2({ padding: 8 }),
        shift2({
          padding: 8,
          crossAxis: true
        }),
        size2({
          padding: 8,
          apply: ({ availableWidth, availableHeight, elements }) => {
            if (generation === this._positionGeneration) Object.assign(elements.floating.style, {
              maxInlineSize: `${Math.max(0, availableWidth)}px`,
              maxBlockSize: `${Math.max(0, availableHeight)}px`
            });
          }
        })
      ]
    });
    if (generation !== this._positionGeneration || !this._isShown && !popup.hasAttribute("data-vc-calendar-closing")) return;
    Object.assign(popup.style, {
      position: result.strategy,
      left: `${result.x}px`,
      top: `${result.y}px`
    });
    popup.dataset.vcPosition = result.placement.startsWith("top") ? "top" : "bottom";
  }
  _getCalendarLabel() {
    const root = this._element.getRootNode();
    const label = this._element.getAttribute("aria-labelledby")?.trim().split(/\s+/).map((id) => {
      const label2 = root.getElementById?.(id);
      return label2?.hasAttribute("data-bs-datepicker-display") ? "" : label2?.textContent.trim();
    }).filter(Boolean).join(" ") || this._element.getAttribute("aria-label");
    if (label) return label;
    if (this._isInput) return [...this._element.labels || []].map((label2) => label2.textContent.trim()).filter(Boolean).join(" ");
    return "";
  }
  _getDisplayMonths() {
    const { displayMonthsCount } = this._config;
    return displayMonthsCount > 1 && !this._isInline && window.matchMedia("(width < 576px)").matches ? 1 : displayMonthsCount;
  }
  _syncDisplayMonths() {
    const calendar = this._calendar;
    const count = this._getDisplayMonths();
    if (!calendar || calendar.displayMonthsCount === count) return;
    const root = this._popup.getRootNode();
    const hadFocus = this._popup.contains(root.activeElement);
    calendar.set({
      type: count > 1 ? "multiple" : "default",
      displayMonthsCount: count,
      selectedDates: [...calendar.context.selectedDates]
    }, {
      month: false,
      year: false
    });
    if (hadFocus) this._focusCalendarDate();
  }
  _syncPopupState(self) {
    this._normalizeRangeDates(self);
    const popup = self.context.mainElement;
    if (!this._isInline) {
      popup.dataset.vcInput = "";
      popup.role = "dialog";
      const label = this._getCalendarLabel();
      if (label) popup.setAttribute("aria-label", label);
      popup.toggleAttribute("data-vc-calendar-hidden", !this._isShown);
      popup.inert = !this._isShown;
      popup.setAttribute("aria-hidden", String(!this._isShown));
      this._toggleElement?.setAttribute("aria-expanded", String(this._isShown));
    }
    if (this._config.selectionMode === "multiple-ranged") {
      this._rangeStatus ??= document.createElement("span");
      if (!popup.contains(this._rangeStatus)) {
        this._rangeStatus.className = "visually-hidden";
        this._rangeStatus.setAttribute("role", "status");
        popup.append(this._rangeStatus);
      }
      this._updateRangeStatus();
    }
    this._syncThemeAttribute(popup);
  }
  _updateRangeStatus() {
    const message = this._pendingRange ? this._config.rangeEndMessage : "";
    if (this._rangeStatus && this._rangeStatus.textContent !== message) this._rangeStatus.textContent = message;
  }
  _updateDisplayWithSelectedDates() {
    const selectedDates = this.getSelectedDates();
    if (selectedDates.length > 0) this._syncSelectedDates(selectedDates);
  }
  _syncSelectedDates(selectedDates) {
    this._setInputError("");
    const formattedDate = this._formatDateForInput(selectedDates);
    if (this._isInput) this._element.value = formattedDate;
    if (this._boundInput) {
      this._boundInput.value = selectedDates.join(",");
      this._syncBoundInput();
    }
    this._syncDisplay(selectedDates, formattedDate);
  }
  _syncDisplay(selectedDates, formattedDate = this._formatDateForInput(selectedDates)) {
    if (this._displayElement) {
      const endPlaceholder = this._displayElement.dataset.bsDatepickerEndPlaceholder;
      const partialRange = this._config.selectionMode === "multiple-ranged" && selectedDates.length === 1;
      this._displayElement.textContent = partialRange && endPlaceholder ? `${formattedDate} \u2013 ${endPlaceholder}` : selectedDates.length ? formattedDate : this._displayPlaceholder;
    }
  }
  _resolvePositionElement() {
    let { positionElement } = this._config;
    if (typeof positionElement === "string") positionElement = this._element.getRootNode().querySelector(positionElement);
    if (!positionElement && this._isInput && !this._isInline) {
      const parent = this._element.closest(".form-adorn");
      if (parent) positionElement = parent;
    }
    return positionElement || this._element;
  }
  _resolveDisplayElement() {
    const { displayElement } = this._config;
    if (typeof displayElement === "string") return this._element.getRootNode().querySelector(displayElement);
    if (displayElement === true || displayElement === null && !this._isInput && !this._isInline) return this._element.querySelector("[data-bs-datepicker-display]") || this._element;
    return displayElement;
  }
  _getThemeAncestor() {
    return this._element.closest("[data-bs-theme]");
  }
  _getEffectiveTheme() {
    return this._config.datepickerTheme || this._getThemeAncestor()?.getAttribute("data-bs-theme") || null;
  }
  _syncThemeAttribute(element) {
    if (!element) return;
    const theme = this._getEffectiveTheme();
    if (theme) element.setAttribute("data-bs-theme", theme);
    else element.removeAttribute("data-bs-theme");
    const computed = getComputedStyle(this._element);
    element.dir = computed.direction;
    const explicit = this._config.datepickerTheme;
    element.style.colorScheme = explicit === "auto" ? "light dark" : explicit === "light" || explicit === "dark" ? explicit : computed.colorScheme;
    if (!this._isInline) for (const prefix of ["", "bs-"]) for (const role of [
      "base",
      "bg",
      "bg-subtle",
      "bg-muted",
      "fg",
      "fg-emphasis",
      "contrast",
      "border",
      "focus-ring"
    ]) {
      const property = `--${prefix}theme-${role}`;
      const value = computed.getPropertyValue(property);
      if (value) element.style.setProperty(property, value);
      else element.style.removeProperty(property);
    }
  }
  _setupThemeObserver() {
    this._themeObserver = new MutationObserver((records) => {
      if (records.some((record) => {
        if (!(record.target instanceof Element)) return false;
        let node = this._element;
        while (node) {
          if (record.target.contains(node)) return true;
          const root2 = node.getRootNode();
          node = root2 instanceof ShadowRoot ? root2.host : null;
        }
        return false;
      })) this._syncThemeAttribute(this._popup ?? void 0);
    });
    const root = this._element.getRootNode();
    const options = {
      subtree: true,
      attributes: true,
      attributeFilter: [
        "data-bs-theme",
        "class",
        "style",
        "dir"
      ]
    };
    this._themeObserver.observe(document.documentElement, options);
    if (root instanceof ShadowRoot) this._themeObserver.observe(root, options);
  }
  _setupDismiss() {
    this._onKeydown = (event) => this._handleKeydown(event);
    this._popup?.addEventListener("keydown", this._onKeydown, true);
    if (this._isInline) return;
    this._onTriggerClick = (event) => {
      if (event.target instanceof Node && this._toggleElement?.contains(event.target)) return;
      if (this._isInput) this.show(this._element);
      else if (this._element.dataset.bsToggle !== NAME7) this.toggle();
    };
    EventHandler.on(this._positionElement, EVENT_CLICK, this._onTriggerClick);
    if (this._isInput) EventHandler.on(this._element, EVENT_FOCUSIN, () => this.show(this._element));
    this._onOutside = (event) => {
      if (!this._isShown) return;
      if (!event.composedPath().some((node) => node instanceof Node && (this._positionElement.contains(node) || this._element.contains(node) || this._toggleElement?.contains(node) || this._popup?.contains(node)))) this.hide();
    };
    EventHandler.on(document, EVENT_FOCUSIN, this._onOutside);
    EventHandler.on(document, EVENT_POINTERDOWN2, this._onOutside);
    EventHandler.on(this._element, EVENT_KEYDOWN2, this._onKeydown);
    if (this._toggleElement) {
      this._onToggleClick = () => {
        if (!isDisabled(this._toggleElement) && !this._toggleElement.matches(":disabled")) this.toggle(this._toggleElement);
      };
      EventHandler.on(this._toggleElement, EVENT_CLICK, this._onToggleClick);
      EventHandler.on(this._toggleElement, EVENT_KEYDOWN2, this._onKeydown);
    }
  }
  _focusCalendarDate() {
    for (const selector of [
      "[data-vc-date-selected] [data-vc-date-btn]",
      "[data-vc-date-today] [data-vc-date-btn]",
      '[data-vc-date-btn][tabindex="0"]',
      "button"
    ]) {
      const control = [...this._popup?.querySelectorAll(selector) || []].find((element) => !isDisabled(element) && isVisible(element));
      if (control) {
        control.focus();
        return;
      }
    }
  }
  _focusTrigger() {
    if (!this._element) return;
    this._suppressFocus = true;
    (this._returnFocusElement?.isConnected ? this._returnFocusElement : this._element).focus();
    this._suppressFocus = false;
  }
  _handleKeydown(event) {
    const { target } = event;
    if (!this._isShown && !this._isInline || !(target instanceof Node) || !this._containsTrigger(target) && !this._popup?.contains(target)) return;
    if (this._handleCalendarNavigation(event)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (this._isInline) {
      this._handleInlineEscape(event);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.hide();
      if (!this._isShown) this._focusTrigger();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = [...this._popup.querySelectorAll(FOCUSABLE)].filter((element) => element.tabIndex >= 0 && !isDisabled(element) && isVisible(element));
    if (this._containsTrigger(target)) {
      if (!event.shiftKey && controls[0]) {
        event.preventDefault();
        controls[0].focus();
      } else this.hide();
      return;
    }
    if (target === (event.shiftKey ? controls[0] : controls.at(-1))) {
      this.hide();
      if (this._isShown) event.preventDefault();
      else {
        this._focusTrigger();
        if (event.shiftKey) event.preventDefault();
      }
    }
  }
  _handleInlineEscape(event) {
    if (event.key !== "Escape" || !this._pendingRange) return;
    event.preventDefault();
    event.stopPropagation();
    const date = event.target.closest("[data-vc-date]")?.dataset.vcDate;
    this._cancelPendingRange();
    const control = date && this._findCalendarDay(date);
    if (control) this._focusDay(control);
    else this._focusCalendarDate();
  }
  _findCalendarDay(date) {
    return this._popup?.querySelector(`[data-vc-date="${date}"][data-vc-date-month="current"] [data-vc-date-btn]:not(:disabled)`) ?? null;
  }
  _focusDay(day) {
    day.closest('[role="grid"]')?.querySelectorAll('[data-vc-date-btn][tabindex="0"]').forEach((control) => {
      control.tabIndex = -1;
    });
    day.tabIndex = 0;
    day.focus();
  }
  _handleCalendarNavigation(event) {
    const { target } = event;
    if (!this._calendar || !(target instanceof HTMLElement) || !target.matches("[data-vc-date-btn]") || event.altKey || event.ctrlKey || event.metaKey) return false;
    const day = target.closest("[data-vc-date]");
    const date = this._parseIsoDate(day?.dataset.vcDate || "");
    if (!date) return false;
    const { key } = event;
    const page = key === "PageUp" || key === "PageDown";
    const week = key === "Home" || key === "End";
    if (!page && !week && !key.startsWith("Arrow")) return false;
    const currentMonth = date.getMonth();
    let direction;
    if (page) {
      direction = key === "PageUp" ? -1 : 1;
      const dayOfMonth = date.getDate();
      date.setDate(1);
      date.setMonth(currentMonth + (event.shiftKey ? 12 : 1) * direction);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      date.setDate(Math.min(dayOfMonth, monthEnd));
    } else if (week) {
      const weekday = (date.getDay() - this._config.firstWeekday + 7) % 7;
      date.setDate(date.getDate() + (key === "Home" ? -weekday : 6 - weekday));
      direction = key === "Home" ? 1 : -1;
    } else {
      const rtl = this._popup?.dir === "rtl";
      const step = {
        ArrowLeft: rtl ? 1 : -1,
        ArrowRight: rtl ? -1 : 1,
        ArrowUp: -7,
        ArrowDown: 7
      }[key];
      if (!step) return false;
      date.setDate(date.getDate() + step);
      if (date.getMonth() === currentMonth && day?.dataset.vcDateMonth === "current") return false;
      direction = Math.sign(step);
    }
    this._focusNavigationDate(date, direction, target);
    return true;
  }
  _focusNavigationDate(date, direction, target) {
    const calendar = this._calendar;
    const { displayDateMin, displayDateMax } = calendar.context;
    let iso = this._toIsoDate(date);
    if (iso < displayDateMin) iso = displayDateMin;
    else if (iso > displayDateMax) iso = displayDateMax;
    date = this._parseIsoDate(iso) || date;
    const month = date.getMonth();
    if (!this._findCalendarDay(iso) && (month !== calendar.context.selectedMonth || date.getFullYear() !== calendar.context.selectedYear)) calendar.set({
      selectedMonth: month,
      selectedYear: date.getFullYear(),
      selectedDates: [...calendar.context.selectedDates]
    });
    let control = this._findCalendarDay(iso);
    while (!control && date.getMonth() === month) {
      date.setDate(date.getDate() + direction);
      if (date.getMonth() === month) control = this._findCalendarDay(this._toIsoDate(date));
    }
    if (control) this._focusDay(control);
    else if (!target.isConnected) this._focusCalendarDate();
  }
  _buildCalendarOptions() {
    const theme = this._getEffectiveTheme();
    const vcpTheme = !theme || theme === "auto" ? "system" : theme;
    const displayMonthsCount = this._getDisplayMonths();
    const calendarOptions = {
      ...this._config.vcpOptions,
      extensions: [xt],
      inputMode: false,
      positionToInput: this._config.placement,
      firstWeekday: this._config.firstWeekday,
      locale: this._config.vcpOptions.locale ?? this._config.locale,
      selectionDatesMode: this._config.selectionMode,
      selectedDates: this._config.selectedDates,
      displayMonthsCount,
      type: displayMonthsCount > 1 ? "multiple" : "default",
      selectedTheme: vcpTheme,
      themeAttrDetect: "[data-bs-theme]",
      onClickDate: (self, event) => this._handleDateClick(self, event),
      onInit: (self) => this._syncPopupState(self),
      onUpdate: (self) => this._syncPopupState(self)
    };
    if (this._config.selectedDates.length > 0) {
      const firstDate = this._parseIsoDate(this._config.selectedDates[0]);
      if (!firstDate) throw new TypeError("Invalid ISO date");
      calendarOptions.selectedMonth = firstDate.getMonth();
      calendarOptions.selectedYear = firstDate.getFullYear();
    }
    if (this._config.dateMin) calendarOptions.dateMin = this._config.dateMin;
    if (this._config.dateMax) calendarOptions.dateMax = this._config.dateMax;
    return calendarOptions;
  }
  _normalizeRangeDates(self) {
    if (this._config.selectionMode === "multiple-ranged" && self.context.selectedDates.length && !self.context.selectedDates[0]) self.context.selectedDates.length = 0;
  }
  _cancelPendingRange() {
    if (!this._pendingRange || !this._calendar) return;
    this._pendingRange = false;
    this._calendar.set({ selectedDates: this._rangeDates }, {
      month: false,
      year: false
    });
    this._syncDisplay(this._rangeDates);
  }
  _handleDateClick(self, event) {
    this._normalizeRangeDates(self);
    const selectedDates = [...self.context.selectedDates];
    if (this._config.selectionMode === "multiple-ranged") {
      if (selectedDates.length === 1) {
        this._pendingRange = true;
        this._updateRangeStatus();
        this._syncDisplay(selectedDates);
        return;
      }
      if (this._pendingRange && selectedDates.length === 0) {
        this._cancelPendingRange();
        return;
      }
      this._pendingRange = false;
      this._rangeDates = selectedDates;
      this._updateRangeStatus();
    }
    this._syncSelectedDates(selectedDates);
    EventHandler.trigger(this._element, EVENT_CHANGE2, {
      dates: selectedDates,
      event
    });
    if (this._calendar && this._element) this._maybeHideAfterSelection(selectedDates);
  }
  _maybeHideAfterSelection(selectedDates) {
    if (this._isInline) return;
    if (this._config.selectionMode === "single" && selectedDates.length > 0 || this._config.selectionMode === "multiple-ranged" && selectedDates.length >= 2) {
      const root = this._popup.getRootNode();
      const wasInCalendar = this._popup?.contains(root.activeElement);
      this.hide();
      const active = root.activeElement;
      if (!this._isShown && this._calendar && wasInCalendar && (active === document.body || this._popup?.contains(active))) this._focusTrigger();
    }
  }
  _parseIsoDate(value) {
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!parts) return null;
    const year = Number(parts[1]);
    const month = Number(parts[2]) - 1;
    const day = Number(parts[3]);
    const date = /* @__PURE__ */ new Date(0);
    date.setHours(0, 0, 0, 0);
    date.setFullYear(year, month, day);
    return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day ? date : null;
  }
  _parseDate(value) {
    return this._parseIsoDate(value) ?? /* @__PURE__ */ new Date(NaN);
  }
  _toIsoDate(date) {
    return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  _formatDate(dateStr) {
    const date = this._parseDate(dateStr);
    const locale = this._config.locale === "default" ? void 0 : this._config.locale;
    const { dateFormat } = this._config;
    if (typeof dateFormat === "function") return dateFormat(date, locale);
    if (dateFormat && typeof dateFormat === "object") return new Intl.DateTimeFormat(locale, dateFormat).format(date);
    return date.toLocaleDateString(locale);
  }
  _formatDateForInput(dates) {
    if (dates.length === 0) return "";
    if (dates.length === 1) return this._formatDate(dates[0]);
    const separator = this._config.selectionMode === "multiple-ranged" ? " \u2013 " : ", ";
    return dates.map((d2) => this._formatDate(d2)).join(separator);
  }
  _setInputError(message) {
    if (!this._isInput) return;
    const input = this._element;
    if (!input.validity.customError || input.validationMessage === this._inputErrorMessage) input.setCustomValidity(message);
    this._inputErrorMessage = message;
    if (!message && this._inputError) {
      const descriptions = (input.getAttribute("aria-describedby") || "").split(/\s+/).filter((id) => id && id !== this._inputError.id);
      if (descriptions.length) input.setAttribute("aria-describedby", descriptions.join(" "));
      else input.removeAttribute("aria-describedby");
      if (this._originalInvalid === null) input.removeAttribute("aria-invalid");
      else input.setAttribute("aria-invalid", this._originalInvalid);
      this._inputError.remove();
      this._inputError = null;
    }
  }
  _showInputError() {
    if (!this._inputErrorMessage || this._inputError) return;
    const error = document.createElement("div");
    error.id = getUID("bs-datepicker-error-");
    error.className = "form-text fg-danger";
    error.setAttribute("role", "status");
    this._positionElement.after(error);
    error.textContent = this._inputErrorMessage;
    this._inputError = error;
    this._originalInvalid = this._element.getAttribute("aria-invalid");
    this._element.setAttribute("aria-invalid", "true");
    const describedBy = this._element.getAttribute("aria-describedby");
    this._element.setAttribute("aria-describedby", describedBy ? `${describedBy} ${error.id}` : error.id);
  }
  _parseInputValue() {
    this._pendingRange = false;
    const value = this._element.value.trim();
    let date = this._parseIsoDate(value);
    if (!date && !/^\d{4}-/.test(value) && typeof this._config.dateFormat !== "function") {
      const numbers = value.match(/\d+/g);
      const locale = this._config.locale === "default" ? void 0 : this._config.locale;
      const order = new Intl.DateTimeFormat(locale, this._config.dateFormat ?? void 0).formatToParts(new Date(2e3, 0, 1)).filter((part) => [
        "year",
        "month",
        "day"
      ].includes(part.type));
      if (numbers?.length === 3 && order.length === 3) {
        const parts = Object.fromEntries(order.map((part, index) => [part.type, numbers[index]]));
        if (parts.year.length === 4) {
          const iso = `${parts.year}-${parts.month.padStart(2, "0")}-${parts.day.padStart(2, "0")}`;
          const candidate = this._parseIsoDate(iso);
          if (candidate && this._formatDate(iso) === value) date = candidate;
        }
      }
    }
    const dates = date && this._config.selectionMode !== "multiple-ranged" ? [this._toIsoDate(date)] : [];
    this._calendar?.set({
      selectedDates: dates,
      ...date ? {
        selectedMonth: date.getMonth(),
        selectedYear: date.getFullYear()
      } : {}
    });
    if (dates.length && this._calendar) {
      const button = this._popup?.querySelector(`[data-vc-date="${dates[0]}"] [data-vc-date-btn]`);
      if (!button || isDisabled(button)) this._calendar.set({ selectedDates: [] });
    }
    this._rangeDates = [...this._calendar?.context.selectedDates || []];
    this._setInputError(this._element.value && this.getSelectedDates().length === 0 ? this._config.invalidDateMessage : "");
    this._syncBoundInput();
  }
};
EventHandler.on(document, EVENT_CLICK_DATA_API6, SELECTOR_DATA_TOGGLE5, function(event) {
  if (this.tagName === "INPUT" || this.dataset.bsInline === "true") return;
  event.preventDefault();
  Datepicker.getOrCreateInstance(this).toggle(this);
});
EventHandler.on(document, EVENT_FOCUSIN_DATA_API, SELECTOR_DATA_TOGGLE5, function() {
  if (this.tagName !== "INPUT") return;
  Datepicker.getOrCreateInstance(this).show(this);
});
onDocumentReady(`DOMContentLoaded${EVENT_KEY7}${DATA_API_KEY6}`, () => {
  const selector = [
    `${SELECTOR_DATA_TOGGLE5}[data-bs-inline="true"]`,
    `${SELECTOR_DATA_TOGGLE5}[data-bs-selected-dates]`,
    `input${SELECTOR_DATA_TOGGLE5}[value]:not([value=""])`,
    `input${SELECTOR_DATA_TOGGLE5}[data-bs-toggle-element]`
  ].join(", ");
  for (const element of document.querySelectorAll(selector)) Datepicker.getOrCreateInstance(element);
});

// node_modules/bootstrap/js/dist/util/scroll-lock.js
var CLASS_NAME_OPEN = "dialog-open";
var SELECTOR_FIXED_CONTENT = ".fixed-top, .fixed-bottom, .is-fixed";
var owners = /* @__PURE__ */ new Map();
var restore = null;
var observer = null;
var getStyleChange = (element, property, offset3) => {
  const value = Number.parseFloat(getComputedStyle(element).getPropertyValue(property)) || 0;
  return {
    element,
    property,
    value: element.style.getPropertyValue(property),
    priority: element.style.getPropertyPriority(property),
    adjustedValue: `${value + offset3}px`
  };
};
var releaseUnusedLock = () => {
  for (const [owner, onDetach] of owners) if (!owner.isConnected) {
    owners.delete(owner);
    if (onDetach) queueMicrotask(onDetach);
  } else if (!owner.open) owners.delete(owner);
  if (owners.size === 0 && restore) {
    observer?.disconnect();
    observer = null;
    restore();
    restore = null;
  }
};
var lockScroll = (owner, onDetach) => {
  releaseUnusedLock();
  if (owners.has(owner)) return;
  owners.set(owner, onDetach);
  if (owners.size > 1) return;
  const root = document.documentElement;
  const alreadyLocked = root.classList.contains(CLASS_NAME_OPEN);
  const initialWidth = root.offsetWidth;
  const viewportWidth = root.clientWidth;
  const initialLeft = root.getBoundingClientRect().left + root.clientLeft + window.scrollX;
  const changes = [];
  const fixed = SelectorEngine.find(SELECTOR_FIXED_CONTENT).filter((element) => !element.closest("dialog") && getComputedStyle(element).position === "fixed" && element.clientWidth >= viewportWidth).map((element) => ({
    element,
    width: element.offsetWidth
  }));
  root.classList.add(CLASS_NAME_OPEN);
  const width = Math.max(0, root.offsetWidth - initialWidth);
  const side = initialLeft > root.getBoundingClientRect().left + root.clientLeft + window.scrollX ? "left" : "right";
  const fixedChanges = fixed.map((item) => ({
    element: item.element,
    width: Math.max(0, item.element.offsetWidth - item.width)
  }));
  if (width > 0) changes.push(getStyleChange(root, `padding-${side}`, width));
  for (const item of fixedChanges) if (item.width > 0) changes.push(getStyleChange(item.element, `margin-${side}`, item.width));
  for (const { element, property, adjustedValue } of changes) element.style.setProperty(property, adjustedValue, "important");
  restore = () => {
    for (const { element, property, value, priority } of changes) if (value) element.style.setProperty(property, value, priority);
    else element.style.removeProperty(property);
    if (!alreadyLocked) root.classList.remove(CLASS_NAME_OPEN);
  };
  observer = new MutationObserver(releaseUnusedLock);
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["open"]
  });
};
var unlockScroll = (owner) => {
  owners.delete(owner);
  releaseUnusedLock();
};

// node_modules/bootstrap/js/dist/dialog-base.js
var DialogBase = class extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    this._isTransitioning = false;
    this._opening = false;
    this._active = Boolean(this._element?.open);
    this._openedAsModal = Boolean(this._element?.matches(":modal"));
    this._operation = 0;
    this._returnFocus = null;
    this._closedBy = void 0;
    this._cancelTransition = null;
    this._addDialogListeners();
  }
  static get NAME() {
    return "dialogbase";
  }
  toggle(relatedTarget) {
    return this._element?.open ? this.hide() : this.show(relatedTarget);
  }
  async show(relatedTarget) {
    if (!this._canShow(relatedTarget)) return;
    await this._show(relatedTarget);
  }
  async hide() {
    if (!this._canHide()) return;
    await this._hide();
  }
  _canShow(relatedTarget) {
    if (this._active && this._element?.isConnected && !this._element.open) {
      unlockScroll(this._element);
      this._finishHide();
    }
    if (!this._element?.isConnected || this._element.open || this._isTransitioning) return false;
    return !EventHandler.trigger(this._element, this.constructor.eventName("show"), { relatedTarget }).defaultPrevented;
  }
  async _show(relatedTarget, returnFocus = relatedTarget) {
    if (!this._element?.isConnected || this._element.open || this._isTransitioning) return;
    const operation = ++this._operation;
    this._isTransitioning = true;
    this._opening = true;
    this._active = true;
    const previousFocus = this._element.ownerDocument.activeElement;
    this._returnFocus = returnFocus === void 0 && previousFocus instanceof HTMLElement ? previousFocus : returnFocus ?? null;
    this._onBeforeShow();
    const { modal, preventBodyScroll } = this._getShowOptions();
    this._showElement({
      modal,
      preventBodyScroll
    });
    if (!this._element || this._operation !== operation) return;
    if (!this._element.open) {
      this._clearOpenState();
      this._active = false;
      this._returnFocus = null;
      this._isTransitioning = false;
      this._opening = false;
      return;
    }
    await this._queueLifecycle(() => {
      if (this._operation !== operation || !this._element.open || !this._element.isConnected) return;
      this._isTransitioning = false;
      this._opening = false;
      EventHandler.trigger(this._element, this.constructor.eventName("shown"), { relatedTarget });
    }, this._isAnimated());
  }
  _canHide() {
    if (!this._element?.open || this._isTransitioning && !this._opening) return false;
    return !EventHandler.trigger(this._element, this.constructor.eventName("hide")).defaultPrevented;
  }
  async _hide(restoreFocus = true) {
    if (!this._element?.open || this._isTransitioning && !this._opening) return;
    const operation = ++this._operation;
    this._cancelTransition?.();
    this._isTransitioning = true;
    this._opening = false;
    if (!restoreFocus) this._returnFocus = null;
    this._hideElement();
    await this._queueLifecycle(() => {
      if (this._operation === operation) {
        this._closeAndCleanup();
        if (this._element && !this._element.open && this._operation === operation) this._finishHide();
      }
    }, this._shouldDeferClose());
  }
  dispose() {
    if (!this._element) return;
    this._cancelTransition?.();
    if (this._element.open) {
      this._hideChildComponents();
      this._closeAndCleanup();
    }
    if (!this._element) return;
    unlockScroll(this._element);
    this._clearOpenState();
    EventHandler.off(this._element, "cancel", this._cancelHandler);
    EventHandler.off(this._element, "close", this._closeHandler);
    EventHandler.off(this._element, "toggle", this._toggleHandler);
    super.dispose();
  }
  _getShowOptions() {
    return {
      modal: true,
      preventBodyScroll: true
    };
  }
  _onBeforeShow() {
  }
  _onAfterHide() {
  }
  _isAnimated() {
    return !this._element.classList.contains(this._getInstantClassName());
  }
  _getInstantClassName() {
    return "dialog-instant";
  }
  _getStaticClassName() {
    return "dialog-static";
  }
  _onCancel() {
  }
  _showElement({ modal = true, preventBodyScroll = true } = {}) {
    this._openedAsModal = modal;
    this._closedBy = this._element.getAttribute("closedby");
    this._element.setAttribute("closedby", modal && this._config.keyboard ? "closerequest" : "none");
    this._element.classList.toggle("dialog-no-backdrop", !this._config.backdrop);
    if (modal) this._element.showModal();
    else this._element.show();
    if (preventBodyScroll && this._element?.open) {
      const element = this._element;
      lockScroll(element, () => {
        if (this._element === element && this._active && !element.isConnected) {
          this._hideChildComponents();
          this._closeAndCleanup();
          this._finishHide();
        }
      });
    }
  }
  _hideElement() {
    this._hideChildComponents();
    this._element.classList.add("hiding");
  }
  _closeAndCleanup() {
    const element = this._element;
    element.close();
    unlockScroll(element);
  }
  _clearOpenState() {
    this._openedAsModal = false;
    this._element.classList.remove("hiding", "dialog-no-backdrop", this._getStaticClassName());
    if (this._closedBy === null) this._element.removeAttribute("closedby");
    else if (this._closedBy !== void 0) this._element.setAttribute("closedby", this._closedBy);
    this._closedBy = void 0;
    this._onAfterHide();
  }
  _finishHide() {
    const element = this._element;
    const trigger2 = this._returnFocus;
    const { activeElement, body } = element.ownerDocument;
    const restoreFocus = activeElement === body || element.contains(activeElement);
    this._cancelTransition?.();
    this._clearOpenState();
    this._active = false;
    this._returnFocus = null;
    this._isTransitioning = false;
    this._opening = false;
    this._operation++;
    if (trigger2 && restoreFocus && isVisible(trigger2)) trigger2.focus({ preventScroll: true });
    EventHandler.trigger(element, this.constructor.eventName("hidden"));
  }
  _queueLifecycle(callback, animated) {
    if (!animated) {
      callback();
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const cancel = executeAfterTransition(() => {
        this._cancelTransition = null;
        callback();
        resolve();
      }, this._element);
      this._cancelTransition = () => {
        cancel?.();
        this._cancelTransition = null;
        resolve();
      };
    });
  }
  _shouldDeferClose() {
    return false;
  }
  _triggerBackdropTransition() {
    if (EventHandler.trigger(this._element, this.constructor.eventName("hidePrevented")).defaultPrevented) return;
    const staticClass = this._getStaticClassName();
    this._element.classList.add(staticClass);
    this._queueCallback(() => {
      this._element.classList.remove(staticClass);
    }, this._element);
  }
  _hideChildComponents() {
    for (const el of SelectorEngine.find('[data-bs-toggle="tooltip"], [data-bs-toggle="popover"], [data-bs-toggle="datepicker"]', this._element)) {
      const instance = data_default.get(el, `bs.${el.getAttribute("data-bs-toggle")}`);
      if (instance && typeof instance.hide === "function") instance.hide();
    }
    for (const el of SelectorEngine.find(".toast.show", this._element)) {
      const instance = data_default.get(el, "bs.toast");
      if (instance && typeof instance.hide === "function") instance.hide();
    }
  }
  _addDialogListeners() {
    if (!this._element) return;
    const eventKey = this.constructor.EVENT_KEY;
    this._closeHandler = () => {
      if (!this._element.open) {
        unlockScroll(this._element);
        if (this._active) {
          this._hideChildComponents();
          this._finishHide();
        }
      }
    };
    EventHandler.on(this._element, "close", this._closeHandler);
    this._toggleHandler = () => {
      if (this._element.open && !this._active) {
        this._active = true;
        this._openedAsModal = this._element.matches(":modal");
      }
    };
    EventHandler.on(this._element, "toggle", this._toggleHandler);
    this._cancelHandler = (event) => {
      if (event.target !== this._element) return;
      event.preventDefault();
      if (!this._config.keyboard) {
        this._triggerBackdropTransition();
        return;
      }
      this._onCancel();
      this.hide();
    };
    EventHandler.on(this._element, "cancel", this._cancelHandler);
    EventHandler.on(this._element, `keydown${eventKey}`, (event) => {
      if (event.key !== "Escape" || event.defaultPrevented || !this._element.open || event.target.closest("dialog") !== this._element) return;
      if (this._openedAsModal && this._config.keyboard) return;
      event.preventDefault();
      if (!this._config.keyboard) {
        if (this._openedAsModal) this._triggerBackdropTransition();
        return;
      }
      this._onCancel();
      this.hide();
    });
    const isOutside = (event) => {
      const { left, right, top, bottom } = this._element.getBoundingClientRect();
      return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
    };
    let backdropPress = false;
    EventHandler.on(this._element, `pointerdown${eventKey}`, (event) => {
      backdropPress = event.button === 0 && event.target === this._element && isOutside(event);
    });
    EventHandler.on(this._element, `pointercancel${eventKey}`, () => {
      backdropPress = false;
    });
    EventHandler.on(this._element, `click${eventKey}`, (event) => {
      const startedOutside = backdropPress;
      backdropPress = false;
      if (!startedOutside || !event.detail || event.target !== this._element || !this._openedAsModal || !isOutside(event)) return;
      if (this._config.backdrop === false) return;
      if (this._config.backdrop === "static") {
        this._triggerBackdropTransition();
        return;
      }
      this.hide();
    });
  }
};

// node_modules/bootstrap/js/dist/dialog.js
var NAME8 = "dialog";
var EVENT_KEY8 = `.bs.dialog`;
var DATA_API_KEY7 = ".data-api";
var EVENT_CANCEL = `cancel${EVENT_KEY8}`;
var EVENT_CLICK_DATA_API7 = `click${EVENT_KEY8}${DATA_API_KEY7}`;
var CLASS_NAME_NONMODAL = "dialog-nonmodal";
var CLASS_NAME_INSTANT = "dialog-instant";
var CLASS_NAME_SWAP_IN = "dialog-swap-in";
var SELECTOR_DATA_TOGGLE6 = '[data-bs-toggle="dialog"]';
var Default6 = {
  backdrop: true,
  keyboard: true,
  modal: true
};
var DefaultType6 = {
  backdrop: "(boolean|string)",
  keyboard: "boolean",
  modal: "boolean"
};
var Dialog = class Dialog2 extends DialogBase {
  constructor(element, config) {
    super(element, config);
  }
  static get Default() {
    return Default6;
  }
  static get DefaultType() {
    return DefaultType6;
  }
  static get NAME() {
    return NAME8;
  }
  static {
    EventHandler.on(document, EVENT_CLICK_DATA_API7, SELECTOR_DATA_TOGGLE6, function(event) {
      Dialog2._handleDataApiClick(this, event);
    });
  }
  static _handleDataApiClick(trigger2, event) {
    const target = SelectorEngine.getElementFromSelector(trigger2);
    if (!(target instanceof HTMLDialogElement) || isDisabled(trigger2)) return;
    if (["A", "AREA"].includes(trigger2.tagName)) event.preventDefault();
    const config = Manipulator.getDataAttributes(trigger2);
    const currentDialog = trigger2.closest("dialog.dialog[open]");
    if (currentDialog === target) return;
    if (!(currentDialog && currentDialog !== target)) {
      Dialog2.getOrCreateInstance(target, config).toggle(trigger2);
      return;
    }
    if (currentDialog.classList.contains(CLASS_NAME_SWAP_IN)) return;
    const newDialog = Dialog2.getOrCreateInstance(target, config);
    const currentInstance = Dialog2.getOrCreateInstance(currentDialog);
    if (!newDialog._canShow(trigger2) || !currentInstance._canHide()) return;
    const returnFocus = currentInstance._returnFocus;
    const wasInstant = currentDialog.classList.contains(CLASS_NAME_INSTANT);
    target.classList.add(CLASS_NAME_SWAP_IN);
    newDialog._show(trigger2, returnFocus).finally(() => {
      target.classList.remove(CLASS_NAME_SWAP_IN);
    });
    if (target.open) {
      currentDialog.classList.add(CLASS_NAME_INSTANT);
      currentInstance._hide(false).finally(() => {
        if (!wasInstant) currentDialog.classList.remove(CLASS_NAME_INSTANT);
      });
    }
  }
  handleUpdate() {
  }
  _getShowOptions() {
    return {
      modal: this._config.modal,
      preventBodyScroll: this._config.modal
    };
  }
  _onBeforeShow() {
    if (!this._config.modal) this._element.classList.add(CLASS_NAME_NONMODAL);
  }
  _onAfterHide() {
    this._element.classList.remove(CLASS_NAME_NONMODAL);
  }
  _shouldDeferClose() {
    return this._isAnimated();
  }
  _onCancel() {
    EventHandler.trigger(this._element, EVENT_CANCEL);
  }
};
enableDismissTrigger(Dialog);

// node_modules/bootstrap/js/dist/util/sanitizer.js
var ARIA_ATTRIBUTE_PATTERN = /^aria-[\w-]*$/i;
var DefaultAllowlist = {
  "*": [
    "class",
    "dir",
    "id",
    "lang",
    "role",
    ARIA_ATTRIBUTE_PATTERN
  ],
  a: [
    "target",
    "href",
    "title",
    "rel"
  ],
  area: [],
  b: [],
  br: [],
  col: [],
  code: [],
  dd: [],
  div: [],
  dl: [],
  dt: [],
  em: [],
  hr: [],
  h1: [],
  h2: [],
  h3: [],
  h4: [],
  h5: [],
  h6: [],
  i: [],
  img: [
    "src",
    "srcset",
    "alt",
    "title",
    "width",
    "height"
  ],
  li: [],
  ol: [],
  p: [],
  pre: [],
  s: [],
  small: [],
  span: [],
  sub: [],
  sup: [],
  strong: [],
  u: [],
  ul: []
};
var DefaultIconAllowlist = {
  "*": [
    "class",
    "role",
    ARIA_ATTRIBUTE_PATTERN
  ],
  svg: [
    "xmlns",
    "width",
    "height",
    "viewbox",
    "fill",
    "stroke",
    "stroke-width",
    "stroke-linecap",
    "stroke-linejoin",
    "focusable"
  ],
  path: [
    "d",
    "fill",
    "stroke",
    "stroke-width",
    "fill-rule",
    "clip-rule"
  ],
  line: [
    "x1",
    "y1",
    "x2",
    "y2",
    "stroke",
    "stroke-width",
    "stroke-linecap"
  ],
  circle: [
    "cx",
    "cy",
    "r",
    "fill",
    "stroke",
    "stroke-width"
  ],
  rect: [
    "x",
    "y",
    "width",
    "height",
    "rx",
    "ry",
    "fill",
    "stroke",
    "stroke-width"
  ],
  polyline: [
    "points",
    "fill",
    "stroke",
    "stroke-width"
  ],
  polygon: [
    "points",
    "fill",
    "stroke",
    "stroke-width"
  ],
  g: [
    "fill",
    "stroke",
    "stroke-width",
    "transform"
  ],
  span: [],
  i: []
};
var uriAttributes = /* @__PURE__ */ new Set([
  "background",
  "cite",
  "href",
  "itemtype",
  "longdesc",
  "poster",
  "src",
  "xlink:href"
]);
var SAFE_URL_PATTERN = /^(?!(?:javascript|data|vbscript):)(?:[a-z0-9+.-]+:|[^&:/?#]*(?:[/?#]|$))/i;
var DATA_URL_PATTERN = /^data:(?:image\/(?:bmp|gif|jpeg|jpg|png|tiff|webp)|video\/(?:mpeg|mp4|ogg|webm)|audio\/(?:mp3|oga|ogg|opus));base64,[\d+/a-z=]+$/i;
var allowedAttribute = (attribute, allowedAttributeList) => {
  const attributeName = attribute.nodeName.toLowerCase();
  if (allowedAttributeList.includes(attributeName)) {
    if (uriAttributes.has(attributeName)) return Boolean(SAFE_URL_PATTERN.test(attribute.nodeValue) || DATA_URL_PATTERN.test(attribute.nodeValue));
    return true;
  }
  return allowedAttributeList.filter((attributeRegex) => attributeRegex instanceof RegExp).some((regex) => regex.test(attributeName));
};
function sanitizeHtml(unsafeHtml, allowList, sanitizeFunction) {
  if (!unsafeHtml.length) return unsafeHtml;
  if (sanitizeFunction && typeof sanitizeFunction === "function") return sanitizeFunction(unsafeHtml);
  const createdDocument = new window.DOMParser().parseFromString(unsafeHtml, "text/html");
  const elements = [...createdDocument.body.querySelectorAll("*")];
  for (const element of elements) {
    const elementName = element.nodeName.toLowerCase();
    if (!Object.keys(allowList).includes(elementName)) {
      element.remove();
      continue;
    }
    const attributeList = [...element.attributes];
    const allowedAttributes = [...allowList["*"] || [], ...allowList[elementName] || []];
    for (const attribute of attributeList) if (!allowedAttribute(attribute, allowedAttributes)) element.removeAttribute(attribute.nodeName);
  }
  return createdDocument.body.innerHTML;
}

// node_modules/bootstrap/js/dist/nav-overflow.js
var NAME9 = "navoverflow";
var EVENT_KEY9 = `.bs.navoverflow`;
var EVENT_UPDATE = `update${EVENT_KEY9}`;
var EVENT_OVERFLOW = `overflow${EVENT_KEY9}`;
var EVENT_RESIZE = `resize${EVENT_KEY9}`;
var CLASS_NAME_OVERFLOW = "nav-overflow";
var CLASS_NAME_OVERFLOW_MENU = "nav-overflow-menu";
var CLASS_NAME_HIDDEN = "d-none";
var CLASS_NAME_KEEP = "nav-overflow-keep";
var CLASS_NAME_INITIALIZED = "nav-overflow-initialized";
var CLASS_NAME_SUBMENU = "submenu";
var CLASS_NAME_SHOW5 = "show";
var SELECTOR_NAV = ".nav";
var SELECTOR_NAV_ITEM = ".nav-item";
var SELECTOR_NAV_LINK = ".nav-link";
var SELECTOR_OVERFLOW_TOGGLE = ".nav-overflow-toggle";
var SELECTOR_OVERFLOW_MENU = ".nav-overflow-menu";
var SELECTOR_CUSTOM_ICON = "[data-bs-overflow-icon]";
var SELECTOR_MENU3 = ".menu";
var SELECTOR_MENU_TOGGLE = '[data-bs-toggle="menu"]';
var DEFAULT_TEXT = "More";
var Default7 = {
  collapseBelow: 0,
  iconPlacement: "start",
  menuPlacement: "bottom-end",
  menuStrategy: "absolute",
  moreText: DEFAULT_TEXT,
  moreIcon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M3 9.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3"/></svg>',
  threshold: 0
};
var DefaultType7 = {
  collapseBelow: "(number|string)",
  iconPlacement: "string",
  menuPlacement: "string",
  menuStrategy: "string",
  moreText: "(string|boolean)",
  moreIcon: "string",
  threshold: "number"
};
var NavOverflow = class extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    const nav = SelectorEngine.findOne(SELECTOR_NAV, this._element);
    if (!nav) throw new TypeError(`${this._element.outerHTML} has no child ${SELECTOR_NAV} to collapse`);
    this._nav = nav;
    this._items = [];
    this._overflowItems = [];
    this._overflowMenu = null;
    this._overflowToggle = null;
    this._resizeObserver = null;
    this._resizeHandler = null;
    this._collapseBelow = 0;
    this._itemMenus = /* @__PURE__ */ new Map();
    this._relocatedMenus = /* @__PURE__ */ new Map();
    this._init();
  }
  static get Default() {
    return Default7;
  }
  static get DefaultType() {
    return DefaultType7;
  }
  static get NAME() {
    return NAME9;
  }
  update() {
    this._calculateOverflow();
    EventHandler.trigger(this._element, EVENT_UPDATE);
  }
  dispose() {
    if (this._resizeObserver) this._resizeObserver.disconnect();
    if (this._resizeHandler) EventHandler.off(window, EVENT_RESIZE, this._resizeHandler);
    this._restoreItems();
    if (this._overflowToggle && this._overflowToggle.parentElement) this._overflowToggle.parentElement.remove();
    super.dispose();
  }
  _init() {
    this._element.classList.add(CLASS_NAME_OVERFLOW);
    this._items = SelectorEngine.find(SELECTOR_NAV_ITEM, this._nav).filter((item) => !item.querySelector(SELECTOR_OVERFLOW_TOGGLE));
    for (const [index, item] of this._items.entries()) {
      item.dataset.bsNavOrder = index;
      const link = SelectorEngine.findOne(SELECTOR_NAV_LINK, item);
      if (link?.matches(SELECTOR_MENU_TOGGLE)) this._findItemMenu(item, link);
    }
    this._collapseBelow = this._resolveCollapseBelow();
    this._createOverflowMenu();
    this._setupResizeObserver();
    this._calculateOverflow();
    this._element.classList.add(CLASS_NAME_INITIALIZED);
  }
  _createOverflowMenu() {
    this._overflowToggle = SelectorEngine.findOne(SELECTOR_OVERFLOW_TOGGLE, this._element);
    if (this._overflowToggle) {
      this._overflowMenu = SelectorEngine.findOne(SELECTOR_OVERFLOW_MENU, this._element);
      return;
    }
    const { moreText } = this._config;
    const label = typeof moreText === "string" ? moreText : "";
    const overflowItem = document.createElement("li");
    overflowItem.className = "nav-item nav-overflow-item";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "nav-link nav-overflow-toggle";
    button.setAttribute("data-bs-toggle", "menu");
    button.setAttribute("data-bs-placement", this._config.menuPlacement);
    button.setAttribute("data-bs-strategy", this._config.menuStrategy);
    button.setAttribute("aria-expanded", "false");
    if (label === "") button.setAttribute("aria-label", DEFAULT_TEXT);
    const iconSpan = document.createElement("span");
    iconSpan.className = "nav-overflow-icon";
    iconSpan.innerHTML = sanitizeHtml(this._resolveIcon(), DefaultIconAllowlist);
    if (label === "") button.append(iconSpan);
    else {
      const textSpan = document.createElement("span");
      textSpan.className = "nav-overflow-text";
      textSpan.textContent = label;
      if (this._config.iconPlacement === "end") button.append(textSpan, iconSpan);
      else button.append(iconSpan, textSpan);
    }
    const menu = document.createElement("div");
    menu.className = `${CLASS_NAME_OVERFLOW_MENU} menu`;
    overflowItem.append(button, menu);
    this._nav.append(overflowItem);
    this._overflowToggle = button;
    this._overflowMenu = menu;
  }
  _resolveIcon() {
    const customIconElement = SelectorEngine.findOne(SELECTOR_CUSTOM_ICON, this._element);
    if (!customIconElement) return this._config.moreIcon;
    const iconClone = customIconElement.cloneNode(true);
    iconClone.removeAttribute("data-bs-overflow-icon");
    const iconHtml = iconClone.outerHTML;
    customIconElement.remove();
    return iconHtml;
  }
  _resolveCollapseBelow() {
    const value = this._config.collapseBelow;
    if (typeof value === "number") return value;
    if (typeof value === "string" && value !== "") {
      const cssValue = getComputedStyle(document.documentElement).getPropertyValue(`--bs-breakpoint-${value}`);
      return Number.parseFloat(cssValue) || 0;
    }
    return 0;
  }
  _setupResizeObserver() {
    if (typeof ResizeObserver === "undefined") {
      this._resizeHandler = () => this._calculateOverflow();
      EventHandler.on(window, EVENT_RESIZE, this._resizeHandler);
      return;
    }
    this._resizeObserver = new ResizeObserver(() => {
      this._calculateOverflow();
    });
    this._resizeObserver.observe(this._element);
  }
  _availableWidth() {
    const { paddingInlineStart, paddingInlineEnd } = getComputedStyle(this._element);
    const padding = (Number.parseFloat(paddingInlineStart) || 0) + (Number.parseFloat(paddingInlineEnd) || 0);
    return this._element.clientWidth - padding;
  }
  _navGap() {
    return Number.parseFloat(getComputedStyle(this._nav).columnGap) || 0;
  }
  _calculateOverflow() {
    this._restoreItems();
    const availableWidth = this._availableWidth();
    const overflowItem = this._overflowToggle?.closest(SELECTOR_NAV_ITEM) ?? null;
    const candidates = this._items.filter((item) => !item.classList.contains(CLASS_NAME_KEEP));
    if (this._collapseBelow > 0 && availableWidth < this._collapseBelow) {
      this._applyOverflow(candidates, overflowItem);
      return;
    }
    const gap = this._navGap();
    const widthOf = (items) => items.reduce((sum, item) => sum + item.offsetWidth + gap, 0);
    const space = availableWidth - widthOf(this._items.filter((item) => item.classList.contains(CLASS_NAME_KEEP))) + gap;
    if (widthOf(candidates) <= space + 1) {
      this._applyOverflow([], overflowItem);
      return;
    }
    const limit = space - (overflowItem ? overflowItem.offsetWidth + gap : 0);
    let usedWidth = 0;
    let itemsToOverflow = [];
    for (const item of candidates) {
      usedWidth += item.offsetWidth + gap;
      if (usedWidth > limit + 1) itemsToOverflow.push(item);
    }
    if (this._items.length - itemsToOverflow.length < this._config.threshold && this._items.length > this._config.threshold) itemsToOverflow = this._items.slice(this._config.threshold).filter((item) => !item.classList.contains(CLASS_NAME_KEEP));
    this._applyOverflow(itemsToOverflow, overflowItem);
  }
  _applyOverflow(items, overflowItem) {
    this._moveToOverflow(items);
    overflowItem?.classList.toggle(CLASS_NAME_HIDDEN, items.length === 0);
    if (items.length > 0) EventHandler.trigger(this._element, EVENT_OVERFLOW, {
      overflowCount: items.length,
      visibleCount: this._items.length - items.length
    });
  }
  _moveToOverflow(items) {
    if (!this._overflowMenu) return;
    this._overflowMenu.replaceChildren();
    this._overflowItems = [];
    for (const item of items) {
      const link = SelectorEngine.findOne(SELECTOR_NAV_LINK, item);
      if (!link) continue;
      const menu = this._findItemMenu(item, link);
      if (menu && link.matches(SELECTOR_MENU_TOGGLE)) this._overflowMenu.append(this._relocateAsSubmenu(item, link, menu));
      else this._overflowMenu.append(this._cloneAsMenuItem(link));
      item.classList.add(CLASS_NAME_HIDDEN);
      item.dataset.bsNavOverflow = "true";
      this._overflowItems.push(item);
    }
  }
  _relocateAsSubmenu(item, link, menu) {
    this._resetMenu(link, menu);
    item.classList.remove(CLASS_NAME_SHOW5);
    this._relocatedMenus.set(item, {
      menu,
      parent: menu.parentNode,
      nextSibling: menu.nextSibling
    });
    const submenu = document.createElement("div");
    submenu.className = CLASS_NAME_SUBMENU;
    submenu.append(this._cloneAsMenuItem(link, true), menu);
    return submenu;
  }
  _cloneAsMenuItem(link, submenu = false) {
    const clonedLink = link.cloneNode(true);
    clonedLink.className = "menu-item";
    clonedLink.removeAttribute("id");
    if (link.classList.contains("active")) clonedLink.classList.add("active");
    if (link.classList.contains("disabled") || link.hasAttribute("disabled")) clonedLink.classList.add("disabled");
    if (submenu) {
      for (const name of clonedLink.getAttributeNames()) if (name.startsWith("data-bs-") && name !== "data-bs-theme") clonedLink.removeAttribute(name);
      clonedLink.removeAttribute("href");
      clonedLink.setAttribute("aria-haspopup", "true");
      clonedLink.setAttribute("aria-expanded", "false");
      if (clonedLink.tagName === "A") {
        clonedLink.setAttribute("role", "button");
        if (!clonedLink.hasAttribute("tabindex")) clonedLink.setAttribute("tabindex", "0");
      }
    }
    return clonedLink;
  }
  _findItemMenu(item, link) {
    const sibling = SelectorEngine.next(link, SELECTOR_MENU3)[0];
    if (sibling && !sibling.classList.contains(CLASS_NAME_OVERFLOW_MENU)) {
      this._itemMenus.set(item, sibling);
      return sibling;
    }
    const nested = SelectorEngine.findOne(SELECTOR_MENU3, item);
    if (nested && !nested.classList.contains(CLASS_NAME_OVERFLOW_MENU)) {
      this._itemMenus.set(item, nested);
      return nested;
    }
    const cached = this._itemMenus.get(item);
    if (cached?.isConnected) return cached;
    this._itemMenus.delete(item);
    return null;
  }
  _resetMenu(toggle, menu) {
    Menu.getInstance(toggle)?.dispose();
    toggle.classList.remove(CLASS_NAME_SHOW5);
    toggle.setAttribute("aria-expanded", "false");
    toggle.parentElement?.classList.remove(CLASS_NAME_SHOW5);
    menu.classList.remove(CLASS_NAME_SHOW5);
  }
  _restoreRelocatedMenus() {
    for (const { menu, parent, nextSibling } of this._relocatedMenus.values()) if (nextSibling) nextSibling.before(menu);
    else parent.append(menu);
    this._relocatedMenus.clear();
  }
  _restoreItems() {
    if (this._overflowToggle && this._overflowMenu) {
      this._resetMenu(this._overflowToggle, this._overflowMenu);
      this._overflowToggle.closest(SELECTOR_NAV_ITEM)?.classList.remove(CLASS_NAME_SHOW5);
    }
    this._restoreRelocatedMenus();
    for (const item of this._items) {
      item.classList.remove(CLASS_NAME_HIDDEN);
      delete item.dataset.bsNavOverflow;
    }
    this._overflowToggle?.closest(SELECTOR_NAV_ITEM)?.classList.remove(CLASS_NAME_HIDDEN);
    this._overflowMenu?.replaceChildren();
    this._overflowItems = [];
  }
};
onDocumentReady("DOMContentLoaded", () => {
  for (const element of SelectorEngine.find('[data-bs-toggle="nav-overflow"]')) NavOverflow.getOrCreateInstance(element);
});

// node_modules/bootstrap/js/dist/util/swipe.js
var NAME10 = "swipe";
var EVENT_KEY10 = ".bs.swipe";
var EVENT_TOUCHSTART = `touchstart${EVENT_KEY10}`;
var EVENT_TOUCHMOVE = `touchmove${EVENT_KEY10}`;
var EVENT_TOUCHEND = `touchend${EVENT_KEY10}`;
var EVENT_TOUCHCANCEL = `touchcancel${EVENT_KEY10}`;
var EVENT_POINTERDOWN3 = `pointerdown${EVENT_KEY10}`;
var EVENT_POINTERUP = `pointerup${EVENT_KEY10}`;
var EVENT_POINTERCANCEL = `pointercancel${EVENT_KEY10}`;
var POINTER_TYPE_TOUCH = "touch";
var POINTER_TYPE_PEN = "pen";
var CLASS_NAME_POINTER_EVENT = "pointer-event";
var SWIPE_THRESHOLD = 40;
var Default8 = {
  endCallback: null,
  leftCallback: null,
  rightCallback: null,
  upCallback: null,
  downCallback: null
};
var DefaultType8 = {
  endCallback: "(function|null)",
  leftCallback: "(function|null)",
  rightCallback: "(function|null)",
  upCallback: "(function|null)",
  downCallback: "(function|null)"
};
var Swipe = class Swipe2 extends Config {
  constructor(element, config) {
    super();
    this._element = element;
    if (!element || !Swipe2.isSupported()) return;
    this._config = this._getConfig(config);
    this._deltaX = 0;
    this._deltaY = 0;
    this._pointerId = null;
    this._touchStart = null;
    this._supportPointerEvents = Boolean(window.PointerEvent);
    this._initEvents();
  }
  static get Default() {
    return Default8;
  }
  static get DefaultType() {
    return DefaultType8;
  }
  static get NAME() {
    return NAME10;
  }
  dispose() {
    EventHandler.off(this._element, EVENT_KEY10);
    this._element?.classList.remove(CLASS_NAME_POINTER_EVENT);
  }
  _start(event) {
    if (!this._supportPointerEvents) {
      this._touchStart = event.touches.length === 1 ? event.touches[0] : null;
      this._deltaX = 0;
      this._deltaY = 0;
      return;
    }
    if (this._eventIsPointerPenTouch(event)) {
      this._pointerId = event.pointerId;
      this._deltaX = event.clientX;
      this._deltaY = event.clientY;
    }
  }
  _end(event) {
    if (this._supportPointerEvents) {
      if (!this._eventIsPointerPenTouch(event) || this._pointerId !== event.pointerId) return;
      this._pointerId = null;
      this._deltaX = event.clientX - this._deltaX;
      this._deltaY = event.clientY - this._deltaY;
    } else if (!this._touchStart) return;
    this._touchStart = null;
    this._handleSwipe();
    execute(this._config.endCallback);
  }
  _move(event) {
    if (event.touches.length !== 1) this._touchStart = null;
    if (!this._touchStart) return;
    this._deltaX = event.touches[0].clientX - this._touchStart.clientX;
    this._deltaY = event.touches[0].clientY - this._touchStart.clientY;
  }
  _handleSwipe() {
    const absDeltaX = Math.abs(this._deltaX);
    const absDeltaY = Math.abs(this._deltaY);
    if (absDeltaY > absDeltaX && absDeltaY > SWIPE_THRESHOLD) {
      const direction = this._deltaY > 0 ? "down" : "up";
      this._deltaX = 0;
      this._deltaY = 0;
      execute(direction === "down" ? this._config.downCallback : this._config.upCallback);
      return;
    }
    if (absDeltaX > SWIPE_THRESHOLD) {
      const direction = absDeltaX / this._deltaX;
      this._deltaX = 0;
      this._deltaY = 0;
      if (!direction) return;
      execute(direction > 0 ? this._config.rightCallback : this._config.leftCallback);
      return;
    }
    this._deltaX = 0;
    this._deltaY = 0;
  }
  _initEvents() {
    if (this._supportPointerEvents) {
      EventHandler.on(this._element, EVENT_POINTERDOWN3, (event) => this._start(event));
      EventHandler.on(this._element, EVENT_POINTERUP, (event) => this._end(event));
      EventHandler.on(this._element, EVENT_POINTERCANCEL, (event) => {
        if (this._pointerId === event.pointerId) this._pointerId = null;
      });
      this._element.classList.add(CLASS_NAME_POINTER_EVENT);
    } else {
      EventHandler.on(this._element, EVENT_TOUCHSTART, (event) => this._start(event));
      EventHandler.on(this._element, EVENT_TOUCHMOVE, (event) => this._move(event));
      EventHandler.on(this._element, EVENT_TOUCHEND, (event) => this._end(event));
      EventHandler.on(this._element, EVENT_TOUCHCANCEL, () => {
        this._touchStart = null;
      });
    }
  }
  _eventIsPointerPenTouch(event) {
    return this._supportPointerEvents && (event.pointerType === POINTER_TYPE_PEN || event.pointerType === POINTER_TYPE_TOUCH);
  }
  static isSupported() {
    return "ontouchstart" in document.documentElement || navigator.maxTouchPoints > 0;
  }
};

// node_modules/bootstrap/js/dist/drawer.js
var NAME11 = "drawer";
var EVENT_KEY11 = `.bs.drawer`;
var DATA_API_KEY8 = ".data-api";
var EVENT_LOAD_DATA_API2 = `load${EVENT_KEY11}${DATA_API_KEY8}`;
var EVENT_RESIZE2 = `resize${EVENT_KEY11}`;
var EVENT_CLICK_DATA_API8 = `click${EVENT_KEY11}${DATA_API_KEY8}`;
var SELECTOR_DATA_TOGGLE7 = '[data-bs-toggle="drawer"]';
var SELECTOR_RESPONSIVE = 'dialog[class*="\\:drawer"]';
var SELECTOR_OPEN = 'dialog.drawer[open], dialog[open][class*="\\:drawer"]';
var SELECTOR_RESIZE = `${SELECTOR_OPEN}, ${SELECTOR_RESPONSIVE}`;
var inlineAttributes = /* @__PURE__ */ new WeakMap();
var drawerIsInline = (element) => element.matches(SELECTOR_RESPONSIVE) && getComputedStyle(element).getPropertyValue("--drawer-inline").trim() === "1";
var syncInlineSemantics = (element, inline2) => {
  const saved = inlineAttributes.get(element);
  if (inline2 && !saved) {
    const attributes = /* @__PURE__ */ new Map();
    for (const name of [
      "role",
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
      "aria-modal"
    ]) {
      attributes.set(name, element.getAttribute(name));
      element.removeAttribute(name);
    }
    element.setAttribute("role", "presentation");
    inlineAttributes.set(element, attributes);
  } else if (!inline2 && saved) {
    for (const [name, value] of saved) if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
    inlineAttributes.delete(element);
  }
};
var Default9 = {
  backdrop: true,
  keyboard: true,
  scroll: false
};
var DefaultType9 = {
  backdrop: "(boolean|string)",
  keyboard: "boolean",
  scroll: "boolean"
};
var Drawer = class Drawer2 extends DialogBase {
  constructor(element, config) {
    super(element, config);
    this._swipeHelper = null;
    this._resizeObserver = null;
    this._resizeFrame = null;
    this._initResizeObserver();
  }
  static get Default() {
    return Default9;
  }
  static get DefaultType() {
    return DefaultType9;
  }
  static get NAME() {
    return NAME11;
  }
  static {
    EventHandler.on(document, EVENT_CLICK_DATA_API8, SELECTOR_DATA_TOGGLE7, function(event) {
      const target = SelectorEngine.getElementFromSelector(this);
      if (!(target instanceof HTMLDialogElement) || isDisabled(this)) return;
      if (["A", "AREA"].includes(this.tagName)) event.preventDefault();
      Drawer2._toggleDrawer(target, this);
    });
  }
  static _toggleDrawer(target, trigger2) {
    const drawer = Drawer2.getOrCreateInstance(target, Manipulator.getDataAttributes(trigger2));
    if (target.open) {
      drawer.hide();
      return;
    }
    const other = SelectorEngine.findOne(SELECTOR_OPEN);
    if (!other) {
      drawer.show(trigger2);
      return;
    }
    const source = Drawer2.getOrCreateInstance(other);
    if (!drawer._canShow(trigger2) || !source._canHide()) return;
    const returnFocus = other.contains(trigger2) ? source._returnFocus : trigger2;
    drawer._show(trigger2, returnFocus);
    if (target.open) source._hide(false);
  }
  dispose() {
    if (this._swipeHelper) this._swipeHelper.dispose();
    if (this._resizeObserver) this._resizeObserver.disconnect();
    if (this._resizeFrame !== null) cancelAnimationFrame(this._resizeFrame);
    super.dispose();
  }
  _getShowOptions() {
    return {
      modal: Boolean(this._config.backdrop) || !this._config.scroll,
      preventBodyScroll: !this._config.scroll
    };
  }
  _onBeforeShow() {
    this._swipeHelper?.dispose();
    this._swipeHelper = null;
    this._initSwipe();
  }
  _canShow(relatedTarget) {
    return !this._isInline() && super._canShow(relatedTarget);
  }
  async _show(relatedTarget, returnFocus = relatedTarget) {
    if (this._isInline()) return;
    await super._show(relatedTarget, returnFocus);
    if (this._element?.open && this._isInline()) await this.hide();
  }
  _onAfterHide() {
    syncInlineSemantics(this._element, this._isInline());
  }
  _isInline() {
    return Boolean(this._element && drawerIsInline(this._element));
  }
  _getInstantClassName() {
    return "drawer-instant";
  }
  _getStaticClassName() {
    return "drawer-static";
  }
  _shouldDeferClose() {
    return this._isAnimated();
  }
  _initResizeObserver() {
    const navbar = this._element?.closest(".navbar");
    if (!navbar || typeof ResizeObserver === "undefined") return;
    this._resizeObserver = new ResizeObserver(() => {
      if (this._resizeFrame !== null) cancelAnimationFrame(this._resizeFrame);
      this._resizeFrame = requestAnimationFrame(() => {
        this._resizeFrame = null;
        if (this._element.open && getComputedStyle(this._element).position !== "fixed") this.hide();
      });
    });
    this._resizeObserver.observe(navbar);
  }
  _initSwipe() {
    if (this._swipeHelper || !Swipe.isSupported()) return;
    const swipeConfig = {};
    const element = this._element;
    const rtl = element.matches(":dir(rtl)");
    if (element.classList.contains("drawer-bottom")) swipeConfig.downCallback = () => this.hide();
    else if (element.classList.contains("drawer-top")) swipeConfig.upCallback = () => this.hide();
    else if (element.classList.contains("drawer-end")) if (rtl) swipeConfig.leftCallback = () => this.hide();
    else swipeConfig.rightCallback = () => this.hide();
    else if (rtl) swipeConfig.rightCallback = () => this.hide();
    else swipeConfig.leftCallback = () => this.hide();
    this._swipeHelper = new Swipe(SelectorEngine.findOne(".drawer-header", element) || element, swipeConfig);
  }
};
EventHandler.on(window, EVENT_LOAD_DATA_API2, () => {
  for (const element of SelectorEngine.find(SELECTOR_OPEN)) Drawer.getOrCreateInstance(element);
});
onDocumentReady(`DOMContentLoaded${EVENT_KEY11}${DATA_API_KEY8}`, () => {
  for (const element of SelectorEngine.find(SELECTOR_RESPONSIVE)) syncInlineSemantics(element, !element.open && drawerIsInline(element));
});
document.addEventListener("beforetoggle", (event) => {
  if (event.target instanceof HTMLDialogElement && event.newState === "open") syncInlineSemantics(event.target, false);
}, true);
document.addEventListener("close", (event) => {
  if (event.target instanceof HTMLDialogElement && event.target.matches(SELECTOR_RESPONSIVE)) syncInlineSemantics(event.target, !event.target.open && drawerIsInline(event.target));
}, true);
EventHandler.on(window, EVENT_RESIZE2, () => {
  for (const element of SelectorEngine.find(SELECTOR_RESIZE)) {
    const inline2 = drawerIsInline(element);
    syncInlineSemantics(element, !element.open && inline2);
    if (element.open && (inline2 || getComputedStyle(element).position !== "fixed")) Drawer.getOrCreateInstance(element).hide();
  }
});
enableDismissTrigger(Drawer);

// node_modules/bootstrap/js/dist/strength.js
var NAME12 = "strength";
var EVENT_KEY12 = `.bs.strength`;
var DATA_API_KEY9 = ".data-api";
var EVENT_STRENGTH_CHANGE = `strengthChange${EVENT_KEY12}`;
var SELECTOR_DATA_STRENGTH = "[data-bs-strength]";
var STRENGTH_LEVELS = [
  "weak",
  "fair",
  "good",
  "strong"
];
var Default10 = {
  input: null,
  minLength: 8,
  messages: {
    weak: "Weak",
    fair: "Fair",
    good: "Good",
    strong: "Strong"
  },
  weights: {
    minLength: 1,
    extraLength: 1,
    lowercase: 1,
    uppercase: 1,
    numbers: 1,
    special: 1,
    multipleSpecial: 1,
    longPassword: 1
  },
  thresholds: [
    2,
    4,
    6
  ],
  scorer: null
};
var DefaultType10 = {
  input: "(string|element|null)",
  minLength: "number",
  messages: "object",
  weights: "object",
  thresholds: "array",
  scorer: "(function|null)"
};
var Strength = class extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    this._input = this._getInput();
    this._segments = SelectorEngine.find(".strength-segment", this._element);
    this._textElement = SelectorEngine.findOne(".strength-text", this._element.parentElement);
    this._currentStrength = null;
    if (this._input) {
      this._addEventListeners();
      this._evaluate();
    }
  }
  static get Default() {
    return Default10;
  }
  static get DefaultType() {
    return DefaultType10;
  }
  static get NAME() {
    return NAME12;
  }
  getStrength() {
    return this._currentStrength;
  }
  evaluate() {
    this._evaluate();
  }
  dispose() {
    EventHandler.off(this._input, EVENT_KEY12);
    super.dispose();
  }
  _getInput() {
    if (this._config.input) return typeof this._config.input === "string" ? SelectorEngine.findOne(this._config.input) : this._config.input;
    const parent = this._element.parentElement;
    return SelectorEngine.findOne('input[type="password"]', parent);
  }
  _addEventListeners() {
    EventHandler.on(this._input, `input${EVENT_KEY12}`, () => this._evaluate());
    EventHandler.on(this._input, `change${EVENT_KEY12}`, () => this._evaluate());
  }
  _evaluate() {
    const password = this._input.value;
    const score = this._calculateScore(password);
    const strength = this._scoreToStrength(score);
    if (strength !== this._currentStrength) {
      this._currentStrength = strength;
      this._updateUI(strength);
      EventHandler.trigger(this._element, EVENT_STRENGTH_CHANGE, {
        strength,
        score,
        password: password.length > 0 ? "***" : ""
      });
    }
  }
  _calculateScore(password) {
    if (!password) return 0;
    if (typeof this._config.scorer === "function") return this._config.scorer(password);
    const { weights } = this._config;
    let score = 0;
    if (password.length >= this._config.minLength) score += weights.minLength;
    if (password.length >= this._config.minLength + 4) score += weights.extraLength;
    if (/[a-z]/.test(password)) score += weights.lowercase;
    if (/[A-Z]/.test(password)) score += weights.uppercase;
    if (/\d/.test(password)) score += weights.numbers;
    const specialCount = password.match(/[ \p{P}\p{S}]/gu)?.length ?? 0;
    if (specialCount >= 1) score += weights.special;
    if (specialCount >= 2) score += weights.multipleSpecial;
    if (password.length >= 16) score += weights.longPassword;
    return score;
  }
  _scoreToStrength(score) {
    if (score === 0) return null;
    const [weak, fair, good] = this._config.thresholds;
    if (score <= weak) return "weak";
    if (score <= fair) return "fair";
    if (score <= good) return "good";
    return "strong";
  }
  _updateUI(strength) {
    if (strength) this._element.dataset.bsStrength = strength;
    else delete this._element.dataset.bsStrength;
    const strengthIndex = strength ? STRENGTH_LEVELS.indexOf(strength) : -1;
    for (const [index, segment] of this._segments.entries()) if (index <= strengthIndex) segment.classList.add("active");
    else segment.classList.remove("active");
    if (this._textElement) if (strength && this._config.messages[strength]) {
      this._textElement.textContent = this._config.messages[strength];
      this._textElement.dataset.bsStrength = strength;
    } else {
      this._textElement.textContent = "";
      delete this._textElement.dataset.bsStrength;
    }
  }
};
onDocumentReady(`DOMContentLoaded${EVENT_KEY12}${DATA_API_KEY9}`, () => {
  for (const element of SelectorEngine.find(SELECTOR_DATA_STRENGTH)) Strength.getOrCreateInstance(element);
});

// node_modules/bootstrap/js/dist/otp-input.js
var NAME13 = "otpInput";
var EVENT_KEY13 = `.bs.otpInput`;
var DATA_API_KEY10 = ".data-api";
var EVENT_COMPLETE = `complete${EVENT_KEY13}`;
var EVENT_INPUT = `input${EVENT_KEY13}`;
var EVENT_DOMCONTENT_LOADED = `DOMContentLoaded${EVENT_KEY13}${DATA_API_KEY10}`;
var SELECTOR_DATA_OTP = "[data-bs-otp]";
var SELECTOR_INPUT = "input";
var CLASS_NAME_INPUT = "otp-input";
var CLASS_NAME_RENDERED = "otp-rendered";
var CLASS_NAME_SLOTS = "otp-slots";
var CLASS_NAME_SLOT = "otp-slot";
var CLASS_NAME_SLOT_FILLED = "otp-slot-filled";
var CLASS_NAME_SLOT_ACTIVE = "otp-slot-active";
var CLASS_NAME_SLOT_SELECTED = "otp-slot-selected";
var CLASS_NAME_SEPARATOR = "otp-separator";
var MASK_CHARACTER = "\u2022";
var TYPES = {
  numeric: {
    inputmode: "numeric",
    pattern: "[0-9]*",
    filter: /[^0-9]/g
  },
  alphanumeric: {
    inputmode: "text",
    pattern: "[A-Za-z0-9]*",
    filter: /[^A-Za-z0-9]/g
  },
  alpha: {
    inputmode: "text",
    pattern: "[A-Za-z]*",
    filter: /[^A-Za-z]/g
  }
};
var Default11 = {
  groups: null,
  length: null,
  mask: false,
  pasteTransformer: null,
  separator: "\xB7",
  type: "numeric"
};
var DefaultType11 = {
  groups: "(array|null)",
  length: "(number|null)",
  mask: "boolean",
  pasteTransformer: "(function|null)",
  separator: "string",
  type: "string"
};
var OtpInput = class extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    const input = SelectorEngine.findOne(SELECTOR_INPUT, this._element);
    if (!input) return;
    this._input = input;
    this._type = TYPES[this._config.type] || TYPES.numeric;
    this._length = this._resolveLength();
    this._slots = [];
    this._pointerActive = false;
    this._pointerIndex = 0;
    this._touchPointer = false;
    this._setupInput();
    this._lastCompleteValue = null;
    this._renderSlots();
    this._addEventListeners();
    this._render();
  }
  static get Default() {
    return Default11;
  }
  static get DefaultType() {
    return DefaultType11;
  }
  static get NAME() {
    return NAME13;
  }
  getValue() {
    return this._input.value;
  }
  setValue(value) {
    this._input.value = this._sanitize(String(value));
    this._render();
    this._checkComplete();
  }
  clear() {
    this._input.value = "";
    this._lastCompleteValue = null;
    this._render();
    this._input.focus();
  }
  focus() {
    this._input.focus();
    this._selectSlot(this._firstEmptyIndex());
    this._render();
  }
  dispose() {
    for (const [type, listener] of Object.entries(this._inputListeners ?? {})) EventHandler.off(this._input, type, listener);
    EventHandler.off(document, "selectionchange", this._onSelectionChange);
    document.removeEventListener("reset", this._onReset, true);
    for (const [attribute, value] of this._inputDefaults ?? []) if (this._input.getAttribute(attribute) === value) this._input.removeAttribute(attribute);
    this._slotsContainer?.remove();
    this._element.classList.remove(CLASS_NAME_RENDERED);
    super.dispose();
  }
  _resolveLength() {
    if (this._config.length) return this._config.length;
    const maxLength = Number.parseInt(this._input.getAttribute("maxlength"), 10);
    return Number.isNaN(maxLength) || maxLength < 1 ? 6 : maxLength;
  }
  _setupInput() {
    const input = this._input;
    if (input.type === "number" || input.type === "password") input.type = "text";
    input.classList.add(CLASS_NAME_INPUT);
    input.setAttribute("maxlength", String(this._length));
    this._inputDefaults = /* @__PURE__ */ new Map();
    const pattern = input.minLength > 0 ? `${this._type.pattern.slice(0, -1)}{${input.minLength},}` : this._type.pattern;
    const defaults = {
      inputmode: this._type.inputmode,
      pattern,
      spellcheck: "false"
    };
    for (const [attribute, value] of Object.entries(defaults)) if (!input.hasAttribute(attribute)) {
      input.setAttribute(attribute, value);
      this._inputDefaults.set(attribute, value);
    }
    if (!input.getAttribute("autocomplete")) input.setAttribute("autocomplete", "one-time-code");
    if (input.value) input.value = this._sanitize(input.value);
  }
  _renderSlots() {
    const container = document.createElement("div");
    container.className = CLASS_NAME_SLOTS;
    container.setAttribute("aria-hidden", "true");
    const { groups } = this._config;
    let groupIndex = 0;
    let inGroup = 0;
    for (let i2 = 0; i2 < this._length; i2++) {
      const slot = document.createElement("div");
      slot.className = CLASS_NAME_SLOT;
      container.append(slot);
      this._slots.push(slot);
      if (Array.isArray(groups) && groups.length > 0) {
        inGroup++;
        if (inGroup === groups[groupIndex] && i2 < this._length - 1) {
          const separator = document.createElement("div");
          separator.className = CLASS_NAME_SEPARATOR;
          separator.textContent = this._config.separator;
          container.append(separator);
          groupIndex = Math.min(groupIndex + 1, groups.length - 1);
          inGroup = 0;
        }
      }
    }
    this._slotsContainer = container;
    this._element.append(container);
    this._element.classList.add(CLASS_NAME_RENDERED);
  }
  _addEventListeners() {
    this._inputListeners = {
      input: (event) => this._handleInput(event),
      compositionend: () => this._handleInput(),
      beforeinput: (event) => this._handleBeforeInput(event),
      keydown: (event) => this._handleKeydown(event),
      paste: (event) => this._handlePaste(event),
      pointerdown: (event) => this._handlePointerDown(event),
      pointercancel: () => {
        this._touchPointer = false;
      },
      click: (event) => this._handleClick(event)
    };
    this._inputListeners.focus = () => {
      if (this._pointerActive) {
        this._pointerActive = false;
        this._selectSlot(this._pointerIndex);
        this._render();
        return;
      }
      this._selectSlot(this._firstEmptyIndex());
      this._render();
    };
    const onSync = () => this._render();
    this._onSelectionChange = () => {
      if (document.activeElement === this._input) this._render();
    };
    for (const type of [
      "blur",
      "keyup",
      "select"
    ]) this._inputListeners[type] = onSync;
    for (const [type, listener] of Object.entries(this._inputListeners)) EventHandler.on(this._input, type, listener);
    EventHandler.on(document, "selectionchange", this._onSelectionChange);
    this._onReset = (event) => {
      if (event.target !== this._input.form) return;
      setTimeout(() => {
        if (event.defaultPrevented || event.target !== this._input?.form) return;
        const sanitized = this._sanitize(this._input.value);
        if (sanitized !== this._input.value) this._input.value = sanitized;
        this._lastCompleteValue = null;
        this._render();
      });
    };
    document.addEventListener("reset", this._onReset, true);
  }
  _handleInput(event) {
    if (event?.isComposing) return;
    const { value, selectionStart } = this._input;
    const sanitized = this._sanitize(value);
    if (sanitized !== value) this._input.value = sanitized;
    if (document.activeElement === this._input) {
      const inputType = event?.inputType;
      if (inputType === "insertText" || inputType?.startsWith("delete")) {
        const caret = selectionStart ?? sanitized.length;
        this._selectSlot(this._sanitize(value.slice(0, caret)).length);
      } else if (!inputType || inputType === "insertReplacementText") this._selectSlot(this._firstEmptyIndex());
    }
    this._afterValueChange();
  }
  _handlePaste(event) {
    const pastedValue = event.clipboardData?.getData("text");
    if (!pastedValue || !this._isEditable()) return;
    const transformed = this._config.pasteTransformer?.(pastedValue) ?? pastedValue;
    const sanitized = this._sanitize(transformed);
    let start = this._input.selectionStart ?? this._input.value.length;
    let end = this._input.selectionEnd ?? start;
    if (sanitized.length === this._length) {
      start = 0;
      end = this._input.value.length;
    }
    const inserted = sanitized.slice(0, this._length - this._input.value.length + end - start);
    if (start === this._input.selectionStart && end === this._input.selectionEnd && inserted === pastedValue) return;
    event.preventDefault();
    if (!inserted) return;
    const input = this._input;
    if (input.matches(":focus")) {
      input.setSelectionRange(start, end);
      if (input.ownerDocument.execCommand("insertText", false, inserted)) return;
    }
    input.setRangeText(inserted, start, end, "end");
    input.dispatchEvent(new InputEvent("input", {
      bubbles: true,
      composed: true,
      inputType: "insertFromPaste",
      data: inserted
    }));
  }
  _handleBeforeInput(event) {
    const { inputType, data, isComposing } = event;
    if (inputType !== "insertText" || isComposing || data?.length !== 1 || !this._isEditable()) return;
    if (!this._sanitize(data)) {
      event.preventDefault();
      return;
    }
    if (this._input.selectionStart === this._input.selectionEnd) this._selectSlot(this._input.selectionStart ?? 0);
  }
  _handleKeydown(event) {
    const { key, altKey, ctrlKey, metaKey, shiftKey, isComposing, defaultPrevented } = event;
    if (defaultPrevented || isComposing || altKey || ctrlKey || metaKey || shiftKey || key !== "ArrowLeft" && key !== "ArrowRight") return;
    if (getComputedStyle(this._slotsContainer).direction !== "rtl") return;
    const start = this._input.selectionStart ?? 0;
    const end = this._input.selectionEnd ?? start;
    const isMovingRight = key === "ArrowRight";
    const rangeEdge = isMovingRight ? start : end;
    const nextSlot = start + (isMovingRight ? -1 : 1);
    const index = end - start > 1 ? rangeEdge : nextSlot;
    event.preventDefault();
    this._selectSlot(Math.min(index, this._firstEmptyIndex()));
    this._render();
  }
  _handleClick(event) {
    if (!this._touchPointer) return;
    this._touchPointer = false;
    const index = this._slotIndexFromPoint(event.clientX);
    if (index === null) return;
    requestAnimationFrame(() => {
      if (this._input && document.activeElement === this._input) {
        this._selectSlot(Math.min(index, this._firstEmptyIndex()));
        this._render();
      }
    });
  }
  _handlePointerDown(event) {
    if (event.button !== 0 || this._input.matches(":disabled")) return;
    this._touchPointer = event.pointerType === "touch";
    const index = this._slotIndexFromPoint(event.clientX);
    if (index === null) return;
    const target = Math.min(index, this._firstEmptyIndex());
    if (document.activeElement === this._input) {
      if (!this._touchPointer) {
        event.preventDefault();
        this._selectSlot(target);
        this._render();
      }
      return;
    }
    this._pointerActive = true;
    this._pointerIndex = target;
  }
  _slotIndexFromPoint(x2) {
    const rtl = getComputedStyle(this._slotsContainer).direction === "rtl";
    for (const [index, slot] of this._slots.entries()) {
      const { left, right } = slot.getBoundingClientRect();
      if ((rtl ? x2 >= left : x2 <= right) || index === this._slots.length - 1) return index;
    }
    return null;
  }
  _afterValueChange() {
    this._render();
    EventHandler.trigger(this._element, EVENT_INPUT, { value: this._input.value });
    if (this._input) this._checkComplete();
  }
  _firstEmptyIndex() {
    return Math.min(this._input.value.length, this._length - 1);
  }
  _isEditable() {
    return !this._input.readOnly && !this._input.matches(":disabled");
  }
  _selectSlot(index) {
    const clamped = Math.max(0, Math.min(index, this._length - 1));
    const end = clamped < this._input.value.length ? clamped + 1 : clamped;
    this._input.setSelectionRange(clamped, end);
  }
  _sanitize(value) {
    return value.replace(this._type.filter, "").slice(0, this._length);
  }
  _render() {
    const { value } = this._input;
    const isFocused = document.activeElement === this._input;
    const start = this._input.selectionStart ?? value.length;
    const end = this._input.selectionEnd ?? start;
    const caret = Math.min(start, this._length - 1);
    for (const [index, slot] of this._slots.entries()) {
      const char = value[index] ?? "";
      const placeholder = value ? "" : this._input.placeholder[index] ?? "";
      const text = char && this._config.mask ? MASK_CHARACTER : char || placeholder;
      if (slot.textContent !== text) slot.textContent = text;
      slot.classList.toggle(CLASS_NAME_SLOT_FILLED, Boolean(char));
      slot.classList.toggle(CLASS_NAME_SLOT_ACTIVE, isFocused && index === caret);
      slot.classList.toggle(CLASS_NAME_SLOT_SELECTED, isFocused && end - start > 1 && index >= start && index < end);
    }
  }
  _checkComplete() {
    const { value } = this._input;
    const completeValue = value.length === this._length ? value : null;
    const changed = completeValue !== this._lastCompleteValue;
    this._lastCompleteValue = completeValue;
    if (completeValue && changed) EventHandler.trigger(this._element, EVENT_COMPLETE, { value });
  }
};
onDocumentReady(EVENT_DOMCONTENT_LOADED, () => {
  for (const element of SelectorEngine.find(SELECTOR_DATA_OTP)) OtpInput.getOrCreateInstance(element);
});

// node_modules/bootstrap/js/dist/util/template-factory.js
var NAME14 = "TemplateFactory";
var Default12 = {
  allowList: DefaultAllowlist,
  content: {},
  extraClass: "",
  html: false,
  sanitize: true,
  sanitizeFn: null,
  template: "<div></div>"
};
var DefaultType12 = {
  allowList: "object",
  content: "object",
  extraClass: "(string|function)",
  html: "boolean",
  sanitize: "boolean",
  sanitizeFn: "(null|function)",
  template: "string"
};
var DefaultContentType = {
  entry: "(string|element|function|null)",
  selector: "(string|element)"
};
var TemplateFactory = class extends Config {
  constructor(config) {
    super();
    this._config = this._getConfig(config);
  }
  static get Default() {
    return Default12;
  }
  static get DefaultType() {
    return DefaultType12;
  }
  static get NAME() {
    return NAME14;
  }
  getContent() {
    return Object.values(this._config.content).map((config) => this._resolvePossibleFunction(config)).filter(Boolean);
  }
  hasContent() {
    return this.getContent().length > 0;
  }
  changeContent(content) {
    this._checkContent(content);
    this._config.content = {
      ...this._config.content,
      ...content
    };
    return this;
  }
  toHtml() {
    const templateWrapper = document.createElement("div");
    templateWrapper.innerHTML = this._maybeSanitize(this._config.template);
    for (const [selector, text] of Object.entries(this._config.content)) this._setContent(templateWrapper, text, selector);
    const template = templateWrapper.children[0];
    const extraClass = this._resolvePossibleFunction(this._config.extraClass);
    if (extraClass) template.classList.add(...extraClass.split(" "));
    return template;
  }
  _typeCheckConfig(config) {
    super._typeCheckConfig(config);
    this._checkContent(config.content);
  }
  _checkContent(arg) {
    for (const [selector, content] of Object.entries(arg)) super._typeCheckConfig({
      selector,
      entry: content
    }, DefaultContentType);
  }
  _setContent(template, content, selector) {
    const templateElement = SelectorEngine.findOne(selector, template);
    if (!templateElement) return;
    content = this._resolvePossibleFunction(content);
    if (!content) {
      templateElement.remove();
      return;
    }
    if (isElement(content)) {
      this._putElementInTemplate(getElement(content), templateElement);
      return;
    }
    if (this._config.html) {
      templateElement.innerHTML = this._maybeSanitize(content);
      return;
    }
    templateElement.textContent = content;
  }
  _maybeSanitize(arg) {
    return this._config.sanitize ? sanitizeHtml(arg, this._config.allowList, this._config.sanitizeFn) : arg;
  }
  _resolvePossibleFunction(arg) {
    return execute(arg, [void 0, this]);
  }
  _putElementInTemplate(element, templateElement) {
    if (this._config.html) {
      templateElement.innerHTML = "";
      templateElement.append(element);
      return;
    }
    templateElement.textContent = element.textContent;
  }
};

// node_modules/bootstrap/js/dist/tooltip.js
var NAME15 = "tooltip";
var DISALLOWED_ATTRIBUTES = /* @__PURE__ */ new Set([
  "sanitize",
  "allowList",
  "sanitizeFn"
]);
var ESCAPE_KEY3 = "Escape";
var CLASS_NAME_SHOW6 = "show";
var SELECTOR_TOOLTIP_INNER = ".tooltip-inner";
var SELECTOR_DATA_TOGGLE8 = '[data-bs-toggle="tooltip"]';
var TRIGGER_HOVER = "hover";
var TRIGGER_FOCUS = "focus";
var TRIGGER_CLICK = "click";
var TRIGGER_MANUAL = "manual";
var EVENT_HIDE4 = "hide";
var EVENT_HIDDEN4 = "hidden";
var EVENT_SHOW4 = "show";
var EVENT_SHOWN4 = "shown";
var EVENT_INSERTED = "inserted";
var EVENT_CLICK2 = "click";
var EVENT_FOCUSIN2 = "focusin";
var EVENT_FOCUSOUT = "focusout";
var EVENT_MOUSEENTER2 = "mouseenter";
var EVENT_MOUSELEAVE2 = "mouseleave";
var EVENT_POINTERDOWN4 = "pointerdown";
var EVENT_POINTERUP2 = "pointerup";
var EVENT_KEYDOWN3 = "keydown";
var AttachmentMap = {
  AUTO: "auto",
  TOP: "top",
  RIGHT: isRTL() ? "left" : "right",
  BOTTOM: "bottom",
  LEFT: isRTL() ? "right" : "left"
};
var Default13 = {
  allowList: DefaultAllowlist,
  animation: true,
  boundary: "clippingParents",
  container: false,
  customClass: "",
  delay: 0,
  fallbackPlacements: [
    "top",
    "right",
    "bottom",
    "left"
  ],
  html: false,
  offset: [0, 6],
  placement: "top",
  floatingConfig: null,
  sanitize: true,
  sanitizeFn: null,
  selector: false,
  template: '<div class="tooltip" role="tooltip"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div>',
  title: "",
  trigger: "hover focus"
};
var DefaultType13 = {
  allowList: "object",
  animation: "boolean",
  boundary: "(string|element)",
  container: "(string|element|boolean)",
  customClass: "(string|function)",
  delay: "(number|object)",
  fallbackPlacements: "array",
  html: "boolean",
  offset: "(array|string|function)",
  placement: "(string|function)",
  floatingConfig: "(null|object|function)",
  sanitize: "boolean",
  sanitizeFn: "(null|function)",
  selector: "(string|boolean)",
  template: "string",
  title: "(string|element|function)",
  trigger: "string"
};
var Tooltip = class extends BaseComponent {
  constructor(element, config) {
    if (typeof computePosition2 === "undefined") throw new TypeError("Bootstrap's tooltips require Floating UI (https://floating-ui.com)");
    super(element, config);
    this._isEnabled = true;
    this._timeout = 0;
    this._resolveTimeout = null;
    this._isHovered = null;
    this._activeTrigger = {};
    this._floatingCleanup = null;
    this._keydownHandler = null;
    this._tipEventOut = null;
    this._outsidePointerHandler = null;
    this._tipPointerUpHandler = null;
    this._tipPointerDown = false;
    this._templateFactory = null;
    this._newContent = null;
    this._mediaQueryListeners = [];
    this._responsivePlacements = null;
    this.tip = null;
    this._parseResponsivePlacements();
    this._setListeners();
    if (!this._config.selector) this._fixTitle();
  }
  static get Default() {
    return Default13;
  }
  static get DefaultType() {
    return DefaultType13;
  }
  static get NAME() {
    return NAME15;
  }
  enable() {
    this._isEnabled = true;
  }
  disable() {
    this._isEnabled = false;
  }
  toggleEnabled() {
    this._isEnabled = !this._isEnabled;
  }
  toggle() {
    if (!this._isEnabled) return Promise.resolve();
    return this._isShown() ? this._leave() : this._enter();
  }
  dispose() {
    this._clearTimeout();
    this._removeEscapeListener();
    this._removeFocusOutsideListener();
    if (this._element.getAttribute("data-bs-original-title")) this._element.setAttribute("title", this._element.getAttribute("data-bs-original-title"));
    this._disposeFloating();
    this._disposeMediaQueryListeners();
    super.dispose();
  }
  async show() {
    if (this._element.style.display === "none") throw new Error("Please use show on visible elements");
    if (!(this._isWithContent() && this._isEnabled)) return;
    const showEvent = EventHandler.trigger(this._element, this.constructor.eventName(EVENT_SHOW4));
    const isInTheDom = (findShadowRoot(this._element) || this._element.ownerDocument.documentElement).contains(this._element);
    if (showEvent.defaultPrevented || !isInTheDom) {
      this._isHovered = false;
      return;
    }
    this._disposeFloating();
    const tip = this._getTipElement();
    this._element.setAttribute("aria-describedby", tip.getAttribute("id"));
    let { container } = this._config;
    const closestDialog = this._element.closest("dialog[open]");
    if (closestDialog && container === document.body) container = closestDialog;
    if (!this._element.ownerDocument.documentElement.contains(this.tip)) {
      container.append(tip);
      EventHandler.trigger(this._element, this.constructor.eventName(EVENT_INSERTED));
      this._setTipListeners(tip);
    }
    await this._createFloating(tip);
    tip.classList.add(CLASS_NAME_SHOW6);
    this._setEscapeListener();
    this._setFocusOutsideListener();
    if ("ontouchstart" in document.documentElement) for (const element of document.body.children) EventHandler.on(element, "mouseover", noop);
    const complete = () => {
      EventHandler.trigger(this._element, this.constructor.eventName(EVENT_SHOWN4));
      if (this._isHovered === false) this._leave();
      this._isHovered = null;
    };
    await this._queueCallback(complete, this.tip, this._isAnimated());
  }
  async hide() {
    if (!this._isShown()) return;
    if (EventHandler.trigger(this._element, this.constructor.eventName(EVENT_HIDE4)).defaultPrevented) return;
    this._removeEscapeListener();
    this._removeFocusOutsideListener();
    this._getTipElement().classList.remove(CLASS_NAME_SHOW6);
    if ("ontouchstart" in document.documentElement) for (const element of document.body.children) EventHandler.off(element, "mouseover", noop);
    this._activeTrigger[TRIGGER_CLICK] = false;
    this._activeTrigger[TRIGGER_FOCUS] = false;
    this._activeTrigger[TRIGGER_HOVER] = false;
    this._isHovered = null;
    const complete = () => {
      if (this._isWithActiveTrigger()) return;
      if (!this._isHovered) this._disposeFloating();
      this._element.removeAttribute("aria-describedby");
      EventHandler.trigger(this._element, this.constructor.eventName(EVENT_HIDDEN4));
    };
    await this._queueCallback(complete, this.tip, this._isAnimated());
  }
  update() {
    if (this._floatingCleanup && this.tip) this._updateFloatingPosition();
  }
  _isWithContent() {
    return Boolean(this._getTitle()) || this._hasNewContent();
  }
  _hasNewContent() {
    return Boolean(this._newContent) && Object.values(this._newContent).some(Boolean);
  }
  _getTipElement() {
    if (!this.tip) this.tip = this._createTipElement(this._newContent || this._getContentForTemplate());
    return this.tip;
  }
  _createTipElement(content) {
    const tip = this._getTemplateFactory(content).toHtml();
    tip.classList.remove(CLASS_NAME_SHOW6);
    tip.classList.add(`bs-${this.constructor.NAME}-auto`);
    const tipId = getUID(this.constructor.NAME).toString();
    tip.setAttribute("id", tipId);
    if (!this._config.animation) tip.classList.add(this._getInstantClassName());
    this._setFocusTipListeners(tip);
    return tip;
  }
  setContent(content) {
    this._newContent = content;
    if (this._isShown()) {
      this._disposeFloating();
      this.show();
    }
  }
  _getTemplateFactory(content) {
    if (this._templateFactory) this._templateFactory.changeContent(content);
    else this._templateFactory = new TemplateFactory({
      ...this._config,
      content,
      extraClass: this._resolvePossibleFunction(this._config.customClass)
    });
    return this._templateFactory;
  }
  _getContentForTemplate() {
    return { [SELECTOR_TOOLTIP_INNER]: this._getTitle() };
  }
  _getTitle() {
    return this._resolvePossibleFunction(this._config.title) || this._element.getAttribute("data-bs-original-title");
  }
  _initializeOnDelegatedTarget(event) {
    return this.constructor.getOrCreateInstance(event.delegateTarget, this._getDelegateConfig());
  }
  _getInstantClassName() {
    return `${this.constructor.NAME}-instant`;
  }
  _isAnimated() {
    return getTransitionDurationFromElement(this.tip) > 0;
  }
  _isShown() {
    return this.tip && this.tip.classList.contains(CLASS_NAME_SHOW6);
  }
  _getPlacement(tip) {
    if (this._responsivePlacements) {
      const placement2 = getResponsivePlacement(this._responsivePlacements, "top");
      return AttachmentMap[placement2.toUpperCase()] || placement2;
    }
    const placement = execute(this._config.placement, [
      this,
      tip,
      this._element
    ]);
    return AttachmentMap[placement.toUpperCase()] || placement;
  }
  _parseResponsivePlacements() {
    if (typeof this._config.placement !== "string") {
      this._responsivePlacements = null;
      return;
    }
    this._responsivePlacements = parseResponsivePlacement(this._config.placement, "top");
    if (this._responsivePlacements) this._setupMediaQueryListeners();
  }
  _setupMediaQueryListeners() {
    this._disposeMediaQueryListeners();
    this._mediaQueryListeners = createBreakpointListeners(() => {
      if (this._isShown()) this._updateFloatingPosition();
    });
  }
  _disposeMediaQueryListeners() {
    disposeBreakpointListeners(this._mediaQueryListeners);
    this._mediaQueryListeners = [];
  }
  async _createFloating(tip) {
    const placement = this._getPlacement(tip);
    const arrowElement = tip.querySelector(`.${this.constructor.NAME}-arrow`);
    await this._updateFloatingPosition(tip, placement, arrowElement);
    this._floatingCleanup = autoUpdate(this._element, tip, () => this._updateFloatingPosition(tip, null, arrowElement));
  }
  async _updateFloatingPosition(tip = this.tip, placement = null, arrowElement = null) {
    if (!tip) return;
    if (!placement) placement = this._getPlacement(tip);
    if (!arrowElement) arrowElement = tip.querySelector(`.${this.constructor.NAME}-arrow`);
    const middleware = this._getFloatingMiddleware(arrowElement);
    const floatingConfig = this._getFloatingConfig(placement, middleware);
    const { x: x2, y: y2, placement: finalPlacement, middlewareData } = await computePosition2(this._element, tip, floatingConfig);
    Object.assign(tip.style, {
      position: "absolute",
      left: `${x2}px`,
      top: `${y2}px`
    });
    if (arrowElement) arrowElement.style.position = "absolute";
    Manipulator.setDataAttribute(tip, "placement", finalPlacement);
    if (arrowElement && middlewareData.arrow) {
      const { x: arrowX, y: arrowY } = middlewareData.arrow;
      const isVertical = finalPlacement.startsWith("top") || finalPlacement.startsWith("bottom");
      Object.assign(arrowElement.style, {
        left: isVertical && arrowX !== void 0 ? `${arrowX}px` : "",
        top: !isVertical && arrowY !== void 0 ? `${arrowY}px` : "",
        right: "",
        bottom: ""
      });
    }
  }
  _getOffset() {
    const { offset: offset3 } = this._config;
    if (typeof offset3 === "string") return offset3.split(",").map((value) => Number.parseInt(value, 10));
    if (typeof offset3 === "function") return ({ placement, rects }) => {
      return toFloatingOffset(offset3({
        placement,
        reference: rects.reference,
        floating: rects.floating
      }, this._element));
    };
    return offset3;
  }
  _resolvePossibleFunction(arg) {
    return execute(arg, [this._element, this._element]);
  }
  _getFloatingMiddleware(arrowElement) {
    const offsetValue = this._getOffset();
    const middleware = [
      offset2(typeof offsetValue === "function" ? offsetValue : toFloatingOffset(offsetValue)),
      flip2({ fallbackPlacements: this._config.fallbackPlacements }),
      shift2({ boundary: this._config.boundary === "clippingParents" ? "clippingAncestors" : this._config.boundary })
    ];
    if (arrowElement) middleware.push(arrow2({ element: arrowElement }));
    return middleware;
  }
  _getFloatingConfig(placement, middleware) {
    const defaultConfig = {
      placement,
      middleware
    };
    return {
      ...defaultConfig,
      ...execute(this._config.floatingConfig, [void 0, defaultConfig])
    };
  }
  _setListeners() {
    const triggers = this._config.trigger.split(" ");
    for (const trigger2 of triggers) if (trigger2 === "click") EventHandler.on(this._element, this.constructor.eventName(EVENT_CLICK2), this._config.selector, (event) => {
      const context = this._initializeOnDelegatedTarget(event);
      context._activeTrigger[TRIGGER_CLICK] = !(context._isShown() && context._activeTrigger[TRIGGER_CLICK]);
      context.toggle();
    });
    else if (trigger2 !== TRIGGER_MANUAL) {
      const [eventIn, eventOut] = this._getTriggerEvents(trigger2);
      EventHandler.on(this._element, eventIn, this._config.selector, (event) => {
        const context = this._initializeOnDelegatedTarget(event);
        context._activeTrigger[event.type === "focusin" ? TRIGGER_FOCUS : TRIGGER_HOVER] = true;
        context._enter();
      });
      EventHandler.on(this._element, eventOut, this._config.selector, (event) => {
        const context = this._initializeOnDelegatedTarget(event);
        if (event.type === "focusout") context._activeTrigger[TRIGGER_FOCUS] = context._isInside(event.relatedTarget) || context._tipPointerDown;
        else context._activeTrigger[TRIGGER_HOVER] = context._isInside(event.relatedTarget);
        context._leave();
      });
    }
  }
  _setTipListeners(tip) {
    const trigger2 = this._getTrigger();
    if (trigger2 === TRIGGER_MANUAL || trigger2.includes(TRIGGER_CLICK)) return;
    this._tipEventOut = (event) => {
      this._activeTrigger[event.type === "focusout" ? TRIGGER_FOCUS : TRIGGER_HOVER] = this._isInside(event.relatedTarget);
      this._leave();
    };
    for (const name of trigger2.split(" ")) if (name === TRIGGER_HOVER || name === TRIGGER_FOCUS) {
      const [, eventOut] = this._getTriggerEvents(name);
      EventHandler.on(tip, eventOut, this._tipEventOut);
    }
  }
  _removeTipListeners(tip) {
    if (!this._tipEventOut) return;
    const trigger2 = this._getTrigger();
    for (const name of trigger2.split(" ")) if (name === TRIGGER_HOVER || name === TRIGGER_FOCUS) {
      const [, eventOut] = this._getTriggerEvents(name);
      EventHandler.off(tip, eventOut, this._tipEventOut);
    }
    this._tipEventOut = null;
  }
  _isInside(target) {
    return target instanceof Node && (this._element.contains(target) || Boolean(this.tip?.contains(target)));
  }
  _getTrigger() {
    return this._config._trigger;
  }
  _getTriggerEvents(trigger2) {
    return {
      [TRIGGER_HOVER]: [this.constructor.eventName(EVENT_MOUSEENTER2), this.constructor.eventName(EVENT_MOUSELEAVE2)],
      [TRIGGER_FOCUS]: [this.constructor.eventName(EVENT_FOCUSIN2), this.constructor.eventName(EVENT_FOCUSOUT)]
    }[trigger2];
  }
  _hasFocusTrigger() {
    return this._getTrigger().split(" ").includes(TRIGGER_FOCUS);
  }
  _setFocusTipListeners(tip) {
    if (!this._hasFocusTrigger()) return;
    EventHandler.on(tip, this.constructor.eventName(EVENT_POINTERDOWN4), () => {
      this._tipPointerDown = true;
      this._activeTrigger[TRIGGER_FOCUS] = true;
    });
    EventHandler.on(tip, this.constructor.eventName(EVENT_FOCUSIN2), () => {
      this._activeTrigger[TRIGGER_FOCUS] = true;
    });
    EventHandler.on(tip, this.constructor.eventName(EVENT_FOCUSOUT), (event) => {
      this._activeTrigger[TRIGGER_FOCUS] = this._isInside(event.relatedTarget) || this._tipPointerDown;
      this._leave();
    });
  }
  _setFocusOutsideListener() {
    if (this._outsidePointerHandler || !this._hasFocusTrigger()) return;
    this._tipPointerUpHandler = () => {
      this._tipPointerDown = false;
    };
    this._outsidePointerHandler = (event) => {
      if (!this._isShown() || this._isInside(event.target)) return;
      this._activeTrigger[TRIGGER_FOCUS] = false;
      this.hide();
    };
    const doc = this._element.ownerDocument;
    doc.addEventListener(EVENT_POINTERUP2, this._tipPointerUpHandler, true);
    doc.addEventListener(EVENT_POINTERDOWN4, this._outsidePointerHandler, true);
  }
  _removeFocusOutsideListener() {
    const doc = this._element?.ownerDocument;
    if (this._tipPointerUpHandler && doc) doc.removeEventListener(EVENT_POINTERUP2, this._tipPointerUpHandler, true);
    if (this._outsidePointerHandler && doc) doc.removeEventListener(EVENT_POINTERDOWN4, this._outsidePointerHandler, true);
    this._tipPointerUpHandler = null;
    this._outsidePointerHandler = null;
    this._tipPointerDown = false;
  }
  _setEscapeListener() {
    if (this._keydownHandler) return;
    this._keydownHandler = (event) => {
      if (event.key !== ESCAPE_KEY3 || !this._isShown() || !this.tip.isConnected) return;
      event.preventDefault();
      event.stopPropagation();
      this.hide();
    };
    this._element.ownerDocument.addEventListener(EVENT_KEYDOWN3, this._keydownHandler, true);
  }
  _removeEscapeListener() {
    if (!this._keydownHandler) return;
    this._element.ownerDocument.removeEventListener(EVENT_KEYDOWN3, this._keydownHandler, true);
    this._keydownHandler = null;
  }
  _fixTitle() {
    const title = this._element.getAttribute("title");
    if (!title) return;
    if (!this._element.getAttribute("aria-label") && !this._element.textContent.trim()) this._element.setAttribute("aria-label", title);
    this._element.setAttribute("data-bs-original-title", title);
    this._element.removeAttribute("title");
  }
  _enter() {
    if (this._isShown() || this._isHovered) {
      this._isHovered = true;
      return Promise.resolve();
    }
    this._isHovered = true;
    return this._setTimeout(() => this._isHovered ? this.show() : void 0, this._config.delay.show);
  }
  _leave() {
    if (this._isWithActiveTrigger()) return Promise.resolve();
    this._isHovered = false;
    return this._setTimeout(() => this._isHovered ? void 0 : this.hide(), this._config.delay.hide);
  }
  _setTimeout(handler, timeout) {
    this._clearTimeout();
    return new Promise((resolve) => {
      this._resolveTimeout = resolve;
      this._timeout = setTimeout(() => {
        this._resolveTimeout = null;
        resolve(handler());
      }, timeout);
    });
  }
  _clearTimeout() {
    clearTimeout(this._timeout);
    if (this._resolveTimeout) {
      this._resolveTimeout();
      this._resolveTimeout = null;
    }
  }
  _isWithActiveTrigger() {
    return Object.values(this._activeTrigger).includes(true);
  }
  _getConfig(config) {
    const dataAttributes = Manipulator.getDataAttributes(this._element);
    for (const dataAttribute of Object.keys(dataAttributes)) if (DISALLOWED_ATTRIBUTES.has(dataAttribute)) delete dataAttributes[dataAttribute];
    if (this._element.getAttribute("data-bs-title") !== null) dataAttributes.title = this._element.getAttribute("data-bs-title");
    if (this._element.getAttribute("data-bs-content") !== null) dataAttributes.content = this._element.getAttribute("data-bs-content");
    config = {
      ...dataAttributes,
      ...typeof config === "object" && config ? config : {}
    };
    config = this._mergeConfigObj(config);
    config = this._configAfterMerge(config);
    this._typeCheckConfig(config);
    return config;
  }
  _configAfterMerge(config) {
    config.container = config.container === false ? document.body : getElement(config.container);
    config._trigger = config._trigger || config.trigger;
    if (typeof config.delay === "number") config.delay = {
      show: config.delay,
      hide: config.delay
    };
    if (config.title === null) config.title = "";
    else if (typeof config.title === "number" || typeof config.title === "boolean") config.title = config.title.toString();
    if (config.content === null) config.content = "";
    else if (typeof config.content === "number" || typeof config.content === "boolean") config.content = config.content.toString();
    return config;
  }
  _getDelegateConfig() {
    const config = {};
    for (const [key, value] of Object.entries(this._config)) if (this.constructor.Default[key] !== value) config[key] = value;
    config.selector = false;
    config.trigger = "manual";
    return config;
  }
  _disposeFloating() {
    if (this._floatingCleanup) {
      this._floatingCleanup();
      this._floatingCleanup = null;
    }
    if (this.tip) {
      this._removeTipListeners(this.tip);
      EventHandler.off(this.tip, this.constructor.EVENT_KEY);
      this.tip.remove();
      this.tip = null;
    }
  }
};
var initTooltip = (event) => {
  const target = event.target.closest(SELECTOR_DATA_TOGGLE8);
  if (!target) return;
  Tooltip.getOrCreateInstance(target);
};
EventHandler.on(document, EVENT_FOCUSIN2, SELECTOR_DATA_TOGGLE8, initTooltip);
EventHandler.on(document, EVENT_MOUSEENTER2, SELECTOR_DATA_TOGGLE8, initTooltip);

// node_modules/bootstrap/js/dist/popover.js
var NAME16 = "popover";
var SELECTOR_TITLE = ".popover-header";
var SELECTOR_CONTENT = ".popover-body";
var SELECTOR_DATA_TOGGLE9 = '[data-bs-toggle="popover"]';
var EVENT_CLICK3 = "click";
var EVENT_FOCUSIN3 = "focusin";
var EVENT_MOUSEENTER3 = "mouseenter";
var Default14 = {
  ...Tooltip.Default,
  content: "",
  offset: [0, 8],
  placement: "right",
  template: '<div class="popover" role="tooltip"><div class="popover-arrow"></div><h3 class="popover-header"></h3><div class="popover-body"></div></div>',
  trigger: "click"
};
var DefaultType14 = {
  ...Tooltip.DefaultType,
  content: "(null|string|element|function)"
};
var Popover = class extends Tooltip {
  constructor(element, config) {
    super(element, config);
  }
  static get Default() {
    return Default14;
  }
  static get DefaultType() {
    return DefaultType14;
  }
  static get NAME() {
    return NAME16;
  }
  _isWithContent() {
    return Boolean(this._getTitle() || this._getContent()) || this._hasNewContent();
  }
  _getContentForTemplate() {
    return {
      [SELECTOR_TITLE]: this._getTitle(),
      [SELECTOR_CONTENT]: this._getContent()
    };
  }
  _getContent() {
    return this._resolvePossibleFunction(this._config.content);
  }
};
var initPopover = (event) => {
  const target = event.target.closest(SELECTOR_DATA_TOGGLE9);
  if (!target) return;
  const popover = Popover.getOrCreateInstance(target);
  if (event.type === "click" && popover._getTrigger().split(" ").includes("click")) event.preventDefault();
};
EventHandler.on(document, EVENT_CLICK3, SELECTOR_DATA_TOGGLE9, initPopover);
EventHandler.on(document, EVENT_FOCUSIN3, SELECTOR_DATA_TOGGLE9, initPopover);
EventHandler.on(document, EVENT_MOUSEENTER3, SELECTOR_DATA_TOGGLE9, initPopover);

// node_modules/bootstrap/js/dist/range.js
var NAME17 = "range";
var EVENT_KEY14 = `.bs.range`;
var DATA_API_KEY11 = ".data-api";
var EVENT_CHANGED = `changed${EVENT_KEY14}`;
var EVENT_DOM_CONTENT_LOADED2 = `DOMContentLoaded${EVENT_KEY14}${DATA_API_KEY11}`;
var EVENT_INPUT2 = "input";
var EVENT_CHANGE3 = "change";
var EVENT_RESET = "reset";
var SELECTOR_RANGE = ".form-range";
var SELECTOR_INPUT2 = ".form-range-input";
var CLASS_NAME_BUBBLE = "form-range-bubble";
var CLASS_NAME_TICKS = "form-range-ticks";
var CLASS_NAME_TICK = "form-range-tick";
var CLASS_NAME_TICK_LABEL = "form-range-tick-label";
var PROPERTY_FILL = "--bs-range-fill";
var Default15 = {
  bubble: false,
  formatter: null
};
var DefaultType15 = {
  bubble: "(boolean|null)",
  formatter: "(function|null)"
};
var Range = class extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    if (!this._element) return;
    this._input = SelectorEngine.findOne(SELECTOR_INPUT2, this._element);
    if (!this._input) return;
    this._bubble = null;
    this._bubbleText = null;
    this._ticks = null;
    this._updateHandler = () => this._update();
    this._initialConfig = { ...config };
    this._form = null;
    this._resetTimeouts = /* @__PURE__ */ new Set();
    this._resetHandler = (event) => {
      const timeout = window.setTimeout(() => {
        this._resetTimeouts.delete(timeout);
        if (!event.defaultPrevented) this._update();
      }, 0);
      this._resetTimeouts.add(timeout);
    };
    this._syncBubble();
    this._syncForm();
    this._createTicks();
    this._addEventListeners();
    this._update();
  }
  static get Default() {
    return Default15;
  }
  static get DefaultType() {
    return DefaultType15;
  }
  static get NAME() {
    return NAME17;
  }
  update() {
    if (!this._input) return;
    this._config = this._getConfig(this._initialConfig);
    this._syncBubble();
    this._ticks?.remove();
    this._ticks = null;
    this._createTicks();
    this._syncForm();
    this._update();
  }
  dispose() {
    EventHandler.off(this._input, EVENT_INPUT2, this._updateHandler);
    EventHandler.off(this._input, EVENT_CHANGE3, this._updateHandler);
    EventHandler.off(this._form, EVENT_RESET, this._resetHandler);
    this._resetTimeouts?.forEach((timeout) => clearTimeout(timeout));
    this._bubble?.remove();
    this._ticks?.remove();
    super.dispose();
  }
  _configAfterMerge(config) {
    if (config.bubble === null) config.bubble = true;
    return config;
  }
  _syncBubble() {
    if (this._config.bubble) {
      if (!this._bubble) this._createBubble();
    } else {
      this._bubble?.remove();
      this._bubble = null;
      this._bubbleText = null;
    }
  }
  _syncForm() {
    const { form } = this._input;
    if (form === this._form) return;
    EventHandler.off(this._form, EVENT_RESET, this._resetHandler);
    this._resetTimeouts.forEach((timeout) => clearTimeout(timeout));
    this._resetTimeouts.clear();
    this._form = form;
    EventHandler.on(this._form, EVENT_RESET, this._resetHandler);
  }
  _addEventListeners() {
    EventHandler.on(this._input, EVENT_INPUT2, this._updateHandler);
    EventHandler.on(this._input, EVENT_CHANGE3, this._updateHandler);
  }
  _min() {
    return this._input.min === "" ? 0 : Number.parseFloat(this._input.min);
  }
  _max() {
    return this._input.max === "" ? 100 : Number.parseFloat(this._input.max);
  }
  _value() {
    return Number.parseFloat(this._input.value);
  }
  _ratio() {
    const span = this._max() - this._min();
    return span > 0 ? (this._value() - this._min()) / span : 0;
  }
  _update() {
    this._element.style.setProperty(PROPERTY_FILL, `${this._ratio()}`);
    if (this._bubbleText) this._bubbleText.textContent = this._format(this._value());
    EventHandler.trigger(this._input, EVENT_CHANGED, { value: this._value() });
  }
  _format(value) {
    return typeof this._config.formatter === "function" ? this._config.formatter(value) : String(value);
  }
  _createBubble() {
    this._bubble = document.createElement("div");
    this._bubble.className = `${CLASS_NAME_BUBBLE} tooltip bs-tooltip-top show`;
    this._bubble.setAttribute("aria-hidden", "true");
    const arrow3 = document.createElement("div");
    arrow3.className = "tooltip-arrow";
    this._bubbleText = document.createElement("div");
    this._bubbleText.className = "tooltip-inner";
    this._bubble.append(arrow3, this._bubbleText);
    this._input.insertAdjacentElement("afterend", this._bubble);
  }
  _createTicks() {
    const listId = this._input.getAttribute("list");
    const datalist = listId ? document.getElementById(listId) : null;
    if (!datalist) return;
    const min2 = this._min();
    const span = this._max() - min2 || 1;
    const points = [];
    for (const option of SelectorEngine.find("option", datalist)) {
      const value = Number.parseFloat(option.value);
      if (!Number.isNaN(value)) {
        const ratio = Math.min(Math.max((value - min2) / span, 0), 1);
        points.push({
          ratio,
          label: option.label
        });
      }
    }
    if (points.length === 0) return;
    points.sort((a2, b2) => a2.ratio - b2.ratio);
    this._ticks = document.createElement("div");
    this._ticks.className = CLASS_NAME_TICKS;
    this._ticks.setAttribute("aria-hidden", "true");
    const stops = [
      0,
      ...points.map((point) => point.ratio),
      1
    ];
    this._ticks.style.gridTemplateColumns = stops.slice(1).map((stop, index) => `${stop - stops[index]}fr`).join(" ");
    for (const [index, point] of points.entries()) {
      const tick = document.createElement("span");
      tick.className = CLASS_NAME_TICK;
      tick.style.gridColumnStart = `${index + 2}`;
      if (point.label) {
        const label = document.createElement("span");
        label.className = CLASS_NAME_TICK_LABEL;
        label.textContent = point.label;
        tick.append(label);
      }
      this._ticks.append(tick);
    }
    this._element.append(this._ticks);
  }
};
onDocumentReady(EVENT_DOM_CONTENT_LOADED2, () => {
  for (const element of SelectorEngine.find(SELECTOR_RANGE)) Range.getOrCreateInstance(element);
});

// node_modules/bootstrap/js/dist/scrollspy.js
var NAME18 = "scrollspy";
var EVENT_KEY15 = `.bs.scrollspy`;
var DATA_API_KEY12 = ".data-api";
var EVENT_ACTIVATE = `activate${EVENT_KEY15}`;
var EVENT_CLICK4 = `click${EVENT_KEY15}`;
var EVENT_SCROLL = `scroll${EVENT_KEY15}`;
var EVENT_SCROLLEND = `scrollend${EVENT_KEY15}`;
var EVENT_RESIZE3 = `resize${EVENT_KEY15}`;
var EVENT_LOAD_DATA_API3 = `load${EVENT_KEY15}${DATA_API_KEY12}`;
var CLASS_NAME_MENU_ITEM = "menu-item";
var CLASS_NAME_ACTIVE3 = "active";
var SELECTOR_DATA_SPY = '[data-bs-spy="scroll"]';
var SELECTOR_TARGET_LINKS = "[href]";
var SELECTOR_NAV_LIST_GROUP = ".nav, .list-group";
var SELECTOR_NAV_LINKS = ".nav-link";
var SELECTOR_LINK_ITEMS = `${SELECTOR_NAV_LINKS}, .nav-item > ${SELECTOR_NAV_LINKS}, .list-group-item`;
var SELECTOR_MENU_TOGGLE2 = '[data-bs-toggle="menu"]';
var SCROLL_IDLE_TIMEOUT = 100;
var RESIZE_DEBOUNCE = 100;
var Default16 = {
  rootMargin: null,
  smoothScroll: false,
  target: null,
  threshold: [0],
  topMargin: "12%"
};
var DefaultType16 = {
  rootMargin: "(string|null)",
  smoothScroll: "boolean",
  target: "element",
  threshold: "array",
  topMargin: "string"
};
var ScrollSpy = class extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    this._sections = [];
    this._linkBySection = /* @__PURE__ */ new Map();
    this._sectionByLink = /* @__PURE__ */ new Map();
    this._intersecting = /* @__PURE__ */ new Set();
    this._activeTarget = null;
    this._lastActive = null;
    this._atBottom = false;
    this._rootElement = getComputedStyle(this._element).overflowY === "visible" ? null : this._element;
    this._observer = null;
    this._sentinel = null;
    this._sentinelObserver = null;
    this._pendingNavigation = null;
    this._settleTimeout = null;
    this._settleHandler = null;
    this._scrollIdleHandler = null;
    this._resizeHandler = null;
    this._resizeTimeout = null;
    this.refresh();
  }
  static get Default() {
    return Default16;
  }
  static get DefaultType() {
    return DefaultType16;
  }
  static get NAME() {
    return NAME18;
  }
  refresh() {
    this._initializeTargetsAndObservables();
    this._maybeEnableSmoothScroll();
    this._observer?.disconnect();
    this._intersecting.clear();
    this._observer = this._getNewObserver();
    for (const section of this._sections) this._observer.observe(section);
    this._setUpSentinel();
    this._maybeAddResizeListener();
  }
  dispose() {
    this._observer?.disconnect();
    this._teardownSentinel();
    this._disarmSettle();
    this._removeResizeListener();
    EventHandler.off(this._config.target, EVENT_CLICK4);
    super.dispose();
  }
  _configAfterMerge(config) {
    config.target = getElement(config.target) || document.body;
    if (typeof config.threshold === "string") config.threshold = config.threshold.split(",").map((value) => Number.parseFloat(value));
    return config;
  }
  _getNewObserver() {
    const options = {
      root: this._rootElement,
      threshold: this._config.threshold,
      rootMargin: this._config.rootMargin ?? this._getDerivedRootMargin()
    };
    return new IntersectionObserver((entries) => this._onIntersect(entries), options);
  }
  _onIntersect(entries) {
    for (const entry of entries) if (entry.isIntersecting) this._intersecting.add(entry.target);
    else this._intersecting.delete(entry.target);
    this._computeActive();
  }
  _computeActive() {
    if (!this._element?.isConnected || this._sections.length === 0) return;
    let active = null;
    if (this._atBottom) active = this._sections.at(-1);
    else {
      for (const section of this._sections) if (this._intersecting.has(section)) active = section;
      active ||= this._lastActive ?? this._sections.at(0);
    }
    if (!active) return;
    this._lastActive = active;
    const link = this._linkBySection.get(active);
    if (link) this._process(link);
  }
  _parseTopMargin() {
    const value = String(this._config.topMargin);
    return {
      value: Number.parseFloat(value) || 0,
      unit: value.endsWith("%") ? "%" : "px"
    };
  }
  _getDerivedRootMargin() {
    const { value, unit } = this._parseTopMargin();
    let percent = value;
    if (unit === "px") {
      const rootHeight = this._rootElement ? this._rootElement.clientHeight : document.documentElement.clientHeight || window.innerHeight;
      percent = rootHeight ? value / rootHeight * 100 : 12;
    }
    return `0px 0px -${Math.min(Math.max(100 - percent, 0), 100)}% 0px`;
  }
  _usesPixelMargin() {
    return !this._config.rootMargin && this._parseTopMargin().unit === "px";
  }
  _setUpSentinel() {
    this._teardownSentinel();
    if (this._sections.length === 0) return;
    const sentinel = document.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.style.cssText = "position:relative;width:0;height:0;margin:0;padding:0;border:0;visibility:hidden;";
    this._element.append(sentinel);
    this._sentinel = sentinel;
    this._sentinelObserver = new IntersectionObserver((entries) => this._onSentinel(entries), {
      root: this._rootElement,
      threshold: [0]
    });
    this._sentinelObserver.observe(sentinel);
  }
  _onSentinel(entries) {
    const entry = entries.at(-1);
    this._atBottom = Boolean(entry?.isIntersecting) && this._isOverflowing();
    this._computeActive();
  }
  _isOverflowing() {
    const scroller = this._rootElement || document.scrollingElement || document.documentElement;
    return scroller.scrollHeight > scroller.clientHeight;
  }
  _teardownSentinel() {
    this._sentinelObserver?.disconnect();
    this._sentinelObserver = null;
    this._sentinel?.remove();
    this._sentinel = null;
    this._atBottom = false;
  }
  _maybeAddResizeListener() {
    this._removeResizeListener();
    if (!this._usesPixelMargin()) return;
    this._resizeHandler = () => {
      clearTimeout(this._resizeTimeout);
      this._resizeTimeout = setTimeout(() => this._rebuildObserver(), RESIZE_DEBOUNCE);
    };
    EventHandler.on(window, EVENT_RESIZE3, this._resizeHandler);
  }
  _removeResizeListener() {
    clearTimeout(this._resizeTimeout);
    this._resizeTimeout = null;
    if (this._resizeHandler) {
      EventHandler.off(window, EVENT_RESIZE3, this._resizeHandler);
      this._resizeHandler = null;
    }
  }
  _rebuildObserver() {
    if (!this._observer) return;
    this._observer.disconnect();
    this._intersecting.clear();
    this._observer = this._getNewObserver();
    for (const section of this._sections) this._observer.observe(section);
  }
  _maybeEnableSmoothScroll() {
    if (!this._config.smoothScroll) return;
    EventHandler.off(this._config.target, EVENT_CLICK4);
    EventHandler.on(this._config.target, EVENT_CLICK4, SELECTOR_TARGET_LINKS, (event) => {
      const link = event.target.closest(SELECTOR_TARGET_LINKS);
      const section = link && this._sectionByLink.get(link);
      if (!section || !this._element) return;
      event.preventDefault();
      const root = this._rootElement || window;
      const height = section.offsetTop - this._element.offsetTop;
      const currentTop = this._rootElement ? this._rootElement.scrollTop : window.scrollY ?? window.pageYOffset;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(currentTop - height) <= 2) {
        if (root.scrollTo) root.scrollTo({
          top: height,
          behavior: "auto"
        });
        else root.scrollTop = height;
        this._settleNavigation(link.hash, section);
        return;
      }
      this._pendingNavigation = {
        hash: link.hash,
        section
      };
      this._armSettle();
      if (root.scrollTo) root.scrollTo({
        top: height,
        behavior: "smooth"
      });
      else root.scrollTop = height;
    });
  }
  _armSettle() {
    this._disarmSettle();
    const target = this._getSettleTarget();
    this._settleHandler = () => this._onSettle();
    this._scrollIdleHandler = () => {
      clearTimeout(this._settleTimeout);
      this._settleTimeout = setTimeout(() => this._onSettle(), SCROLL_IDLE_TIMEOUT);
    };
    EventHandler.on(target, EVENT_SCROLLEND, this._settleHandler);
    EventHandler.on(target, EVENT_SCROLL, this._scrollIdleHandler);
  }
  _disarmSettle() {
    clearTimeout(this._settleTimeout);
    this._settleTimeout = null;
    const target = this._getSettleTarget();
    if (this._settleHandler) {
      EventHandler.off(target, EVENT_SCROLLEND, this._settleHandler);
      this._settleHandler = null;
    }
    if (this._scrollIdleHandler) {
      EventHandler.off(target, EVENT_SCROLL, this._scrollIdleHandler);
      this._scrollIdleHandler = null;
    }
  }
  _getSettleTarget() {
    return this._rootElement || document;
  }
  _onSettle() {
    this._disarmSettle();
    if (!this._pendingNavigation) return;
    const { hash, section } = this._pendingNavigation;
    this._settleNavigation(hash, section);
  }
  _settleNavigation(hash, section) {
    this._pendingNavigation = null;
    if (window.history?.replaceState) window.history.replaceState(null, "", hash);
    if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
    section.focus({ preventScroll: true });
  }
  _initializeTargetsAndObservables() {
    this._sections = [];
    this._linkBySection = /* @__PURE__ */ new Map();
    this._sectionByLink = /* @__PURE__ */ new Map();
    const targetLinks = SelectorEngine.find(SELECTOR_TARGET_LINKS, this._config.target);
    const seen = /* @__PURE__ */ new Set();
    for (const anchor of targetLinks) {
      if (!anchor.hash || isDisabled(anchor)) continue;
      const id = decodeFragment2(anchor.hash.slice(1));
      if (!id) continue;
      const section = document.getElementById(id);
      if (!section || !this._element.contains(section) || !isVisible(section)) continue;
      this._sectionByLink.set(anchor, section);
      this._linkBySection.set(section, anchor);
      if (!seen.has(section)) {
        seen.add(section);
        this._sections.push(section);
      }
    }
    this._sections.sort((a2, b2) => a2.getBoundingClientRect().top - b2.getBoundingClientRect().top);
  }
  _process(target) {
    if (this._activeTarget === target) return;
    this._clearActiveClass(this._config.target);
    this._activeTarget = target;
    target.classList.add(CLASS_NAME_ACTIVE3);
    this._activateParents(target);
    EventHandler.trigger(this._element, EVENT_ACTIVATE, { relatedTarget: target });
  }
  _activateParents(target) {
    if (target.classList.contains(CLASS_NAME_MENU_ITEM)) {
      const menuToggle = target.closest(".menu")?.previousElementSibling;
      if (menuToggle?.matches(SELECTOR_MENU_TOGGLE2)) menuToggle.classList.add(CLASS_NAME_ACTIVE3);
      return;
    }
    for (const listGroup of SelectorEngine.parents(target, SELECTOR_NAV_LIST_GROUP)) for (const item of SelectorEngine.prev(listGroup, SELECTOR_LINK_ITEMS)) item.classList.add(CLASS_NAME_ACTIVE3);
  }
  _clearActiveClass(parent) {
    parent.classList.remove(CLASS_NAME_ACTIVE3);
    const activeNodes = SelectorEngine.find(`${SELECTOR_TARGET_LINKS}.${CLASS_NAME_ACTIVE3}`, parent);
    for (const node of activeNodes) node.classList.remove(CLASS_NAME_ACTIVE3);
  }
};
function decodeFragment2(hash) {
  try {
    return decodeURIComponent(hash);
  } catch {
    return hash;
  }
}
EventHandler.on(window, EVENT_LOAD_DATA_API3, () => {
  for (const spy of SelectorEngine.find(SELECTOR_DATA_SPY)) ScrollSpy.getOrCreateInstance(spy);
});

// node_modules/bootstrap/js/dist/tab.js
var NAME19 = "tab";
var EVENT_KEY16 = `.bs.tab`;
var EVENT_HIDE5 = `hide${EVENT_KEY16}`;
var EVENT_HIDDEN5 = `hidden${EVENT_KEY16}`;
var EVENT_SHOW5 = `show${EVENT_KEY16}`;
var EVENT_SHOWN5 = `shown${EVENT_KEY16}`;
var EVENT_CLICK_DATA_API9 = `click${EVENT_KEY16}`;
var EVENT_KEYDOWN4 = `keydown${EVENT_KEY16}`;
var EVENT_LOAD_DATA_API4 = `load${EVENT_KEY16}`;
var ARROW_LEFT_KEY3 = "ArrowLeft";
var ARROW_RIGHT_KEY3 = "ArrowRight";
var ARROW_UP_KEY3 = "ArrowUp";
var ARROW_DOWN_KEY3 = "ArrowDown";
var HOME_KEY3 = "Home";
var END_KEY3 = "End";
var CLASS_NAME_ACTIVE4 = "active";
var CLASS_NAME_SHOW7 = "show";
var SELECTOR_MENU_TOGGLE3 = '[data-bs-toggle="menu"]';
var SELECTOR_MENU4 = ".menu";
var NOT_SELECTOR_MENU_TOGGLE = `:not(${SELECTOR_MENU_TOGGLE3})`;
var SELECTOR_TAB_PANEL = '.list-group, .nav, [role="tablist"]';
var SELECTOR_OUTER = ".nav-item, .list-group-item";
var SELECTOR_INNER2 = `.nav-link${NOT_SELECTOR_MENU_TOGGLE}, .list-group-item${NOT_SELECTOR_MENU_TOGGLE}, [role="tab"]${NOT_SELECTOR_MENU_TOGGLE}`;
var SELECTOR_DATA_TOGGLE10 = '[data-bs-toggle="tab"]';
var SELECTOR_INNER_ELEM = `${SELECTOR_INNER2}, ${SELECTOR_DATA_TOGGLE10}`;
var SELECTOR_DATA_TOGGLE_ACTIVE = `.${CLASS_NAME_ACTIVE4}[data-bs-toggle="tab"]`;
var activationIds = /* @__PURE__ */ new WeakMap();
var Tab = class Tab2 extends BaseComponent {
  constructor(element) {
    super(element);
    this._parent = this._element.closest(SELECTOR_TAB_PANEL);
    if (!this._parent) throw new TypeError(`${this._element.outerHTML} has no valid parent ${SELECTOR_TAB_PANEL}`);
    this._setInitialAttributes(this._parent, this._getChildren());
    EventHandler.on(this._element, EVENT_KEYDOWN4, (event) => this._keydown(event));
  }
  static get NAME() {
    return NAME19;
  }
  async show() {
    const innerElem = this._element;
    if (this._elemIsActive(innerElem)) return;
    const active = this._getActiveElem();
    const hideEvent = active ? EventHandler.trigger(active, EVENT_HIDE5, { relatedTarget: innerElem }) : null;
    if (EventHandler.trigger(innerElem, EVENT_SHOW5, { relatedTarget: active }).defaultPrevented || hideEvent && hideEvent.defaultPrevented) return;
    const activationId = (activationIds.get(this._parent) || 0) + 1;
    activationIds.set(this._parent, activationId);
    this._deactivate(active, innerElem);
    await this._activate(innerElem, active, activationId);
  }
  async _activate(element, relatedElem, activationId) {
    if (!element) return;
    element.classList.add(CLASS_NAME_ACTIVE4);
    if (element.getAttribute("role") !== "tab") {
      element.classList.add(CLASS_NAME_SHOW7);
      return;
    }
    const pane = SelectorEngine.getElementFromSelector(element);
    this._activate(pane);
    const complete = () => {
      if (activationId !== activationIds.get(this._parent) || !this._elemIsActive(element)) return;
      element.removeAttribute("tabindex");
      setAriaAttribute(element, "aria-selected", true);
      this._toggleMenu(element, true);
      EventHandler.trigger(element, EVENT_SHOWN5, { relatedTarget: relatedElem });
    };
    await this._queueCallback(complete, pane ?? element, getTransitionDurationFromElement(pane) > 0);
  }
  async _deactivate(element, relatedElem) {
    if (!element) return;
    element.classList.remove(CLASS_NAME_ACTIVE4);
    element.blur();
    if (element.getAttribute("role") !== "tab") {
      element.classList.remove(CLASS_NAME_SHOW7);
      return;
    }
    this._deactivate(SelectorEngine.getElementFromSelector(element));
    const complete = () => {
      setAriaAttribute(element, "aria-selected", false);
      element.setAttribute("tabindex", "-1");
      this._toggleMenu(element, false);
      EventHandler.trigger(element, EVENT_HIDDEN5, { relatedTarget: relatedElem });
    };
    await this._queueCallback(complete, element, false);
  }
  _keydown(event) {
    if (![
      ARROW_LEFT_KEY3,
      ARROW_RIGHT_KEY3,
      ARROW_UP_KEY3,
      ARROW_DOWN_KEY3,
      HOME_KEY3,
      END_KEY3
    ].includes(event.key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    event.stopPropagation();
    event.preventDefault();
    const children = this._getChildren().filter((element) => !isDisabled(element));
    let nextActiveElement;
    if ([HOME_KEY3, END_KEY3].includes(event.key)) nextActiveElement = event.key === HOME_KEY3 ? children[0] : children.at(-1);
    else {
      const isNext = [ARROW_RIGHT_KEY3, ARROW_DOWN_KEY3].includes(event.key);
      nextActiveElement = getNextActiveElement(children, event.target, isNext, true);
    }
    if (nextActiveElement) {
      nextActiveElement.focus({ preventScroll: true });
      Tab2.getOrCreateInstance(nextActiveElement).show();
    }
  }
  _getChildren() {
    return SelectorEngine.find(SELECTOR_INNER_ELEM, this._parent);
  }
  _getActiveElem() {
    return this._getChildren().find((child) => this._elemIsActive(child)) || null;
  }
  _setInitialAttributes(parent, children) {
    this._setAttributeIfNotExists(parent, "role", "tablist");
    for (const child of children) this._setInitialAttributesOnChild(child);
  }
  _setInitialAttributesOnChild(child) {
    child = this._getInnerElement(child);
    const isActive = this._elemIsActive(child);
    const outerElem = this._getOuterElement(child);
    setAriaAttribute(child, "aria-selected", isActive);
    if (outerElem !== child) this._setAttributeIfNotExists(outerElem, "role", "presentation");
    if (!isActive) child.setAttribute("tabindex", "-1");
    this._setAttributeIfNotExists(child, "role", "tab");
    this._setInitialAttributesOnTargetPanel(child);
  }
  _setInitialAttributesOnTargetPanel(child) {
    const target = SelectorEngine.getElementFromSelector(child);
    if (!target) return;
    this._setAttributeIfNotExists(target, "role", "tabpanel");
    if (child.id) this._setAttributeIfNotExists(target, "aria-labelledby", `${child.id}`);
  }
  _toggleMenu(element, open) {
    const outerElem = this._getOuterElement(element);
    const menuToggle = SelectorEngine.findOne(SELECTOR_MENU_TOGGLE3, outerElem);
    if (!menuToggle) return;
    const menu = SelectorEngine.findOne(SELECTOR_MENU4, outerElem);
    menuToggle.classList.toggle(CLASS_NAME_ACTIVE4, open);
    if (menu) menu.classList.toggle(CLASS_NAME_SHOW7, open);
    setAriaAttribute(menuToggle, "aria-expanded", open);
  }
  _setAttributeIfNotExists(element, attribute, value) {
    if (!element.hasAttribute(attribute)) element.setAttribute(attribute, value);
  }
  _elemIsActive(elem) {
    return elem.classList.contains(CLASS_NAME_ACTIVE4);
  }
  _getInnerElement(elem) {
    return elem.matches(SELECTOR_INNER_ELEM) ? elem : SelectorEngine.findOne(SELECTOR_INNER_ELEM, elem);
  }
  _getOuterElement(elem) {
    return elem.closest(SELECTOR_OUTER) || elem;
  }
};
EventHandler.on(document, EVENT_CLICK_DATA_API9, SELECTOR_DATA_TOGGLE10, function(event) {
  if (["A", "AREA"].includes(this.tagName)) event.preventDefault();
  if (isDisabled(this)) return;
  Tab.getOrCreateInstance(this).show();
});
EventHandler.on(window, EVENT_LOAD_DATA_API4, () => {
  for (const element of SelectorEngine.find(SELECTOR_DATA_TOGGLE_ACTIVE)) Tab.getOrCreateInstance(element);
});
var getTabTriggerFromPane = (pane) => {
  const labelledBy = pane.getAttribute("aria-labelledby");
  if (labelledBy) {
    const byLabel = document.getElementById(labelledBy);
    if (byLabel?.matches(SELECTOR_DATA_TOGGLE10)) return byLabel;
  }
  const { id } = pane;
  if (!id) return null;
  const escapedId = CSS.escape(id);
  return SelectorEngine.findOne(`${SELECTOR_DATA_TOGGLE10}[data-bs-target="#${escapedId}"], ${SELECTOR_DATA_TOGGLE10}[href="#${escapedId}"]`);
};
enableHashTarget(`${EVENT_KEY16}.data-api`, {
  matches: (element) => Boolean(getTabTriggerFromPane(element)),
  getAnchor: getTabTriggerFromPane,
  async open(element, done) {
    const trigger2 = getTabTriggerFromPane(element);
    if (!trigger2) return;
    if (trigger2.classList.contains(CLASS_NAME_ACTIVE4)) {
      done();
      return;
    }
    await Tab.getOrCreateInstance(trigger2).show();
    if (trigger2.classList.contains(CLASS_NAME_ACTIVE4)) done();
  }
});

// node_modules/bootstrap/js/dist/toast.js
var NAME20 = "toast";
var EVENT_KEY17 = `.bs.toast`;
var EVENT_MOUSEOVER = `mouseover${EVENT_KEY17}`;
var EVENT_MOUSEOUT = `mouseout${EVENT_KEY17}`;
var EVENT_FOCUSIN4 = `focusin${EVENT_KEY17}`;
var EVENT_FOCUSOUT2 = `focusout${EVENT_KEY17}`;
var EVENT_HIDE6 = `hide${EVENT_KEY17}`;
var EVENT_HIDDEN6 = `hidden${EVENT_KEY17}`;
var EVENT_SHOW6 = `show${EVENT_KEY17}`;
var EVENT_SHOWN6 = `shown${EVENT_KEY17}`;
var CLASS_NAME_INSTANT2 = "toast-instant";
var CLASS_NAME_SHOW8 = "show";
var DefaultType17 = {
  autohide: "boolean",
  delay: "number"
};
var Default17 = {
  autohide: true,
  delay: 5e3
};
var Toast = class extends BaseComponent {
  constructor(element, config) {
    super(element, config);
    this._timeout = null;
    this._hasMouseInteraction = false;
    this._hasKeyboardInteraction = false;
    this._setListeners();
  }
  static get Default() {
    return Default17;
  }
  static get DefaultType() {
    return DefaultType17;
  }
  static get NAME() {
    return NAME20;
  }
  async show() {
    if (EventHandler.trigger(this._element, EVENT_SHOW6).defaultPrevented) return;
    this._clearTimeout();
    const complete = () => {
      EventHandler.trigger(this._element, EVENT_SHOWN6);
      this._maybeScheduleHide();
    };
    this._element.classList.add(CLASS_NAME_SHOW8);
    await this._queueCallback(complete, this._element, this._isAnimated());
  }
  async hide() {
    if (!this.isShown()) return;
    if (EventHandler.trigger(this._element, EVENT_HIDE6).defaultPrevented) return;
    const complete = () => {
      EventHandler.trigger(this._element, EVENT_HIDDEN6);
    };
    this._element.classList.remove(CLASS_NAME_SHOW8);
    await this._queueCallback(complete, this._element, this._isAnimated());
  }
  dispose() {
    this._clearTimeout();
    if (this.isShown()) this._element.classList.remove(CLASS_NAME_SHOW8);
    super.dispose();
  }
  isShown() {
    return this._element.classList.contains(CLASS_NAME_SHOW8);
  }
  _isAnimated() {
    return !this._element.classList.contains(CLASS_NAME_INSTANT2);
  }
  _maybeScheduleHide() {
    if (!this._config.autohide) return;
    if (this._hasMouseInteraction || this._hasKeyboardInteraction) return;
    this._timeout = setTimeout(() => {
      this.hide();
    }, this._config.delay);
  }
  _onInteraction(event, isInteracting) {
    switch (event.type) {
      case "mouseover":
      case "mouseout":
        this._hasMouseInteraction = isInteracting;
        break;
      case "focusin":
      case "focusout":
        this._hasKeyboardInteraction = isInteracting;
        break;
      default:
        break;
    }
    if (isInteracting) {
      this._clearTimeout();
      return;
    }
    const nextElement = event.relatedTarget;
    if (this._element === nextElement || this._element.contains(nextElement)) return;
    this._maybeScheduleHide();
  }
  _setListeners() {
    EventHandler.on(this._element, EVENT_MOUSEOVER, (event) => this._onInteraction(event, true));
    EventHandler.on(this._element, EVENT_MOUSEOUT, (event) => this._onInteraction(event, false));
    EventHandler.on(this._element, EVENT_FOCUSIN4, (event) => this._onInteraction(event, true));
    EventHandler.on(this._element, EVENT_FOCUSOUT2, (event) => this._onInteraction(event, false));
  }
  _clearTimeout() {
    clearTimeout(this._timeout);
    this._timeout = null;
  }
};
enableDismissTrigger(Toast);

// node_modules/bootstrap/js/dist/toggler.js
var NAME21 = "toggler";
var EVENT_KEY18 = `.bs.toggler`;
var EVENT_TOGGLE = `toggle${EVENT_KEY18}`;
var EVENT_TOGGLED = `toggled${EVENT_KEY18}`;
var EVENT_CLICK5 = "click";
var SELECTOR_DATA_TOGGLE11 = '[data-bs-toggle="toggler"]';
var EVENT_HANDLER_PATTERN = /^on/i;
var DISALLOWED_ATTRIBUTES2 = /* @__PURE__ */ new Set([
  "action",
  "background",
  "data",
  "formaction",
  "href",
  "id",
  "poster",
  "src",
  "srcdoc",
  "srcset",
  "style",
  "xlink:href"
]);
var DefaultType18 = {
  attribute: "string",
  value: "(string|number|boolean|null)"
};
var Default18 = {
  attribute: "class",
  value: null
};
var Toggler = class extends BaseComponent {
  static get Default() {
    return Default18;
  }
  static get DefaultType() {
    return DefaultType18;
  }
  static get NAME() {
    return NAME21;
  }
  toggle() {
    if (EventHandler.trigger(this._element, EVENT_TOGGLE).defaultPrevented) return;
    this._execute();
    EventHandler.trigger(this._element, EVENT_TOGGLED);
  }
  _execute() {
    const { attribute, value } = this._config;
    if (EVENT_HANDLER_PATTERN.test(attribute) || DISALLOWED_ATTRIBUTES2.has(attribute.toLowerCase())) return;
    if (value === null || value === void 0) return;
    if (attribute === "class") {
      this._element.classList.toggle(value);
      return;
    }
    if (this._element.getAttribute(attribute) === String(value)) {
      this._element.removeAttribute(attribute);
      return;
    }
    this._element.setAttribute(attribute, value);
  }
};
eventActionOnPlugin(Toggler, EVENT_CLICK5, SELECTOR_DATA_TOGGLE11, "toggle");

// js/ripple.js
var SELECTOR = [
  'button[class*="btn-"]',
  'a[class*="btn-"]',
  ".btn-check",
  ".nav-link",
  ".page-link",
  ".menu-item",
  ".list-group-item-action",
  "button.chip",
  "a.chip",
  '[data-ripple="true"]'
].join(",");
var EXCLUDED = '[data-ripple="false"], .btn-close, .btn-link, .stretched-link, :disabled, .disabled';
var Ripple = {
  _controller: null,
  /** Start listening. Runs once automatically when the package is imported. */
  start() {
    if (this._controller || typeof document === "undefined") {
      return;
    }
    this._controller = new AbortController();
    document.addEventListener("pointerdown", (event) => {
      const element = event.button === 0 && event.target instanceof Element && event.target.closest(SELECTOR);
      if (element && !element.closest(EXCLUDED)) {
        this.show(element, event.clientX, event.clientY);
      }
    }, { passive: true, signal: this._controller.signal });
  },
  /** Stop listening. */
  stop() {
    this._controller?.abort();
    this._controller = null;
  },
  /** Play one wave on `element`. Without coordinates it starts in the center. */
  show(element, clientX, clientY) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const rect = element.getBoundingClientRect();
    const x2 = clientX === void 0 ? rect.width / 2 : clientX - rect.left;
    const y2 = clientY === void 0 ? rect.height / 2 : clientY - rect.top;
    const isRtl = getComputedStyle(element).direction === "rtl";
    const radius = Math.hypot(Math.max(x2, rect.width - x2), Math.max(y2, rect.height - y2));
    const wave = document.createElement("span");
    wave.className = "ripple";
    wave.setAttribute("aria-hidden", "true");
    wave.style.setProperty("--bs-ripple-x", `${isRtl ? rect.width - x2 : x2}px`);
    wave.style.setProperty("--bs-ripple-y", `${y2}px`);
    wave.style.setProperty("--bs-ripple-size", `${radius * 2}px`);
    const inlinePosition = element.style.position;
    const needsPosition = getComputedStyle(element).position === "static";
    if (needsPosition) {
      element.style.position = "relative";
    }
    const remove = () => {
      wave.remove();
      if (needsPosition && !element.querySelector(":scope > .ripple")) {
        element.style.position = inlinePosition;
      }
    };
    wave.addEventListener("animationend", remove, { once: true });
    wave.addEventListener("animationcancel", remove, { once: true });
    element.append(wave);
  }
};
var ripple_default = Ripple;

// js/materialize.js
ripple_default.start();
export {
  Alert,
  Button,
  Carousel,
  Collapse,
  Combobox,
  Datepicker,
  Dialog,
  Drawer,
  Menu,
  NavOverflow,
  OtpInput,
  Popover,
  Range,
  ripple_default as Ripple,
  ScrollSpy,
  Strength,
  Tab,
  Toast,
  Toggler,
  Tooltip
};
/*! Bundled license information:

bootstrap/js/dist/dom/data.js:
  (*!
  * Bootstrap data.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/dom/event-handler.js:
  (*!
  * Bootstrap event-handler.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/dom/manipulator.js:
  (*!
  * Bootstrap manipulator.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/util/index.js:
bootstrap/js/dist/index.js:
  (*!
  * Bootstrap index.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/util/config.js:
  (*!
  * Bootstrap config.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/base-component.js:
  (*!
  * Bootstrap base-component.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/dom/selector-engine.js:
  (*!
  * Bootstrap selector-engine.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/util/component-functions.js:
  (*!
  * Bootstrap component-functions.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/alert.js:
  (*!
  * Bootstrap alert.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/button.js:
  (*!
  * Bootstrap button.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/carousel.js:
  (*!
  * Bootstrap carousel.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/util/hash-target.js:
  (*!
  * Bootstrap hash-target.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/collapse.js:
  (*!
  * Bootstrap collapse.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/util/floating-ui.js:
  (*!
  * Bootstrap floating-ui.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/menu.js:
  (*!
  * Bootstrap menu.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/combobox.js:
  (*!
  * Bootstrap combobox.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

vanilla-calendar-pro/index.mjs:
  (*! name: vanilla-calendar-pro v3.4.3 | url: https://github.com/uvarov-frontend/vanilla-calendar-pro *)

bootstrap/js/dist/datepicker.js:
  (*!
  * Bootstrap datepicker.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/util/scroll-lock.js:
  (*!
  * Bootstrap scroll-lock.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/dialog-base.js:
  (*!
  * Bootstrap dialog-base.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/dialog.js:
  (*!
  * Bootstrap dialog.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/util/sanitizer.js:
  (*!
  * Bootstrap sanitizer.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/nav-overflow.js:
  (*!
  * Bootstrap nav-overflow.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/util/swipe.js:
  (*!
  * Bootstrap swipe.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/drawer.js:
  (*!
  * Bootstrap drawer.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/strength.js:
  (*!
  * Bootstrap strength.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/otp-input.js:
  (*!
  * Bootstrap otp-input.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/util/template-factory.js:
  (*!
  * Bootstrap template-factory.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/tooltip.js:
  (*!
  * Bootstrap tooltip.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/popover.js:
  (*!
  * Bootstrap popover.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/range.js:
  (*!
  * Bootstrap range.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/scrollspy.js:
  (*!
  * Bootstrap scrollspy.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/tab.js:
  (*!
  * Bootstrap tab.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/toast.js:
  (*!
  * Bootstrap toast.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)

bootstrap/js/dist/toggler.js:
  (*!
  * Bootstrap toggler.js v6.0.0-alpha.2 (https://getbootstrap.com/)
  * Copyright 2011-2026 The Bootstrap Authors (https://github.com/twbs/bootstrap/graphs/contributors)
  * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
  *)
*/
