/* ConectaMás · main.js
   Landing + Sprint 2: rutas por hash, autenticación de ejemplo, Explorar mapa,
   Panel de negocios, Contáctanos, accesibilidad y modo oscuro. Sin frameworks. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

/* ---------- Datos de ejemplo ---------- */
const HOBBIES = [
  "Deportes",
  "Arte",
  "Música",
  "Gastronomía",
  "Tecnología",
  "Videojuegos",
  "Coleccionismo",
];
const HOBBY_LABEL = { Arte: "Arte y manualidades" };
const hobbyLabel = (h) => HOBBY_LABEL[h] || h;
const PIN_COLOR = {
  Deportes: "blue",
  Arte: "red",
  Música: "yellow",
  Gastronomía: "green",
  Tecnología: "blue",
  Videojuegos: "red",
  Coleccionismo: "green",
};
const DISTRICTS = {
  Miraflores: 1.2,
  Barranco: 0.9,
  "San Borja": 1,
  Surco: 1.3,
  "San Isidro": 0.8,
  "Jesús María": 0.7,
  "Pueblo Libre": 0.6,
};
const INTEREST = {
  Deportes: 900,
  Arte: 420,
  Música: 560,
  Gastronomía: 610,
  Tecnología: 480,
  Videojuegos: 530,
  Coleccionismo: 240,
};

// t: título, h: hobby, d: distrito, n: nivel, w: horario, cap: cupos, g: van, o: organizador, p: punto exacto, km: distancia, x/y: posición en el mapa (%)
const ACTIVITIES = [
  {
    id: 1,
    t: "Futsal 6v6 · Campo San Borja",
    h: "Deportes",
    d: "San Borja",
    n: "Intermedio",
    w: "Hoy 7:00 pm",
    cap: 12,
    g: 8,
    o: "Club Futsal Lima",
    p: "Campo San Borja, Av. Aviación",
    km: 3.2,
    x: 62,
    y: 46,
  },
  {
    id: 2,
    t: "Clase de guitarra",
    h: "Música",
    d: "Barranco",
    n: "Principiante",
    w: "Mañana 6:00 pm",
    cap: 10,
    g: 6,
    o: "Roly L.",
    p: "Casa Cultural de Barranco",
    km: 4.5,
    x: 40,
    y: 72,
  },
  {
    id: 3,
    t: "Torneo de ajedrez",
    h: "Deportes",
    d: "Miraflores",
    n: "Avanzado",
    w: "Sáb 4:00 pm",
    cap: 16,
    g: 11,
    o: "Ajedrez Lima",
    p: "Parque Kennedy",
    km: 1,
    x: 30,
    y: 36,
  },
  {
    id: 4,
    t: "Taller de acuarela",
    h: "Arte",
    d: "Surco",
    n: "Principiante",
    w: "Sáb 10:00 am",
    cap: 15,
    g: 9,
    o: "Estudio Color",
    p: "Estudio Color, Av. Caminos del Inca",
    km: 6.8,
    x: 76,
    y: 74,
  },
  {
    id: 5,
    t: "Cocina criolla: ceviche",
    h: "Gastronomía",
    d: "Miraflores",
    n: "Principiante",
    w: "Dom 12:00 pm",
    cap: 8,
    g: 8,
    o: "Sabores del Perú",
    p: "Cocina Escuela Miraflores",
    km: 1.4,
    x: 20,
    y: 56,
  },
  {
    id: 6,
    t: "Meetup de programación web",
    h: "Tecnología",
    d: "San Isidro",
    n: "Intermedio",
    w: "Jue 7:30 pm",
    cap: 30,
    g: 18,
    o: "Lima Devs",
    p: "Coworking San Isidro",
    km: 2.1,
    x: 48,
    y: 22,
  },
  {
    id: 7,
    t: "Noche de Smash Bros",
    h: "Videojuegos",
    d: "Jesús María",
    n: "Intermedio",
    w: "Vie 8:00 pm",
    cap: 16,
    g: 10,
    o: "Gamers Lima",
    p: "Gaming Hub Jesús María",
    km: 3.9,
    x: 82,
    y: 26,
  },
  {
    id: 8,
    t: "Intercambio de figuras",
    h: "Coleccionismo",
    d: "Pueblo Libre",
    n: "Principiante",
    w: "Dom 11:00 am",
    cap: 20,
    g: 12,
    o: "Fabio P.",
    p: "Plaza Bolívar",
    km: 5.3,
    x: 14,
    y: 20,
  },
];
const PROMOS = [
  {
    t: "2x1 en clase de prueba",
    h: "Música",
    d: "Barranco",
    on: true,
    date: "",
  },
  { t: "Taller de acuarela -20%", h: "Arte", d: "Surco", on: true, date: "" },
  {
    t: "Pack para coleccionistas",
    h: "Coleccionismo",
    d: "Pueblo Libre",
    on: false,
    date: "",
  },
];
const REVIEWS = [
  {
    n: "Lucía M.",
    s: 5,
    t: "Excelente clase, el instructor explica muy bien.",
    r: "",
  },
  {
    n: "Carlos P.",
    s: 4,
    t: "Buen ambiente y buena atención. Volveré.",
    r: "",
  },
];

