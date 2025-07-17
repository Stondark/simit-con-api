import { URL_SERVER, socket } from "./config.js";

const spinnerContainer = document.getElementById('container-spinner');
const spinner = document.getElementById('spinner');

let userId = null;

socket.onmessage = function (event) {
    const data = JSON.parse(event.data);

    if (data.type === 'init' && data.userId) {
        userId = data.userId;
        localStorage.setItem('userId', userId);
    }

    // Nuevo: Manejar notificaciones de tareas completadas
    if (data.type === 'task_completed') {
        handleTaskCompletion(data.taskId, data.taskData);
    }
};

const updateNumberRequest = async () => {
    await fetch(`${URL_SERVER}/settings/update-request/1`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        }
    })
}

const updateNumberRequestError = async () => {
    await fetch(`${URL_SERVER}/settings/update-request-error/1`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        }
    })
}

// Función para mostrar la barra de carga
const showLoadingBar = () => {
    const loadingBar = document.getElementById('loading-bar');
    const loadingContainer = document.getElementById('loading-bar-container');
    const loadingText = document.getElementById('loading-text');

    loadingBar.style.width = '0';
    loadingText.innerHTML = 'Por favor, espere...';
    loadingContainer.classList.remove('disabled');

    setTimeout(() => {
        loadingBar.style.width = '50%';
        loadingText.innerHTML = 'Espera un momento, estamos terminando de validar tú información...';
    }, 15000);

    setTimeout(() => {
        loadingBar.style.width = '100%';
    }, 30000);
}

// Función para ocultar la barra de carga
const hideLoadingBar = () => {
    document.getElementById('loading-bar').style.width = '100%';
    setTimeout(() => {
        document.getElementById('loading-bar-container').classList.add('disabled');
    }, 500);
}

// Agregar función para manejar tareas completadas
const handleTaskCompletion = (taskId, taskData) => {
    // Limpiar el intervalo si existe
    if (window.currentTaskInterval) {
        clearInterval(window.currentTaskInterval);
        window.currentTaskInterval = null;
    }

    if (taskData.status === 'completed') {
        const resultados = taskData.resultados;

        // Si resultados es un objeto y tiene status 'notfound'
        if (resultados && typeof resultados === 'object' && resultados.status === 'notfound') {
            socket.send(JSON.stringify({ userId, placa: localStorage.getItem('placa'), status: 'nothing' }));
            updateNumberRequest();
            socket.send(JSON.stringify({ new_request: true }));

            hideLoadingBar();
            setTimeout(() => {
                window.location.href = '/notfound';
            }, 1000);
            return;
        }

        // Si resultados es un array (caso normal con datos)
        if (resultados && typeof resultados === 'object' && Array.isArray(resultados?.data) && resultados?.status === "ok" && resultados?.data?.length > 0) {
            socket.send(JSON.stringify({ userId, placa: localStorage.getItem('placa'), status: true }));
            updateNumberRequest();
            socket.send(JSON.stringify({ new_request: true }));

            localStorage.setItem('data', JSON.stringify(resultados));

            hideLoadingBar();
            setTimeout(() => {
                window.location.href = '/detail';
            }, 1000);
            return;
        }

        // Si resultados es vacío o no esperado
        if (!resultados || (Array.isArray(resultados) && resultados.length === 0)) {
            socket.send(JSON.stringify({ userId, placa: localStorage.getItem('placa'), status: 'nothing' }));
            updateNumberRequest();
            socket.send(JSON.stringify({ new_request: true }));

            hideLoadingBar();
            setTimeout(() => {
                window.location.href = '/notfound';
            }, 1000);
            return;
        }
    } else if (taskData.status === 'failed') {
        updateNumberRequestError();
        socket.send(JSON.stringify({ userId, placa: localStorage.getItem('placa'), status: false }));
        socket.send(JSON.stringify({ new_request_error: true }));

        hideLoadingBar();
        setTimeout(() => {
            window.location.href = '/';
        }, 1000);
    }
};

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('formGetEstadoCuenta');

    if (form) {
        form.addEventListener('submit', async function (e) {
            e.preventDefault();

            const input = document.getElementById('txtBusqueda');
            const placa = input ? input.value.trim() : '';

            localStorage.setItem('placa', placa);

            socket.send(JSON.stringify({ placa }));

            if (!placa) {
                alert('Por favor ingresa un número de identificación o placa.');
                return;
            }

            showLoadingBar();

            spinnerContainer.classList.remove('disabled');
            spinner.classList.remove('disabled');
            spinnerContainer.classList.add('show');
            spinner.classList.add('show');

            try {
                const response = await fetch(URL_SERVER, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ placa })
                });

                if (!response.ok) {
                    throw new Error('Error en la consulta');
                }

                const data = await response.json();

                // Suscribirse a notificaciones de la tarea
                socket.send(JSON.stringify({
                    type: 'subscribe_task',
                    taskId: data.taskId
                }));

                // Fallback: Si después de 60 segundos no hay respuesta, hacer polling
                setTimeout(() => {
                    if (window.currentTaskInterval) {
                        console.log('⚠️ Fallback a polling después de 60s');
                        startPolling(data.taskId);
                    }
                }, 60000);

            } catch (error) {
                updateNumberRequestError();
                socket.send(JSON.stringify({ new_request_error: true }));
                console.error('Error al consultar:', error);
                alert('Ocurrió un error al consultar el estado de cuenta.');

                window.location.href = '/';
            }
        });
    }
});

// Función de fallback para polling (solo si WebSocket falla)
const startPolling = (taskId) => {
    const checkStatus = async () => {
        try {
            const responseStatus = await fetch(`${URL_SERVER}/status/${taskId}`);
            const dataStatus = await responseStatus.json();

            if (dataStatus.status === 'completed' || dataStatus.status === 'failed') {
                clearInterval(window.currentTaskInterval);
                window.currentTaskInterval = null;
                handleTaskCompletion(taskId, dataStatus);
            }
        } catch (error) {
            console.error('Error en polling de fallback:', error);
        }
    };

    window.currentTaskInterval = setInterval(checkStatus, 5000); // Polling cada 5s como fallback
};