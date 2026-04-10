const sonido = new Audio("https://www.soundjay.com/buttons/sounds/button-3.mp3");

let usuarioActivo = localStorage.getItem("usuarioActivo");
let tareas = JSON.parse(localStorage.getItem("tareas_" + usuarioActivo)) || [];
let filtro = "todas";

// 🔐 LOGIN
function login() {
  const user = document.getElementById("user").value.trim();
  const pass = document.getElementById("pass").value.trim();

  let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

  const encontrado = usuarios.find(u => u.user === user && u.pass === pass);

  if (encontrado) {
    localStorage.setItem("usuarioActivo", user);
    location.reload();
  } else {
    alert("❌ Usuario o contraseña incorrectos");
  }
}

// 📝 REGISTRO
function registro() {
  const user = document.getElementById("user").value.trim();
  const pass = document.getElementById("pass").value.trim();

  let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

  if (usuarios.find(u => u.user === user)) {
    alert("Usuario ya existe");
    return;
  }

  usuarios.push({ user, pass });
  localStorage.setItem("usuarios", JSON.stringify(usuarios));

  alert("Registrado correctamente");
}

// 🚪 LOGOUT
function logout() {
  localStorage.removeItem("usuarioActivo");
  location.reload();
}

// 🚀 INICIO
document.addEventListener("DOMContentLoaded", () => {

  const loginBox = document.getElementById("loginBox");
const appDiv = document.getElementById("app");

if (!usuarioActivo) {
  document.body.classList.add("login-activo");

  loginBox.style.display = "block";
  appDiv.style.display = "none";
  return;

} else {
  document.body.classList.remove("login-activo"); // 👈 importante
  document.body.classList.add("app-activa");      // 👈 clave

  loginBox.style.display = "none";
  appDiv.style.display = "block";
  sugerirTareas();
}
// 📅 CALENDARIO BONITO (FIX PRO)
setTimeout(() => {
  if (window.flatpickr && document.getElementById("fechaTarea")) {
    flatpickr("#fechaTarea", {
      dateFormat: "d/m/Y",
      allowInput: true
    });
  } else {
    console.log("❌ Flatpickr no cargó");
  }
}, 100);

  const input = document.getElementById("inputTarea");
  const btn = document.getElementById("btnAgregar");

  if (input && btn) {
    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") agregarTarea();
    });

    btn.addEventListener("click", agregarTarea);
  }

  mostrarTareas();
  const lista = document.getElementById("listaTareas");

if (lista) {
  lista.addEventListener("dragover", (e) => {
    e.preventDefault();

    const dragging = document.querySelector(".dragging");
    if (!dragging) return;

    const afterElement = getDragAfterElement(lista, e.clientY);

    if (afterElement == null) {
      lista.appendChild(dragging);
    } else {
      lista.insertBefore(dragging, afterElement);
    }
  });
}
// 📅 ACTIVAR CALENDARIO (FIX REAL)
const fechaInput = document.getElementById("fechaTarea");

if (fechaInput && window.flatpickr) {
  flatpickr(fechaInput, {
    dateFormat: "d/m/Y",
    allowInput: true,
    clickOpens: true
  });

  console.log("✅ Calendario inicializado");
} else {
  console.log("❌ No encontró el input o flatpickr");
}
});

function agregarTarea() {
  const input = document.getElementById("inputTarea");
  const prioridad = document.getElementById("prioridadTarea");

  if (!input) return;

  if (input.value.trim() === "") return;

  if (!usuarioActivo) {
    alert("Debes iniciar sesión");
    return;
  }

  tareas.push({
    id: Date.now(),
    texto: input.value,
    prioridad: prioridad ? prioridad.value : "baja",
    completada: false
  });

  input.value = "";
  guardar();
}
// 💾 GUARDAR
function guardar() {
  localStorage.setItem("tareas_" + usuarioActivo, JSON.stringify(tareas));
  mostrarTareas();
}
function filtrar(tipo, e) {
  filtro = tipo;

  document.querySelectorAll(".top-bar button").forEach(btn => {
    btn.classList.remove("activo");
  });

  if (e) e.target.classList.add("activo");

  mostrarTareas();
}