/* ---------- Utilidades ---------- */
const store = {
  get: (k) => {
    try {
      return JSON.parse(sessionStorage.getItem(k));
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      sessionStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* sin almacenamiento */
    }
  },
  del: (k) => {
    try {
      sessionStorage.removeItem(k);
    } catch {
      /* sin almacenamiento */
    }
  },
};
const session = { user: store.get("cm_user") };

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-show"), 3400);
}

function setError(input, errorEl, message) {
  const field = input.closest(".field");
  field.classList.toggle("has-error", Boolean(message));
  errorEl.textContent = message || "";
  input.setAttribute("aria-invalid", message ? "true" : "false");
  if (message) input.setAttribute("aria-describedby", errorEl.id);
  return !message;
}

function closeOnBackdrop(dialog) {
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    const inside =
      e.clientX >= r.left &&
      e.clientX <= r.right &&
      e.clientY >= r.top &&
      e.clientY <= r.bottom;
    if (!inside) dialog.close();
  });
}

function requireAuth(msg) {
  if (session.user) return true;
  toast(msg);
  openAuth("login");
  return false;
}

const go = (hash) => {
  location.hash = hash;
};
const fillSelect = (sel, items, first) => {
  sel.innerHTML =
    (first ? `<option value="">${first}</option>` : "") +
    items
      .map((i) => `<option value="${esc(i)}">${esc(hobbyLabel(i))}</option>`)
      .join("");
};

document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initRouter();
  initActiveNav();
  initA11y();
  initHobbyChips();
  initCommunityJoin();
  initMapTabs();
  initFaq();
  initAuth();
  initContactForm();
  initExplorer();
  initPanel();
  initLegal();
  initPasswordToggles();
  $$("dialog.modal").forEach(closeOnBackdrop);
});

