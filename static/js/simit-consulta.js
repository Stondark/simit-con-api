// Funcionalidad para consulta SIMIT
document.addEventListener('DOMContentLoaded', function() {
    console.log('SIMIT - Sistema de consulta inicializado');
    
    // Crear overlay dinámicamente siempre
    function createOverlay() {
        // Remover overlay existente si existe
        const existingOverlay = document.getElementById('loading-overlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }
        
        const overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div class="elegant-spinner" style="
                position: relative;
                width: 60px;
                height: 60px;
            ">
                <div class="spinner-circle" style="
                    position: absolute;
                    width: 100%;
                    height: 100%;
                    border: 4px solid rgba(74, 144, 226, 0.2);
                    border-radius: 50%;
                    border-top: 4px solid #4A90E2;
                    animation: modernSpin 1s linear infinite;
                "></div>
                <div class="spinner-circle" style="
                    position: absolute;
                    width: 80%;
                    height: 80%;
                    top: 10%;
                    left: 10%;
                    border: 3px solid rgba(116, 169, 240, 0.2);
                    border-radius: 50%;
                    border-top: 3px solid #74A9F0;
                    animation: modernSpin 1s linear infinite reverse;
                    animation-delay: -0.3s;
                "></div>
                <div class="spinner-circle" style="
                    position: absolute;
                    width: 60%;
                    height: 60%;
                    top: 20%;
                    left: 20%;
                    border: 2px solid rgba(164, 200, 244, 0.2);
                    border-radius: 50%;
                    border-top: 2px solid #A4C8F4;
                    animation: modernSpin 1s linear infinite;
                    animation-delay: -0.6s;
                "></div>
            </div>
        `;
        document.body.appendChild(overlay);
        return overlay;
    }
    
    // Spinner azul moderno completamente funcional
    
    const form = document.getElementById('formGetEstadoCuenta');
    const input = document.getElementById('txtBusqueda');
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingTextOverlay = document.getElementById('loading-text-overlay');
    const loadingBarContainer = document.getElementById('loading-bar-container');
    const loadingBar = document.getElementById('loading-bar');
    const loadingText = document.getElementById('loading-text');
    
    console.log('Elements found:', {
        loadingOverlay,
        loadingTextOverlay,
        loadingBarContainer,
        loadingBar,
        loadingText
    });
    
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const documentNumber = input.value.trim().toUpperCase();
            
            if (!documentNumber) {
                alert('Por favor ingresa un número de documento o placa');
                return;
            }
            
            console.log('Consultando documento:', documentNumber);
            
            // Mostrar overlay de carga con fondo opaco
            showLoadingOverlay();
            showLoadingBar();
            
            try {
                const response = await fetch('/api/v1/consulta', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        document_number: documentNumber
                    })
                });
                
                const data = await response.json();
                
                if (response.ok && data.success) {
                    console.log('Consulta exitosa:', data);
                    // Guardar datos en sessionStorage y redirigir
                    sessionStorage.setItem('simitData', JSON.stringify(data));
                    sessionStorage.setItem('documentNumber', documentNumber);
                    window.location.href = '/detail';
                } else {
                    console.error('Error en consulta:', data);
                    displayError(data.error_message || data.message || 'Error desconocido');
                }
                
            } catch (error) {
                console.error('Error de red:', error);
                displayError('Error de conexión. Intenta nuevamente.');
            } finally {
                hideLoadingOverlay();
                hideLoadingBar();
            }
        });
    }
    
    function showLoadingOverlay() {
        console.log('showLoadingOverlay called');
        const overlay = createOverlay();
        
        // Agregar animación CSS al documento si no existe
        if (!document.getElementById('spinner-animation')) {
            const style = document.createElement('style');
            style.id = 'spinner-animation';
            style.textContent = `
                @keyframes modernSpin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Forzar estilos inline para garantizar visibilidad
        overlay.style.cssText = `
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            background: rgba(0, 0, 0, 0.8) !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: center !important;
            align-items: center !important;
            z-index: 99999 !important;
            opacity: 1 !important;
            visibility: visible !important;
        `;
        
        console.log('Overlay created and shown with inline styles');
    }
    
    function hideLoadingOverlay() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.style.display = 'none';
            overlay.remove();
            console.log('Overlay hidden and removed');
        }
    }
    

    
    function showLoadingBar() {
        if (loadingBarContainer && loadingBar && loadingText) {
            loadingBar.style.width = '0%';
            loadingText.innerHTML = 'Resolviendo CAPTCHA...';
            loadingBarContainer.classList.remove('disabled');
            
            // Simular progreso con actualizaciones del overlay
            setTimeout(() => {
                loadingBar.style.width = '30%';
                loadingText.innerHTML = 'Consultando SIMIT...';
            }, 1000);
            
            setTimeout(() => {
                loadingBar.style.width = '70%';
                loadingText.innerHTML = 'Procesando resultados...';
            }, 3000);
        }
    }
    
    function hideLoadingBar() {
        if (loadingBarContainer && loadingBar) {
            loadingBar.style.width = '100%';
            setTimeout(() => {
                loadingBarContainer.classList.add('disabled');
            }, 500);
        }
    }
    
    // Función removida - ahora se redirige a página de resultados
    
    function displayError(message) {
        let resultsContainer = document.getElementById('results-container');
        if (!resultsContainer) {
            resultsContainer = document.createElement('div');
            resultsContainer.id = 'results-container';
            resultsContainer.className = 'mt-4 p-4 bg-white rounded shadow';
            
            const formParent = document.getElementById('formGetEstadoCuenta').parentNode;
            formParent.appendChild(resultsContainer);
        }
        
        resultsContainer.innerHTML = `
            <div class="alert alert-danger">
                <h4 class="alert-heading">❌ Error en la consulta</h4>
                <p>${message}</p>
            </div>
        `;
        
        resultsContainer.scrollIntoView({ behavior: 'smooth' });
    }
});