function mostrarTareas() {
  const lista = document.getElementById("listaTareas");
  if (!lista) return;

  lista.innerHTML = "";

tareas
  .filter(tarea => {
    if (filtro === "pendientes") return !tarea.completada;
    if (filtro === "completadas") return tarea.completada;
    return true;
  })
  .forEach((tarea) => { 
       const li = document.createElement("li");
       // ID UNICO (IMPORTANTE)
       li.dataset.id = tarea.id;
       // 🧲 ACTIVAR DRAG
li.draggable = true;

li.addEventListener("dragstart", (e) => {
  li.classList.add("dragging");

  // 🔥 mejora compatibilidad
  e.dataTransfer.setData("text/plain", "");
});

li.addEventListener("dragend", () => {
  li.classList.remove("dragging");

  // 🔥 GUARDAR NUEVO ORDEN
  const nuevos = [];
document.querySelectorAll("#listaTareas li").forEach((item) => {
  const id = item.dataset.id; // 🔥 USAMOS EL ID
  const original = tareas.find(t => t.id == id);
  if (original) nuevos.push(original);
});

  tareas = nuevos;
  guardar();
});

    // 📝 TEXTO
    const texto = document.createElement("span");
    texto.textContent = tarea.texto;

    // 🏷️ PRIORIDAD
    const badge = document.createElement("span");
    badge.textContent = (tarea.prioridad || "baja").toUpperCase();
    badge.classList.add("badge", tarea.prioridad || "baja");

    // 🔥 CAMBIAR PRIORIDAD
    badge.onclick = (e) => {
      e.stopPropagation();

      const orden = ["baja", "media", "alta"];
      let i = orden.indexOf(tarea.prioridad || "baja");

      tarea.prioridad = orden[(i + 1) % orden.length];

      badge.textContent = tarea.prioridad.toUpperCase();
      badge.className = "badge " + tarea.prioridad;

      guardar();
    };

    li.addEventListener("click", (e) => {
  // ❌ NO ejecutar si está arrastrando
  if (li.classList.contains("dragging")) return;

  tarea.completada = !tarea.completada;
  if (tarea.completada) sonido.play();
  guardar();
});

    // 🗑️ ELIMINAR
    const btn = document.createElement("button");
    btn.textContent = "🗑️";
    btn.classList.add("btn-eliminar");

    btn.onclick = (e) => {
      e.stopPropagation();

      li.style.opacity = "0";
      li.style.transform = "scale(0.8)";

      setTimeout(() => {
        tareas = tareas.filter(t => t.id !== tarea.id);
        guardar();
      }, 200);
    };

    li.appendChild(texto);
    li.appendChild(badge);
    li.appendChild(btn);

    lista.appendChild(li);
  });
}
// 🧠 SUGERENCIAS BONITAS
function sugerirTareas() {
 const sugerencias = [
  { texto: "Entrenar sombra 3 rounds", emoji: "🥊" },
  { texto: "Practicar jab + cross", emoji: "👊" },
  { texto: "Hacer cardio (correr o saltar)", emoji: "🏃‍♂️" },
  { texto: "Entrenar defensa (esquivas)", emoji: "🛡️" },
  { texto: "Golpes al hígado (técnica)", emoji: "🔥" },
  { texto: "Ver pelea y analizar", emoji: "🎥" },
  { texto: "Estirar y recuperar", emoji: "🧘‍♂️" },
  { texto: "Entrenar velocidad de manos", emoji: "⚡" }
];
  const contenedor = document.getElementById("sugerencias");
  if (!contenedor) return;

  contenedor.innerHTML = "";

  sugerencias.forEach(s => {
    const div = document.createElement("div");
    div.classList.add("sugerencia-card");

    div.innerHTML = `
  <div style="font-size:20px">${s.emoji}</div>
  <div style="margin-top:5px">${s.texto}</div>
  
`;

    div.onclick = () => {
  const input = document.getElementById("inputTarea");

  // 🔥 Pone el texto
  input.value = s.texto;

  // 🔥 AGREGA LA TAREA AUTOMÁTICO
  agregarTarea();
};
    contenedor.appendChild(div);
  });
}
// 🌙 TEMA
function toggleTema() {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    localStorage.setItem("tema", "oscuro");
  } else {
    localStorage.setItem("tema", "claro");
  }
}
function getDragAfterElement(container, y) {
  const elementos = [...container.querySelectorAll("li:not(.dragging)")];

  return elementos.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;

    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}
let tiempoRestante = 180; // 3 minutos
let enRound = true;
let intervaloBoxeo = null;
let roundActual = 1;

const campana = new Audio("https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3");

function iniciarBoxeo() {
  if (intervaloBoxeo) return;

  const box = document.querySelector(".boxeo-timer");

  // 🔥 ESTO FALTABA
  box.classList.remove("descanso");
  box.classList.add("pelea");

  intervaloBoxeo = setInterval(() => {
const barra = document.querySelector(".barra");

const total = enRound ? 180 : 60; // duración
const progreso = tiempoRestante / total;

const circunferencia = 2 * Math.PI * 80; // radio 80
barra.style.strokeDashoffset = circunferencia * (1 - progreso);
if (enRound) {
  barra.style.stroke = "#ff3d77"; // 🔴 pelea
} else {
  barra.style.stroke = "#00c6ff"; // 🔵 descanso
}
    tiempoRestante--;

    let min = Math.floor(tiempoRestante / 60);
    let seg = tiempoRestante % 60;

    document.getElementById("tiempoBoxeo").textContent =
      String(min).padStart(2, "0") + ":" +
      String(seg).padStart(2, "0");

    const box = document.querySelector(".boxeo-timer");

if (tiempoRestante <= 0) {
  campana.play();

  if (enRound) {
    // 👉 DESCANSO
    enRound = false;
    tiempoRestante = 60;

    document.getElementById("estado").textContent = "Descanso 😮‍💨";

    box.classList.remove("pelea");
    box.classList.add("descanso");

  } else {
    // 👉 ROUND
    enRound = true;
    tiempoRestante = 180;
    roundActual++;

    document.getElementById("estado").textContent = "Round 🔥";
    document.getElementById("round").textContent = "Round " + roundActual;

    box.classList.remove("descanso");
    box.classList.add("pelea");
  }
}
  }, 1000);
}

function pausarBoxeo() {
  clearInterval(intervaloBoxeo);
  intervaloBoxeo = null;
}

function resetBoxeo() {
  clearInterval(intervaloBoxeo);
  intervaloBoxeo = null;

  tiempoRestante = 180;
  enRound = true;
  roundActual = 1;

  document.getElementById("tiempoBoxeo").textContent = "03:00";
  document.getElementById("estado").textContent = "Listo 🥊";
  document.getElementById("round").textContent = "Round 1";
  const box = document.querySelector(".boxeo-timer");
box.classList.remove("pelea", "descanso");
}

// 🌍 GLOBAL
window.login = login;
window.registro = registro;
window.logout = logout;
window.agregarTarea = agregarTarea;
window.toggleTema = toggleTema;