/* ---------- Menú móvil ---------- */
function initMobileMenu() {
  const btn = $("#hamburger");
  const menu = $("#menu");
  if (!btn || !menu) return;
  const setOpen = (open) => {
    menu.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    btn.firstElementChild.className = open
      ? "fa-solid fa-xmark"
      : "fa-solid fa-bars";
  };
  btn.addEventListener("click", () =>
    setOpen(!menu.classList.contains("is-open")),
  );
  $$("a, button.menu__login", menu).forEach((el) =>
    el.addEventListener("click", () => setOpen(false)),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

/* ---------- Rutas: landing, #explorar y #panel ---------- */
function initRouter() {
  const VIEWS = { "#explorar": "explorar", "#panel": "panel" };
  const titles = {
    landing: "ConectaMás | Encuentra a tu gente. Vive tu hobby.",
    explorar: "Explorar mapa | ConectaMás",
    panel: "Panel de negocios | ConectaMás",
  };

  const route = (first) => {
    const hash = location.hash;
    const view = VIEWS[hash] || "landing";
    ["landing", "explorar", "panel"].forEach((id) => {
      $("#" + id).hidden = id !== view;
    });
    document.title = titles[view];

    $$("a.menu__link").forEach((l) => {
      if (view === "landing") return; // lo maneja el observer
      const on =
        (view === "explorar" && l.getAttribute("href") === "#mapa") ||
        (view === "panel" && l.getAttribute("href") === "#negocios");
      l.classList.toggle("is-active", on);
      on
        ? l.setAttribute("aria-current", "true")
        : l.removeAttribute("aria-current");
    });

    if (view === "landing" && hash.length > 1) {
      let target = null;
      try {
        target = $(hash);
      } catch {
        /* hash no válido */
      }
      if (target) target.scrollIntoView();
    } else if (!first) {
      window.scrollTo(0, 0);
    }
    if (!first && (view !== "landing" || hash.length <= 1))
      $("#" + view).focus({ preventScroll: true });
  };

  window.addEventListener("hashchange", () => route(false));
  route(true);

  $("#skipLink").addEventListener("click", (e) => {
    e.preventDefault();
    const main = $("main:not([hidden])");
    main.focus();
    main.scrollIntoView();
  });
}

function initActiveNav() {
  const links = $$("a.menu__link");
  const sections = links
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);
  if (!("IntersectionObserver" in window) || !sections.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || $("#landing").hidden) return;
        links.forEach((l) => {
          const active = l.getAttribute("href") === "#" + entry.target.id;
          l.classList.toggle("is-active", active);
          active
            ? l.setAttribute("aria-current", "true")
            : l.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-40% 0px -55% 0px" },
  );
  sections.forEach((s) => observer.observe(s));
}

/* ---------- Accesibilidad y modo oscuro (US45) ---------- */
function initA11y() {
  const ZOOMS = [1, 1.1, 1.25, 1.4];
  let p = { zoom: 1, dark: false, hc: false };
  try {
    p = { ...p, ...JSON.parse(localStorage.getItem("cm_prefs")) };
  } catch {
    /* sin preferencias */
  }

  const apply = () => {
    document.documentElement.dataset.theme = p.dark ? "dark" : "light";
    document.documentElement.classList.toggle("hc", p.hc);
    document.body.style.zoom = p.zoom === 1 ? "" : p.zoom;
    $('[data-a11y="dark"]').setAttribute("aria-pressed", String(p.dark));
    $('[data-a11y="hc"]').setAttribute("aria-pressed", String(p.hc));
    try {
      localStorage.setItem("cm_prefs", JSON.stringify(p));
    } catch {
      /* sin almacenamiento */
    }
  };

  const btn = $("#a11yBtn");
  const panel = $("#a11yPanel");
  btn.addEventListener("click", () => {
    const open = panel.hidden;
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      panel.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      btn.focus();
    }
  });

  $$("[data-a11y]").forEach((b) =>
    b.addEventListener("click", () => {
      const a = b.dataset.a11y;
      const i = ZOOMS.indexOf(p.zoom);
      if (a === "bigger") p.zoom = ZOOMS[Math.min(i + 1, ZOOMS.length - 1)];
      if (a === "smaller") p.zoom = ZOOMS[Math.max(i - 1, 0)];
      if (a === "dark") p.dark = !p.dark;
      if (a === "hc") p.hc = !p.hc;
      if (a === "reset") p = { zoom: 1, dark: false, hc: false };
      apply();
    }),
  );
  apply();
}

/* ---------- Hobbies y comunidades ---------- */
function initHobbyChips() {
  const chips = $$("#hobbyChips .chip");
  const cards = $$("#communityGrid .community");
  const result = $("#chipResult");
  if (!chips.length) return;

  const select = (chip) => {
    chips.forEach((c) => {
      const on = c === chip;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", String(on));
    });
    const hobby = chip.dataset.hobby;
    let matches = 0;
    cards.forEach((card) => {
      const match = card.dataset.hobby === hobby;
      card.hidden = false;
      card.classList.toggle("is-match", match);
      card.style.order = match ? 0 : 1;
      if (match) matches++;
    });
    const name = chip.textContent.trim();
    result.textContent = matches
      ? `${matches} comunidad${matches > 1 ? "es" : ""} de ${name} primero. Abajo, más comunidades por hobby.`
      : `Pronto habrá comunidades de ${name} cerca de ti.`;
  };
  chips.forEach((chip) => chip.addEventListener("click", () => select(chip)));
  select(chips[0]);
}

function initCommunityJoin() {
  $$("[data-join]").forEach((b) =>
    b.addEventListener("click", () => {
      if (!requireAuth("Inicia sesión para unirte a una comunidad.")) return;
      const on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(on));
      b.textContent = on ? "Miembro ✓" : "Unirme";
      toast(
        on ? `Te uniste a ${b.dataset.join}.` : `Saliste de ${b.dataset.join}.`,
      );
    }),
  );
}

function initMapTabs() {
  const gmap = $("#gmap");
  const tabs = $$(".map-embed__tabs .chip");
  tabs.forEach((btn) =>
    btn.addEventListener("click", () => {
      tabs.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      gmap.src =
        "https://www.google.com/maps?q=" +
        encodeURIComponent(btn.dataset.place) +
        "&output=embed";
    }),
  );
}

function initFaq() {
  $$(".faq__q").forEach((btn) =>
    btn.addEventListener("click", () => {
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    }),
  );
}

function initPasswordToggles() {
  $$("input[type=password]").forEach((input) => {
    const wrap = document.createElement("div");
    wrap.className = "pw";
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pw__btn";
    b.setAttribute("aria-label", "Mostrar contraseña");
    b.innerHTML = '<i class="fa-solid fa-eye" aria-hidden="true"></i>';
    b.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      b.setAttribute(
        "aria-label",
        show ? "Ocultar contraseña" : "Mostrar contraseña",
      );
      b.firstElementChild.className = show
        ? "fa-solid fa-eye-slash"
        : "fa-solid fa-eye";
    });
    wrap.appendChild(b);
  });
}

