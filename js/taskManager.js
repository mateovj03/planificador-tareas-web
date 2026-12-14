class TaskManager {
    constructor(currentId = 0) {
        this.currentId = currentId;
        this.tasks = [];
        this.listaTareas = null;
        this.storageKey = "planificador-tareas";
    }

    inicializarTarjetas(listaTareas) {
        this.listaTareas = listaTareas;
        const estadosIniciales = {
            pendiente: "TODO",
            "en-progreso": "IN PROGRESS",
            completada: "DONE",
        };

        listaTareas.querySelectorAll(".card").forEach((tarjeta) => {
            const estadoVisible = tarjeta.querySelector(".badge").textContent.trim()
                .toLowerCase().replace(" ", "-");
            this.currentId += 1;
            this.tasks.push({
                id: this.currentId,
                name: tarjeta.querySelector(".card-title").textContent.trim(),
                description: tarjeta.querySelector(".card-text").textContent.trim(),
                dueDate: tarjeta.querySelector("time").dateTime,
                status: estadosIniciales[estadoVisible] || "PORHACER",
                color: "#ff2a85",
            });
        });
    }

    addTask(name, description, dueDate, status, color = "#ff2a85") {
        this.currentId += 1;
        const estadosFormulario = {
            pendiente: "TODO",
            "en-progreso": "IN PROGRESS",
            completada: "DONE",
        };

        this.tasks.push({
            id: this.currentId,
            name,
            description,
            dueDate,
            status: estadosFormulario[status] || "TODO",
            color,
        });
    }

    getTaskById(taskId) {
        return this.tasks.find((task) => task.id === Number(taskId));
    }

    deleteTask(taskId) {
        const newTasks = [];

        for (const task of this.tasks) {
            if (task.id !== taskId) {
                newTasks.push(task);
            }
        }

        this.tasks = newTasks;
    }

    save() {
        const tasksJson = JSON.stringify(this.tasks);
        localStorage.setItem("tasks", tasksJson);

        const currentId = String(this.currentId);
        localStorage.setItem("currentId", currentId);

        // Mantiene una copia compatible con las versiones anteriores del proyecto.
        localStorage.setItem(this.storageKey, tasksJson);
    }

    load() {
        const tasksJson = localStorage.getItem("tasks")
            || localStorage.getItem(this.storageKey);
        let tareasRecuperadas = false;

        if (tasksJson !== null) {
            try {
                const tareas = JSON.parse(tasksJson);
                if (Array.isArray(tareas)) {
                    this.tasks = tareas.map((task) => ({
                        ...task,
                        status: this.normalizarEstado(task.status),
                        color: ["#ff2a85", "#00d4ff", "#ffb703", "#8338ec"].includes(task.color)
                            ? task.color
                            : "#ff2a85",
                    }));
                    tareasRecuperadas = true;
                }
            } catch {
                tareasRecuperadas = false;
            }
        }

        const currentId = localStorage.getItem("currentId");
        if (currentId !== null) {
            const currentIdGuardado = Number(currentId);
            if (Number.isSafeInteger(currentIdGuardado) && currentIdGuardado >= 0) {
                this.currentId = currentIdGuardado;
            }
        }

        if (tareasRecuperadas) {
            const ultimoIdDeTareas = Math.max(
                0,
                ...this.tasks.map((task) => Number(task.id) || 0),
            );
            this.currentId = Math.max(this.currentId, ultimoIdDeTareas);
        }

        return tareasRecuperadas;
    }

    createTaskHtml(id, name, description, dueDate, status, color = "#ff2a85") {
        const estados = {
            TODO: { nombre: "Por hacer", clase: "text-bg-warning" },
            "IN PROGRESS": { nombre: "En progreso", clase: "text-bg-primary" },
            DONE: { nombre: "Completada", clase: "text-bg-success" },
        };
        const estado = estados[status] || estados.TODO;
        const completada = status === "DONE";
        const fecha = new Date(`${dueDate}T00:00:00`).toLocaleDateString("es-CO", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
        let claseTarjeta = "card h-100";
        let claseTitulo = "card-title h5";
        let claseBoton = "btn btn-outline-success";
        let textoBoton = "Marcar como completada";

        if (completada) {
            claseTarjeta += " border-success bg-light";
            claseTitulo += " text-decoration-line-through";
            claseBoton = "btn btn-outline-warning";
            textoBoton = "Marcar como pendiente";
        }
        const taskColor = ["#ff2a85", "#00d4ff", "#ffb703", "#8338ec"].includes(color)
            ? color
            : "#ff2a85";

        return `
            <div class="task-item">
                <article class="task-card${completada ? " completed" : ""}" data-task-id="${id}" style="--task-color: ${taskColor}">
                    <button type="button" class="task-check done-button" aria-pressed="${completada}" aria-label="${textoBoton}">
                        <span aria-hidden="true"></span>
                    </button>
                    <div class="task-content">
                        <h3>${this.escapeHtml(name)}</h3>
                        <p>${this.escapeHtml(description)}</p>
                        <p><time datetime="${this.escapeHtml(dueDate)}">${fecha}</time></p>
                        <span class="task-status ${estado.clase}">${estado.nombre}</span>
                    </div>
                    <button type="button" class="delete-button" aria-label="Eliminar ${this.escapeHtml(name)}">×</button>
                </article>
            </div>`;
    }

    render() {
        if (this.listaTareas) {
            this.listaTareas.innerHTML = this.tasks.map((task) => (
                this.createTaskHtml(task.id, task.name, task.description, task.dueDate, task.status, task.color)
            )).join("");
        }
    }

    normalizarEstado(status) {
        const estadosAnteriores = {
            PORHACER: "TODO",
            "EN PROGRESO": "IN PROGRESS",
            COMPLETADA: "DONE",
        };

        return estadosAnteriores[status] || status || "TODO";
    }

    escapeHtml(valor) {
        const caracteres = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
        return String(valor).replace(/[&<>"']/g, (caracter) => caracteres[caracter]);
    }
}
