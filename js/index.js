function validarCamposFormulario(datos) {
  if (datos === null || typeof datos !== "object") {
    return false;
  }

  const errores = obtenerErroresFormulario(datos);

  return (!errores.nombre && !errores.descripcion && !errores.fechaEntrega && !errores.estado);
}

function obtenerErroresFormulario(datos) {
  const errores = {};
  const nombre = datos.nombre;
  const descripcion = datos.descripcion;
  const fechaEntrega = datos.fechaEntrega;
  const estado = datos.estado;

  if (typeof nombre !== "string" || nombre.trim() === "") {
    errores.nombre = "Ingresa el nombre de la tarea";
  }
  if (typeof descripcion !== "string" || descripcion.trim() === "") {
    errores.descripcion = "Ingresa la descripción de la tarea";
  }

  if (typeof fechaEntrega !== "string" || fechaEntrega === "") {
    errores.fechaEntrega = "Selecciona una fecha de entrega válida";
  } else if (fechaEntrega < obtenerFechaHoy()) {
    errores.fechaEntrega = "La fecha de entrega no puede ser anterior a hoy";
  }

  if (  typeof estado !== "string" || !["pendiente", "en-progreso", "completada"].includes(estado)) {
    errores.estado = "Selecciona un estado";
  }

  return errores;
}

function obtenerFechaHoy() {
  const hoy = new Date();
  const año = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const día = String(hoy.getDate()).padStart(2, "0");

  return `${año}-${mes}-${día}`;
}

const formularioTarea = document.querySelector("#task-form");
const listaTareas = document.querySelector("#task-list");
const entradaFechaEntrega = document.querySelector("#task-due-date");
entradaFechaEntrega.min = obtenerFechaHoy();
let colorSeleccionado = "#ff2a85";

document.querySelectorAll(".color-option").forEach((opcion) => {
  opcion.addEventListener("click", () => {
    document.querySelectorAll(".color-option").forEach((item) => {
      item.setAttribute("aria-pressed", "false");
    });
    opcion.setAttribute("aria-pressed", "true");
    colorSeleccionado = opcion.dataset.color;
  });
});

function enviarFormulario(evento) {
  evento.preventDefault();

  const entradaNombreTarea = document.querySelector("#task-name");
  const nombre = entradaNombreTarea.value;
  const entradaDescripcion = document.querySelector("#task-description");
  const descripcion = entradaDescripcion.value;
  const entradaFechaEntrega = document.querySelector("#task-due-date");
  const fechaEntrega = entradaFechaEntrega.value;
  const entradaEstado = document.querySelector("#task-status");
  const estado = entradaEstado.value;

  const datos = {
    nombre,
    descripcion,
    fechaEntrega,
    estado,
  };

  console.log("nombre: " + nombre);
  console.log("descripción: " + descripcion);
  console.log("fecha de entrega: " + fechaEntrega);
  console.log("estado: " + estado);

  const formularioValido = validarCamposFormulario(datos);
  let errores = {};
  if (!formularioValido) {
    errores = obtenerErroresFormulario(datos);
  }
  const campos = {
    nombre: {
      input: entradaNombreTarea,
      feedback: document.querySelector("#task-name-error"),
    },
    descripcion: {
      input: entradaDescripcion,
      feedback: document.querySelector("#task-description-error"),
    },
    fechaEntrega: {
      input: entradaFechaEntrega,
      feedback: document.querySelector("#task-due-date-error"),
    },
    estado: {
      input: entradaEstado,
      feedback: document.querySelector("#task-status-error"),
    },
  };

  Object.keys(campos).forEach((nombreCampo) => {
    const campo = campos[nombreCampo];
    const mensajeError = errores[nombreCampo] || "";
    campo.feedback.textContent = mensajeError;

    if (mensajeError !== "") {
      campo.input.classList.add("is-invalid");
      campo.input.setAttribute("aria-invalid", "true");
    } else {
      campo.input.classList.remove("is-invalid");
      campo.input.setAttribute("aria-invalid", "false");
    }
  });

  if (!formularioValido) {
    return;
  }

  taskManager.addTask(nombre, descripcion, fechaEntrega, estado, colorSeleccionado);
  taskManager.save();
  taskManager.render();
  formularioTarea.reset();
}

formularioTarea.addEventListener("submit", enviarFormulario);

const taskManager = new TaskManager();
if (!taskManager.load()) {
  taskManager.inicializarTarjetas(listaTareas);
  taskManager.save();
}
taskManager.listaTareas = listaTareas;
taskManager.render();

listaTareas.addEventListener("click", (evento) => {
  const botonEliminar = evento.target.closest(".delete-button");
  if (botonEliminar) {
    const tareaPadre = botonEliminar.closest("[data-task-id]");
    const taskId = Number(tareaPadre.dataset.taskId);
    const tarea = taskManager.getTaskById(taskId);
    const nombreTarea = tarea ? tarea.name : "esta tarea";

    if (!window.confirm(`¿Seguro que deseas eliminar "${nombreTarea}"?`)) {
      return;
    }

    taskManager.deleteTask(taskId);
    taskManager.save();
    taskManager.render();
    return;
  }

  const botonCompletar = evento.target.closest(".done-button");
  if (!botonCompletar || !listaTareas.contains(botonCompletar)) {
    return;
  }

  const tarjeta = botonCompletar.closest("[data-task-id]");
  const task = taskManager.getTaskById(Number(tarjeta.dataset.taskId));
  if (!task) {
    return;
  }

  if (task.status === "DONE") {
    task.status = "TODO";
  } else {
    task.status = "DONE";
  }

  taskManager.save();
  taskManager.render();
});