/* ---------- Autenticación de ejemplo (US01, US02, US03, US31) ---------- */
let openAuth = () => {};

function initAuth() {
  const modal = $("#authModal");
  const steps = $$("[data-step]", modal);
  const titles = {
    login: "Iniciar sesión",
    forgot: "Recupera tu contraseña",
    signup: "Crea tu cuenta",
    verify: "Verifica tu cuenta",
    hobbies: "Elige tus hobbies",
    done: "¡Bienvenido!",
  };
  let pending = null;
  const picked = new Set();

  const show = (name) => {
    steps.forEach((s) => (s.hidden = s.dataset.step !== name));
    $("#authTitle").textContent = titles[name];
    const f = $(`[data-step="${name}"]`, modal);
    (
      f.querySelector(
        "input:not([type=radio]):not([type=checkbox]), .chip, button.btn",
      ) || $("#authTitle")
    ).focus();
  };

  openAuth = (name = "login", type) => {
    if (!modal.open) modal.showModal();
    if (type) {
      const r = $(`input[name="accType"][value="${type}"]`);
      if (r) r.checked = true;
    }
    show(name);
  };

  const setUser = (u) => {
    session.user = u;
    u ? store.set("cm_user", u) : store.del("cm_user");
    $$("[data-open-login]").forEach(
      (b) => (b.textContent = u ? "Cerrar sesión" : "Iniciar sesión"),
    );
    $("#signupBtn").textContent = u ? "Mi cuenta" : "Crear cuenta";
  };
  setUser(session.user);

  document.addEventListener("click", (e) => {
    const login = e.target.closest("[data-open-login]");
    if (login) {
      if (session.user) {
        setUser(null);
        toast("Cerraste sesión.");
        return;
      }
      openAuth("login");
      return;
    }
    const signup = e.target.closest("[data-open-signup]");
    if (signup) {
      if (session.user) {
        go(session.user.type === "persona" ? "#explorar" : "#panel");
        return;
      }
      openAuth("signup", signup.dataset.type || "persona");
    }
  });

  $("#authClose").addEventListener("click", () => modal.close());
  $$("[data-goto]", modal).forEach((b) =>
    b.addEventListener("click", () => show(b.dataset.goto)),
  );

  // Iniciar sesión
  $('[data-step="login"]').addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#lEmail"),
      pass = $("#lPass");
    const ok = [
      setError(
        email,
        $("#lEmailErr"),
        !EMAIL_RE.test(email.value.trim())
          ? "Ingresa un correo válido, por ejemplo nombre@correo.com."
          : "",
      ),
      setError(
        pass,
        $("#lPassErr"),
        pass.value.length < 8 ? "Usa al menos 8 caracteres." : "",
      ),
    ].every(Boolean);
    if (!ok) return;
    const prev = store.get("cm_user");
    const mail = email.value.trim();
    setUser(
      prev && prev.email === mail
        ? prev
        : {
            name: mail.split("@")[0],
            email: mail,
            type: "persona",
            hobbies: [],
          },
    );
    e.target.reset();
    modal.close();
    toast("Sesión iniciada.");
  });

  // Recuperar contraseña
  $('[data-step="forgot"]').addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#fgEmail");
    const ok = setError(
      email,
      $("#fgEmailErr"),
      !EMAIL_RE.test(email.value.trim()) ? "Ingresa un correo válido." : "",
    );
    $("#fgOk").hidden = !ok;
  });

  // Crear cuenta
  $('[data-step="signup"]').addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#sName"),
      email = $("#sEmail"),
      pass = $("#sPass"),
      pass2 = $("#sPass2"),
      terms = $("#sTerms");
    const ok = [
      setError(
        name,
        $("#sNameErr"),
        name.value.trim().length < 3 ? "Escribe tu nombre completo." : "",
      ),
      setError(
        email,
        $("#sEmailErr"),
        !EMAIL_RE.test(email.value.trim())
          ? "Ingresa un correo válido, por ejemplo nombre@correo.com."
          : "",
      ),
      setError(
        pass,
        $("#sPassErr"),
        pass.value.length < 8 ? "Usa al menos 8 caracteres." : "",
      ),
      setError(
        pass2,
        $("#sPass2Err"),
        pass2.value !== pass.value || !pass2.value
          ? "Las contraseñas no coinciden."
          : "",
      ),
      setError(
        terms,
        $("#sTermsErr"),
        !terms.checked ? "Debes aceptar los términos para continuar." : "",
      ),
    ].every(Boolean);
    if (!ok) return;
    pending = {
      name: name.value.trim(),
      email: email.value.trim(),
      type: $('input[name="accType"]:checked').value,
    };
    $("#vMail").textContent = pending.email;
    e.target.reset();
    show("verify");
  });

  $("[data-google]", $('[data-step="login"]')).addEventListener(
    "click",
    googleFlow,
  );
  $("[data-google]", $('[data-step="signup"]')).addEventListener(
    "click",
    googleFlow,
  );
  function googleFlow() {
    pending = {
      name: "Usuario Google",
      email: "usuario@gmail.com",
      type: "persona",
    };
    show("hobbies");
  }

  // Verificar código (US31)
  $('[data-step="verify"]').addEventListener("submit", (e) => {
    e.preventDefault();
    const code = $("#vCode");
    if (
      !setError(
        code,
        $("#vCodeErr"),
        !/^\d{6}$/.test(code.value.trim())
          ? "Escribe el código de 6 dígitos."
          : "",
      )
    )
      return;
    e.target.reset();
    show("hobbies");
  });
  $("#vResend").addEventListener("click", () =>
    toast("Te enviamos un nuevo código."),
  );

  // Elegir hobbies, mínimo 3 (US03)
  const picks = $("#picks");
  picks.innerHTML = HOBBIES.map(
    (h) =>
      `<button type="button" class="chip" data-h="${h}" aria-pressed="false">${hobbyLabel(h)}</button>`,
  ).join("");
  picks.addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    const on = !picked.has(c.dataset.h);
    on ? picked.add(c.dataset.h) : picked.delete(c.dataset.h);
    c.classList.toggle("is-active", on);
    c.setAttribute("aria-pressed", String(on));
  });
  $('[data-step="hobbies"]').addEventListener("submit", (e) => {
    e.preventDefault();
    if (
      !setError(
        $("#hobField"),
        $("#hobErr"),
        picked.size < 3 ? "Elige al menos 3 hobbies." : "",
      )
    )
      return;
    setUser({ ...pending, hobbies: [...picked] });
    $("#doneMsg").textContent =
      `¡Bienvenido/a, ${session.user.name.split(" ")[0]}!`;
    $("#doneGo").textContent =
      session.user.type === "persona"
        ? "Ver actividades cerca de mí"
        : "Ir a mi panel";
    show("done");
  });
  $("#doneGo").addEventListener("click", () => {
    modal.close();
    go(session.user.type === "persona" ? "#explorar" : "#panel");
  });
}

/* ---------- Contáctanos (US49) ---------- */
function initContactForm() {
  const form = $("#contactForm");
  const ok = $("#contactOk");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cName"),
      email = $("#cEmail"),
      msg = $("#cMsg");
    const results = [
      setError(
        name,
        $("#cNameErr"),
        name.value.trim().length < 2 ? "Cuéntanos cómo te llamas." : "",
      ),
      setError(
        email,
        $("#cEmailErr"),
        !EMAIL_RE.test(email.value.trim())
          ? "Ingresa un correo válido, por ejemplo nombre@correo.com."
          : "",
      ),
      setError(
        msg,
        $("#cMsgErr"),
        msg.value.trim().length < 10
          ? "Escribe un mensaje de al menos 10 caracteres."
          : "",
      ),
    ];
    ok.hidden = !results.every(Boolean);
    if (!ok.hidden) form.reset();
  });
}

/* ---------- Explorar mapa (US07–US12, US33, US39) ---------- */
function initExplorer() {
  const F = { q: "", hobby: "", district: "", level: "", km: 0 };
  const joined = new Set(store.get("cm_joined") || []);
  const acts = ACTIVITIES.slice();
  let selected = null;

  const chipsBox = $("#fHobby");
  chipsBox.innerHTML = ["", ...HOBBIES]
    .map(
      (h) =>
        `<button type="button" class="chip chip--sm${h ? "" : " is-active"}" data-h="${h}" aria-pressed="${!h}">${h ? hobbyLabel(h) : "Todos"}</button>`,
    )
    .join("");
  fillSelect($("#fDistrict"), Object.keys(DISTRICTS), "Todos los distritos");
  fillSelect($("#aHobby"), HOBBIES);
  fillSelect($("#aDistrict"), Object.keys(DISTRICTS));

  const matches = (a) =>
    (!F.q ||
      (a.t + " " + a.h + " " + a.d + " " + a.o)
        .toLowerCase()
        .includes(F.q.toLowerCase())) &&
    (!F.hobby || a.h === F.hobby) &&
    (!F.district || a.d === F.district) &&
    (!F.level || a.n === F.level) &&
    (!F.km || a.km <= F.km);

  const going = (a) => a.g + (joined.has(a.id) && a.g < a.cap ? 1 : 0);
  const spots = (a) => a.cap - going(a);

  function render() {
    const list = acts.filter(matches);
    if (selected && !list.some((a) => a.id === selected)) selected = null;

    // chips de filtros activos, removibles
    const tags = [];
    if (F.hobby) tags.push(["hobby", hobbyLabel(F.hobby)]);
    if (F.district) tags.push(["district", F.district]);
    if (F.level) tags.push(["level", F.level]);
    if (F.km) tags.push(["km", F.km + " km"]);
    $("#activeFilters").innerHTML = tags
      .map(
        ([k, l]) =>
          `<button type="button" class="tag" data-k="${k}" aria-label="Quitar filtro ${esc(l)}">${esc(l)} <i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`,
      )
      .join("");

    $("#exCount").textContent = list.length
      ? `${list.length} actividad${list.length > 1 ? "es" : ""} que coinciden`
      : "Sin resultados";

    // pines
    $$(".pin", $("#exMap")).forEach((p) => p.remove());
    list.forEach((a) => {
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = `pin pin--${PIN_COLOR[a.h]}${a.id === selected ? " is-active" : ""}`;
      pin.style.top = a.y + "%";
      pin.style.left = a.x + "%";
      pin.dataset.id = a.id;
      pin.setAttribute("aria-label", `${a.t}, ${a.d}`);
      $("#exMap").appendChild(pin);
    });

    // lista
    $("#exList").innerHTML = list.length
      ? list
          .map(
            (a) =>
              `<button type="button" class="act${a.id === selected ? " is-selected" : ""}" data-id="${a.id}"><strong>${esc(a.t)}</strong><small>${esc(hobbyLabel(a.h))} · ${esc(a.n)} · ${a.km} km</small><small>${esc(a.w)} · ${spots(a) > 0 ? spots(a) + " cupos" : "Lista de espera"}</small></button>`,
          )
          .join("")
      : `<div class="card empty"><p>No encontramos actividades con esos filtros.</p><button type="button" class="btn btn--outline btn--sm" data-act="widen">Ampliar la búsqueda</button><button type="button" class="btn btn--primary btn--sm" data-act="create">Crear mi propia actividad</button></div>`;

    renderDetail(acts.find((a) => a.id === selected));
  }

  function renderDetail(a) {
    const box = $("#exDetail");
    if (!a) {
      box.innerHTML =
        '<p class="muted small">Selecciona un marcador o una actividad para ver su detalle.</p>';
      return;
    }
    const j = joined.has(a.id);
    const free = spots(a) > 0;
    const state = j
      ? a.g < a.cap
        ? "Confirmado"
        : "En lista de espera"
      : free
        ? "Cupos disponibles"
        : "Lista de espera";
    box.innerHTML = `
      <h3>${esc(a.t)}</h3>
      <p><span class="status${(j && a.g < a.cap) || free ? "" : " status--wait"}">${state}</span></p>
      <dl>
        <dt>Hobby</dt><dd>${esc(hobbyLabel(a.h))}</dd>
        <dt>Nivel</dt><dd>${esc(a.n)}</dd>
        <dt>Horario</dt><dd>${esc(a.w)}</dd>
        <dt>Cupos</dt><dd>${going(a)}/${a.cap} van</dd>
        <dt>Organiza</dt><dd>${esc(a.o)}</dd>
        <dt>Lugar</dt><dd>${j ? esc(a.p) : "Zona aproximada: " + esc(a.d) + ". La ubicación exacta se muestra al unirte."}</dd>
      </dl>
      <div class="detail__actions">
        <button type="button" class="btn ${j ? "btn--outline" : "btn--primary"} btn--sm" data-act="join">${j ? "Cancelar participación" : free ? "Unirme" : "Unirme a la lista de espera"}</button>
        <button type="button" class="btn btn--outline btn--sm" data-act="report">Reportar</button>
      </div>`;
  }

  const select = (id) => {
    selected = id;
    render();
  };

  $("#exMap").addEventListener("click", (e) => {
    const p = e.target.closest(".pin");
    if (p) {
      select(+p.dataset.id);
      $(`.pin[data-id="${p.dataset.id}"]`)?.focus();
    }
  });
  $("#exList").addEventListener("click", (e) => {
    const b = e.target.closest(".act");
    if (b) return select(+b.dataset.id);
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "widen") resetFilters();
    if (act === "create") openCreate();
  });

  $("#exDetail").addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    const a = acts.find((x) => x.id === selected);
    if (!act || !a) return;
    if (act === "report") {
      toast("Reporte enviado. El equipo lo revisará.");
      return;
    }
    if (!requireAuth("Inicia sesión para unirte a una actividad.")) return;
    if (joined.has(a.id)) {
      joined.delete(a.id);
      toast("Cancelaste tu participación.");
    } else {
      joined.add(a.id);
      toast(
        a.g < a.cap
          ? "¡Listo! Estás confirmado."
          : "Estás en la lista de espera.",
      );
    }
    store.set("cm_joined", [...joined]);
    render();
  });

  // filtros
  chipsBox.addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    F.hobby = c.dataset.h;
    $$(".chip", chipsBox).forEach((x) => {
      const on = x === c;
      x.classList.toggle("is-active", on);
      x.setAttribute("aria-pressed", String(on));
    });
    render();
  });
  $("#fQ").addEventListener("input", (e) => {
    F.q = e.target.value.trim();
    render();
  });
  $("#fDistrict").addEventListener("change", (e) => {
    F.district = e.target.value;
    render();
  });
  $("#fLevel").addEventListener("change", (e) => {
    F.level = e.target.value;
    render();
  });
  $("#fKm").addEventListener("change", (e) => {
    F.km = +e.target.value;
    render();
  });
  $("#activeFilters").addEventListener("click", (e) => {
    const k = e.target.closest(".tag")?.dataset.k;
    if (!k) return;
    if (k === "hobby") {
      $('#fHobby .chip[data-h=""]').click();
      return;
    }
    const map = { district: "#fDistrict", level: "#fLevel", km: "#fKm" };
    F[k] = k === "km" ? 0 : "";
    $(map[k]).value = k === "km" ? "0" : "";
    render();
  });
  function resetFilters() {
    Object.assign(F, { q: "", hobby: "", district: "", level: "", km: 0 });
    $("#fQ").value = "";
    $("#fDistrict").value = "";
    $("#fLevel").value = "";
    $("#fKm").value = "0";
    $$(".chip", chipsBox).forEach((x, i) => {
      x.classList.toggle("is-active", i === 0);
      x.setAttribute("aria-pressed", String(i === 0));
    });
    render();
  }
  $("#fReset").addEventListener("click", resetFilters);

  // crear actividad (US11)
  const modal = $("#activityModal");
  const form = $("#activityForm");
  function openCreate() {
    if (!requireAuth("Inicia sesión para crear una actividad.")) return;
    modal.showModal();
    $("#aTitle").focus();
  }
  $("#newActivity").addEventListener("click", openCreate);
  $("#actClose").addEventListener("click", () => modal.close());
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const t = $("#aTitle"),
      p = $("#aPlace"),
      w = $("#aWhen"),
      c = $("#aCap");
    const cap = +c.value;
    const ok = [
      setError(
        t,
        $("#aTitleErr"),
        t.value.trim().length < 4
          ? "Escribe un título de al menos 4 caracteres."
          : "",
      ),
      setError(
        p,
        $("#aPlaceErr"),
        p.value.trim().length < 3 ? "Indica el lugar de encuentro." : "",
      ),
      setError(
        w,
        $("#aWhenErr"),
        !w.value || new Date(w.value) < new Date()
          ? "Elige una fecha y hora futuras."
          : "",
      ),
      setError(
        c,
        $("#aCapErr"),
        !(cap >= 2 && cap <= 100) ? "Los cupos deben estar entre 2 y 100." : "",
      ),
    ].every(Boolean);
    if (!ok) return;
    const a = {
      id: Date.now(),
      t: t.value.trim(),
      h: $("#aHobby").value,
      d: $("#aDistrict").value,
      n: $("#aLevel").value,
      w: new Date(w.value).toLocaleString("es-PE", {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
      cap,
      g: 0,
      o: session.user.name,
      p: p.value.trim(),
      km: 1,
      x: 12 + Math.round(Math.random() * 72),
      y: 14 + Math.round(Math.random() * 66),
    };
    acts.unshift(a);
    joined.add(a.id);
    store.set("cm_joined", [...joined]);
    form.reset();
    modal.close();
    resetFilters();
    select(a.id);
    toast("Tu actividad fue publicada.");
  });

  render();
}

/* ---------- Panel de negocios (US19, US23, US24, US30, US41, US42) ---------- */
function initPanel() {
  const reach = (h, d) => Math.round((INTEREST[h] * DISTRICTS[d]) / 10) * 10;
  const promos = PROMOS.slice();
  const reviews = REVIEWS.map((r) => ({ ...r }));
  const hobby = $("#pHobby"),
    district = $("#pDistrict"),
    date = $("#pDate");

  fillSelect(hobby, HOBBIES);
  fillSelect(district, Object.keys(DISTRICTS));
  date.min = new Date().toISOString().slice(0, 10);

  function renderPromos() {
    $("#promoList").innerHTML = promos
      .map(
        (p, i) => `
      <div class="promo row">
        <div><strong>${esc(p.t)}</strong>
          <small>${esc(hobbyLabel(p.h))} · ${esc(p.d)} · alcance ~${reach(p.h, p.d)} personas</small>
          <small>${p.date ? "Programada para el " + esc(p.date) : p.on ? "Activa" : "Pausada"}</small></div>
        <button type="button" class="btn btn--outline btn--sm" data-i="${i}">${p.on ? "Pausar" : "Activar"}</button>
      </div>`,
      )
      .join("");
  }
  $("#promoList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (!b) return;
    const p = promos[+b.dataset.i];
    p.on = !p.on;
    p.date = "";
    renderPromos();
  });

  function renderReach() {
    $("#pReach").textContent =
      `Alcance estimado: ~${reach(hobby.value, district.value)} personas interesadas en ${hobbyLabel(hobby.value)} en ${district.value} (referencial).`;
    const max = Math.max(
      ...Object.keys(DISTRICTS).map((d) => reach(hobby.value, d)),
    );
    $("#demHint").textContent =
      `Interés por ${hobbyLabel(hobby.value)} en cada zona (referencial).`;
    $("#demBars").innerHTML = Object.keys(DISTRICTS)
      .sort((a, b) => reach(hobby.value, b) - reach(hobby.value, a))
      .map(
        (d) =>
          `<div class="bar"><span>${esc(d)}</span><span class="bar__track"><span class="bar__fill" style="width:${Math.round((reach(hobby.value, d) / max) * 100)}%"></span></span><span>${reach(hobby.value, d)}</span></div>`,
      )
      .join("");
  }
  hobby.addEventListener("change", renderReach);
  district.addEventListener("change", renderReach);

  $("#promoForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = $("#pTitle");
    if (
      !setError(
        t,
        $("#pTitleErr"),
        t.value.trim().length < 4
          ? "Escribe un título de al menos 4 caracteres."
          : "",
      )
    )
      return;
    promos.unshift({
      t: t.value.trim(),
      h: hobby.value,
      d: district.value,
      on: true,
      date: date.value,
    });
    e.target.reset();
    renderPromos();
    renderReach();
    toast(date.value ? "Promoción programada." : "Promoción publicada.");
  });

  function renderReviews() {
    $("#reviewList").innerHTML = reviews
      .map(
        (r, i) => `
      <article class="review">
        <div class="row"><strong>${esc(r.n)}</strong><span class="stars" role="img" aria-label="${r.s} de 5 estrellas">${"<i class='fa-solid fa-star'></i>".repeat(r.s)}</span></div>
        <blockquote>${esc(r.t)}</blockquote>
        ${
          r.r
            ? `<p class="review__reply"><strong>Tu respuesta:</strong> ${esc(r.r)}</p>`
            : `<button type="button" class="link-btn" data-reply="${i}">Responder</button>`
        }
      </article>`,
      )
      .join("");
  }
  $("#reviewList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-reply]");
    if (!b) return;
    const i = +b.dataset.reply;
    const f = document.createElement("form");
    f.noValidate = true;
    f.innerHTML = `<label for="rp${i}" class="small">Tu respuesta</label><textarea id="rp${i}"></textarea><small class="field__error" role="alert" style="display:block"></small><button type="submit" class="btn btn--primary btn--sm">Publicar respuesta</button>`;
    f.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const v = $("textarea", f).value.trim();
      if (v.length < 5) {
        $("small", f).textContent = "Escribe al menos 5 caracteres.";
        return;
      }
      reviews[i].r = v;
      renderReviews();
      toast("Respuesta publicada.");
    });
    b.replaceWith(f);
    $("textarea", f).focus();
  });

  renderPromos();
  renderReviews();
  renderReach();
}

/* ---------- Legal ---------- */
function initLegal() {
  const modal = $("#legalModal");
  const TEXTS = {
    terminos: [
      "Términos de uso",
      [
        "ConectaMás es un proyecto académico de la UPC. La información, los precios y las personas que aparecen son datos de ejemplo.",
        "Al crear una cuenta aceptas usar la plataforma con respeto y sin publicar contenido ofensivo o engañoso.",
      ],
    ],
    privacidad: [
      "Política de privacidad",
      [
        "Tu ubicación exacta no es visible para otras personas: solo se muestra una zona aproximada hasta que te unes a una actividad.",
        "En esta demostración los datos se guardan solo en tu navegador y puedes borrarlos cerrando la pestaña.",
      ],
    ],
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-legal]");
    if (!a) return;
    e.preventDefault();
    const [title, paras] = TEXTS[a.dataset.legal];
    $("#legalTitle").textContent = title;
    $("#legalBody").innerHTML = paras
      .map((p) => `<p class="hint">${p}</p>`)
      .join("");
    modal.showModal();
  });
  $("#legalClose").addEventListener("click", () => modal.close());
}
