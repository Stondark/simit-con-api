// Variables globales para el seguimiento de selecciones
let selectedItems = [];

// Funcionalidad para la página de resultados SIMIT
document.addEventListener('DOMContentLoaded', function() {
    console.log('SIMIT - Página de resultados inicializada');
    
    // Obtener datos desde sessionStorage
    const simitData = sessionStorage.getItem('simitData');
    const documentNumber = sessionStorage.getItem('documentNumber');
    
    if (!simitData || !documentNumber) {
        // Si no hay datos, redirigir a la página principal
        window.location.href = '/';
        return;
    }
    
    try {
        const data = JSON.parse(simitData);
        console.log('Datos recibidos:', data);
        
        // Mostrar número de documento en el campo de búsqueda
        document.getElementById('txtBusqueda').value = documentNumber;
        
        // Procesar y mostrar los datos
        displayResults(data);
        
    } catch (error) {
        console.error('Error al procesar datos:', error);
        window.location.href = '/';
    }
    
    // Funcionalidad para nueva búsqueda
    const form = document.getElementById('formGetEstadoCuenta');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            // Redirigir a la página principal para nueva búsqueda
            window.location.href = '/';
        });
    }
    
    // Funcionalidad para botones adicionales
    setupAdditionalButtons();
});

function setupPaymentCheckboxes() {
    // Obtener todos los checkboxes de la vista desktop
    const checkboxes = document.querySelectorAll('.payment-checkbox-item');
    const btnPagar = document.getElementById('btnPagar');
    
    // Función para sincronizar checkboxes desktop con selectedItems
    function syncDesktopCheckboxes() {
        // Limpiar selectedItems de checkboxes desktop
        selectedItems = selectedItems.filter(item => !item.fromDesktop);
        
        // Agregar checkboxes desktop seleccionados
        checkboxes.forEach(checkbox => {
            if (checkbox.checked) {
                selectedItems.push({
                    numeroId: checkbox.getAttribute('data-numero'),
                    valor: parseFloat(checkbox.getAttribute('data-valor')),
                    tipo: checkbox.getAttribute('data-tipo'),
                    numeroMostrar: checkbox.getAttribute('data-numero'),
                    fromDesktop: true
                });
            }
        });
        
        // Actualizar totales
        updateTotals();
    }
    
    // Agregar event listeners a todos los checkboxes
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', syncDesktopCheckboxes);
    });
    
    // Configurar botón de pagar - Se configura en la función updateTotals()
    // para mantener la funcionalidad actualizada
    
    // Inicializar estado
    syncDesktopCheckboxes();
}

function displayResults(data) {
    if (!data.success || !data.data) {
        console.error('Datos inválidos:', data);
        return;
    }
    
    const simitData = data.data;
    const allItems = simitData.multas || [];
    const comparendos = simitData.comparendos || [];
    const acuerdos = simitData.acuerdosPago || [];
    
    // Separar multas y comparendos correctamente
    const multas = [];
    const comparendosReales = [...comparendos];
    
    allItems.forEach(item => {
        // Si tiene numeroComparendo y estado pendiente, es un comparendo
        if (item.numeroComparendo && (item.estadoComparendo === 'Pendiente' || item.comparendo === true)) {
            comparendosReales.push(item);
        } else {
            multas.push(item);
        }
    });
    
    // Obtener número de documento de la consulta
    const documentNumber = sessionStorage.getItem('documentNumber') || '';
    
    // Detectar si es una consulta de placa (formato típico: 3 letras + 3 números o variaciones)
    const isPlateQuery = /^[A-Za-z]{3}[0-9]{2}[A-Za-z]$|^[A-Za-z]{3}[0-9]{3}$|^[A-Za-z]{2}[0-9]{3}[A-Za-z]$/i.test(documentNumber);
    
    // Extraer información del infractor (nombre y cédula) - solo si NO es consulta de placa
    let nombreInfractor = '';
    let cedulaInfractor = '';
    
    if (!isPlateQuery) {
        if (multas.length > 0 && multas[0].infractor) {
            // Extraer solo el primer nombre y primer apellido
            const nombre = multas[0].infractor.nombre || '';
            const apellido = multas[0].infractor.apellido || '';
            
            // Obtener solo la primera parte de cada uno
            const primerNombre = nombre.split(' ')[0].trim();
            const primerApellido = apellido.split(' ')[0].trim();
            
            nombreInfractor = `${primerNombre} ${primerApellido}`.trim();
            cedulaInfractor = multas[0].infractor.numeroDocumento || '';
        } else if (comparendos.length > 0 && comparendos[0].infractor) {
            // Extraer solo el primer nombre y primer apellido
            const nombre = comparendos[0].infractor.nombre || '';
            const apellido = comparendos[0].infractor.apellido || '';
            
            // Obtener solo la primera parte de cada uno
            const primerNombre = nombre.split(' ')[0].trim();
            const primerApellido = apellido.split(' ')[0].trim();
            
            nombreInfractor = `${primerNombre} ${primerApellido}`.trim();
            cedulaInfractor = comparendos[0].infractor.numeroDocumento || '';
        }
        
        // Si no se encuentra en los datos, usar el número de documento de la consulta
        if (!cedulaInfractor) {
            cedulaInfractor = documentNumber;
        }
    }
    
    // Actualizar resumen - Vista Desktop
    document.getElementById('comparendos').innerHTML = `<strong>${comparendosReales.length}</strong>`;
    document.getElementById('multas').innerHTML = `<strong>${multas.length}</strong>`;
    document.getElementById('acuerdos').innerHTML = `<strong>${acuerdos.length}</strong>`;
    document.getElementById('total').innerHTML = `<strong>$ ${simitData.totalGeneral?.toLocaleString() || '0'}</strong>`;
    
    // Solo mostrar nombre y cédula si NO es consulta de placa
    if (isPlateQuery) {
        document.getElementById('nombreInfractor').textContent = '';
        document.getElementById('cedulaInfractor').innerHTML = '';
        // Ocultar elementos de nombre y cédula
        const nombreElement = document.getElementById('nombreInfractor').parentElement;
        const cedulaElement = document.getElementById('cedulaInfractor').parentElement;
        if (nombreElement) nombreElement.style.display = 'none';
        if (cedulaElement) cedulaElement.style.display = 'none';
    } else {
        document.getElementById('nombreInfractor').textContent = nombreInfractor;
        document.getElementById('cedulaInfractor').innerHTML = `<strong>${cedulaInfractor}</strong>`;
        // Mostrar elementos de nombre y cédula
        const nombreElement = document.getElementById('nombreInfractor').parentElement;
        const cedulaElement = document.getElementById('cedulaInfractor').parentElement;
        if (nombreElement) nombreElement.style.display = '';
        if (cedulaElement) cedulaElement.style.display = '';
    }
    
    // Actualizar resumen - Vista Móvil
    document.getElementById('comparendosMobile').innerHTML = `<strong>${comparendosReales.length}</strong>`;
    document.getElementById('multasMobile').innerHTML = `<strong>${multas.length}</strong>`;
    document.getElementById('acuerdosMobile').innerHTML = `<strong>${acuerdos.length}</strong>`;
    document.getElementById('totalMobile').innerHTML = `<strong>$ ${simitData.totalGeneral?.toLocaleString() || '0'}</strong>`;
    
    // Solo mostrar nombre y cédula en móvil si NO es consulta de placa
    if (isPlateQuery) {
        document.getElementById('nombreInfractorMobile').textContent = '';
        document.getElementById('cedulaInfractorMobile').innerHTML = '';
        // Ocultar elementos de nombre y cédula en móvil
        const nombreElementMobile = document.getElementById('nombreInfractorMobile').parentElement;
        const cedulaElementMobile = document.getElementById('cedulaInfractorMobile').parentElement;
        if (nombreElementMobile) nombreElementMobile.style.display = 'none';
        if (cedulaElementMobile) cedulaElementMobile.style.display = 'none';
    } else {
        document.getElementById('nombreInfractorMobile').textContent = nombreInfractor;
        document.getElementById('cedulaInfractorMobile').innerHTML = `<strong>${cedulaInfractor}</strong>`;
        // Mostrar elementos de nombre y cédula en móvil
        const nombreElementMobile = document.getElementById('nombreInfractorMobile').parentElement;
        const cedulaElementMobile = document.getElementById('cedulaInfractorMobile').parentElement;
        if (nombreElementMobile) nombreElementMobile.style.display = '';
        if (cedulaElementMobile) cedulaElementMobile.style.display = '';
    }
    
    // Actualizar cursos viales
    const cursosCount = simitData.cursos?.length || 0;
    document.getElementById('linkHistorial').textContent = `Ver historial (${cursosCount})`;
    
    // Generar tabla de resultados
    const tableBody = document.getElementById('resultadosTableBody');
    tableBody.innerHTML = '';
    
    let totalItems = 0;
    let totalValue = 0;
    
    // Procesar comparendos primero
    comparendosReales.forEach((comparendo, index) => {
        const row = createTableRow(comparendo, 'Comparendo', index + 1);
        tableBody.appendChild(row);
        totalItems++;
        totalValue += comparendo.valorPagar || comparendo.valor || 0;
    });
    
    // Procesar multas después
    multas.forEach((multa, index) => {
        const row = createTableRow(multa, 'Multa', index + 1);
        tableBody.appendChild(row);
        totalItems++;
        totalValue += multa.valorPagar || multa.valor || 0;
    });
    
    // Generar vista móvil
    const mobileContainer = document.getElementById('resultadosMobile');
    mobileContainer.innerHTML = '';
    
    // Procesar comparendos para móvil primero
    comparendosReales.forEach((comparendo, index) => {
        const card = createMobileCard(comparendo, 'Comparendo', index + 1);
        mobileContainer.appendChild(card);
    });
    
    // Procesar multas para móvil después
    multas.forEach((multa, index) => {
        const card = createMobileCard(multa, 'Multa', index + 1);
        mobileContainer.appendChild(card);
    });
    
    // Actualizar total final dentro del contenedor con el total real (desktop)
    document.getElementById('totalFinal').innerHTML = `Total (<strong>${totalItems}</strong>): <strong>$ ${totalValue.toLocaleString()}</strong>`;
    
    // Actualizar total final móvil
    const totalFinalMobile = document.getElementById('totalFinalMobile');
    if (totalFinalMobile) {
        totalFinalMobile.innerHTML = `Total (<strong>${totalItems}</strong>): <strong>$ ${totalValue.toLocaleString()}</strong>`;
    }
    
    // Inicializar totales de selección en 0 (desktop)
    document.getElementById('totalAPagar').textContent = '$ 0';
    const totalAPagarH4 = document.querySelector('#totalAPagar').parentElement.querySelector('h4');
    if (totalAPagarH4) {
        totalAPagarH4.innerHTML = `Total a pagar (0): <span id="totalAPagar">$ 0</span>`;
    }
    
    // Inicializar totales de selección en 0 (móvil)
    const totalAPagarMobile = document.getElementById('totalAPagarMobile');
    if (totalAPagarMobile) {
        totalAPagarMobile.textContent = '$ 0';
        const totalAPagarMobileH4 = totalAPagarMobile.parentElement.querySelector('h4');
        if (totalAPagarMobileH4) {
            totalAPagarMobileH4.innerHTML = `Total a pagar (0): <span id="totalAPagarMobile">$ 0</span>`;
        }
    }
    
    // Si no hay resultados, mostrar mensaje
    if (totalItems === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `
            <td colspan="9" class="text-center py-4 text-muted">
                <em class="bx bx-info-circle mr-2"></em>
                No se encontraron multas o comparendos para este documento.
            </td>
        `;
        tableBody.appendChild(emptyRow);
    }
    
    // Agregar event listeners para checkboxes
    setupPaymentCheckboxes();
    
    // Configurar checkbox maestro (seleccionar todos)
    setupSelectAllCheckbox();
}

function createTableRow(item, tipo, numero) {
    const row = document.createElement('tr');
    
    // Obtener información de la infracción
    const infraccion = item.infracciones && item.infracciones.length > 0 ? item.infracciones[0] : {};
    const codigoInfraccion = infraccion.codigoInfraccion || 'N/A';
    const descripcionInfraccion = infraccion.descripcionInfraccion || 'Sin descripción';
    
    // Detectar el tipo correcto basado en los datos
    let tipoReal = tipo;
    let numeroMostrar = numero.toString().padStart(4, '0');
    
    // Si tiene numeroComparendo y estado pendiente, es un comparendo
    if (item.numeroComparendo && (item.estadoComparendo === 'Pendiente' || item.comparendo === true)) {
        tipoReal = 'Comparendo';
        numeroMostrar = item.numeroComparendo;
    }
    // Si tiene numeroResolucion, es una multa
    else if (item.numeroResolucion) {
        tipoReal = 'Multa';
        numeroMostrar = item.numeroResolucion;
    }
    // Si tiene nroCoactivo, usar ese número
    else if (item.nroCoactivo) {
        numeroMostrar = item.nroCoactivo;
    }
    
    // Generar ID único para enlaces
    const tipoId = tipoReal;
    const numeroId = item.numeroResolucion || item.numeroComparendo || numero;
    
    const valorPagar = item.valorPagar || item.valor || 0;
    
    row.innerHTML = `
        <td>
            <span class="numero-link">
                ${numeroMostrar}
            </span><br>
            <small class="text-muted"><strong>${tipoReal}</strong></small><br>
            <small class="text-muted">
                ${item.fechaComparendo ? `Fecha coactivo: ${formatDate(item.fechaComparendo)}` : 
                  item.fechaResolucion ? `Fecha resolución: ${formatDate(item.fechaResolucion)}` : ''}
            </small>
        </td>
        <td>
            <small class="text-muted">No aplica</small>
        </td>
        <td>
            ${item.placa || 'N/A'}
        </td>
        <td>
            ${item.organismoTransito || 'N/A'}
        </td>
        <td style="position: relative;">
            <span class="infraction-code" onclick="toggleInfractionDetails(this, '${descripcionInfraccion}')">
                <i class="bx bx-user mr-1"></i> ${codigoInfraccion}...
            </span>
            <div class="infraction-details" style="display: none;">
                <small class="text-muted">${descripcionInfraccion}</small>
            </div>
        </td>
        <td>
            ${item.estadoCartera || item.estadoComparendo || 'Sin estado'}
        </td>
        <td>
            $ ${(item.valor || 0).toLocaleString()}<br>
            <small class="text-muted">
                ${item.valorIntereses ? `Interés $ ${Math.round(item.valorIntereses).toLocaleString()}` : ''}
            </small>
        </td>
        <td>
            <strong>$ ${(item.valorPagar || item.valor || 0).toLocaleString()}</strong>
            <br>
            <small>
                <a href="#" onclick="showPaymentDetails('${numeroId}')">Detalle Pago</a>
            </small>
        </td>
        <td class="checkbox-container" style="width: 50px; position: relative;">
            <input type="checkbox" class="payment-checkbox-item" data-valor="${valorPagar}" data-tipo="${tipoReal}" data-numero="${numeroMostrar}">
        </td>
    `;
    
    return row;
}

function createMobileCard(item, tipo, numero) {
    const card = document.createElement('div');
    card.className = 'card mb-3 border-0';
    card.style.backgroundColor = '#f8f9fa';
    
    // Obtener información de la infracción
    const infraccion = item.infracciones && item.infracciones.length > 0 ? item.infracciones[0] : {};
    const codigoInfraccion = infraccion.codigoInfraccion || 'N/A';
    const descripcionInfraccion = infraccion.descripcionInfraccion || 'Sin descripción';
    
    // Detectar el tipo correcto basado en los datos
    let tipoReal = tipo;
    let numeroMostrar = numero.toString().padStart(4, '0');
    
    // Si tiene numeroComparendo y estado pendiente, es un comparendo
    if (item.numeroComparendo && (item.estadoComparendo === 'Pendiente' || item.comparendo === true)) {
        tipoReal = 'Comparendo';
        numeroMostrar = item.numeroComparendo;
    }
    // Si tiene numeroResolucion, es una multa
    else if (item.numeroResolucion) {
        tipoReal = 'Multa';
        numeroMostrar = item.numeroResolucion;
    }
    // Si tiene nroCoactivo, usar ese número
    else if (item.nroCoactivo) {
        numeroMostrar = item.nroCoactivo;
    }
    
    // Generar ID único para enlaces
    const tipoId = tipoReal;
    const numeroId = item.numeroResolucion || item.numeroComparendo || numero;
    
    card.innerHTML = `
        <div class="card-body p-3">
            <div class="row mb-2">
                <div class="col-4"><strong>Tipo</strong></div>
                <div class="col-8 text-right">
                    <span class="numero-link">
                        ${numeroMostrar}
                    </span><br>
                    <span><strong>${tipoReal}</strong></span><br>
                    <small class="text-muted">
                        ${item.fechaComparendo ? `Fecha coactivo: ${formatDate(item.fechaComparendo)}` : 
                          item.fechaResolucion ? `Fecha resolución: ${formatDate(item.fechaResolucion)}` : ''}
                    </small>
                </div>
            </div>
            
            <div class="row mb-2 border-bottom pb-2">
                <div class="col-4"><strong>Notificación</strong></div>
                <div class="col-8 text-right">No aplica</div>
            </div>
            
            <div class="row mb-2 border-bottom pb-2">
                <div class="col-4"><strong>Placa</strong></div>
                <div class="col-8 text-right">${item.placa || 'N/A'}</div>
            </div>
            
            <div class="row mb-2 border-bottom pb-2">
                <div class="col-4"><strong>Secretaría</strong></div>
                <div class="col-8 text-right">${item.organismoTransito || 'N/A'}</div>
            </div>
            
            <div class="row mb-2 border-bottom pb-2">
                <div class="col-4"><strong>Infracción</strong></div>
                <div class="col-8 text-right" style="position: relative;">
                    <span class="infraction-code" onclick="toggleInfractionDetails(this, '${descripcionInfraccion}')">
                        <i class="bx bx-user mr-1"></i> ${codigoInfraccion}...
                    </span>
                    <div class="infraction-details" style="display: none;">
                        <small class="text-muted">${descripcionInfraccion}</small>
                    </div>
                </div>
            </div>
            
            <div class="row mb-2 border-bottom pb-2">
                <div class="col-4"><strong>Estado</strong></div>
                <div class="col-8 text-right">${item.estadoCartera || item.estadoComparendo || 'Sin estado'}</div>
            </div>
            
            <div class="row mb-2 border-bottom pb-2">
                <div class="col-4"><strong>Valor</strong></div>
                <div class="col-8 text-right">
                    $ ${(item.valor || 0).toLocaleString()}<br>
                    <small class="text-muted">
                        ${item.valorIntereses ? `Interés $ ${Math.round(item.valorIntereses).toLocaleString()}` : ''}
                    </small>
                </div>
            </div>
            
            <div class="row mb-2 border-bottom pb-2">
                <div class="col-4"><strong>Valor a pagar</strong></div>
                <div class="col-8 text-right">
                    <strong>$ ${(item.valorPagar || item.valor || 0).toLocaleString()}</strong><br>
                    <small>
                        <a href="#" onclick="showPaymentDetails('${numeroId}')">Detalle Pago</a>
                    </small>
                </div>
            </div>
            
            <div class="row">
                <div class="col-12 d-flex align-items-center justify-content-between">
                    <strong>Selecciona para pagar</strong>
                    <div class="mobile-select-button" onclick="toggleMobileSelection(this, '${numeroId}', ${item.valorPagar || item.valor || 0}, '${tipo}', '${numeroMostrar}')">
                        <span class="mobile-select-checkmark"></span>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    return card;
}

// Función getStatusBadgeClass eliminada - ahora el estado se muestra como texto normal

function toggleInfractionDetails(element, descripcion) {
    console.log('toggleInfractionDetails called with:', descripcion);
    const detailsDiv = element.nextElementSibling;
    
    if (!detailsDiv) {
        console.error('No details div found');
        return;
    }
    
    const isVisible = detailsDiv.style.display !== 'none';
    
    // Cerrar otros tooltips abiertos
    document.querySelectorAll('.infraction-details').forEach(div => {
        if (div !== detailsDiv) {
            div.style.display = 'none';
        }
    });
    
    if (isVisible) {
        detailsDiv.style.display = 'none';
        // Obtener solo el código de infracción
        const codigo = element.textContent.replace(/[^A-Z0-9]/g, '').match(/[A-Z]\d+/)?.[0] || 'COD';
        element.innerHTML = `<i class="bx bx-user mr-1"></i> ${codigo}...`;
        // Remover event listener cuando se cierra
        document.removeEventListener('click', closeInfractionTooltips);
    } else {
        detailsDiv.style.display = 'block';
        // Obtener solo el código de infracción
        const codigo = element.textContent.replace(/[^A-Z0-9]/g, '').match(/[A-Z]\d+/)?.[0] || 'COD';
        element.innerHTML = `<i class="bx bx-user mr-1"></i> ${codigo}... <i class="bx bx-chevron-up"></i>`;
        // Añadir event listener para cerrar cuando se hace clic fuera
        setTimeout(() => {
            document.addEventListener('click', closeInfractionTooltips);
        }, 100);
    }
}

function closeInfractionTooltips(event) {
    // Verificar si el clic fue dentro de un tooltip o en un código de infracción
    if (event.target.closest('.infraction-details') || event.target.closest('.infraction-code')) {
        return;
    }
    
    // Cerrar todos los tooltips
    document.querySelectorAll('.infraction-details').forEach(div => {
        div.style.display = 'none';
    });
    
    // Restaurar el texto de todos los códigos de infracción
    document.querySelectorAll('.infraction-code').forEach(code => {
        const codigo = code.textContent.replace(/[^A-Z0-9]/g, '').match(/[A-Z]\d+/)?.[0] || 'COD';
        code.innerHTML = `<i class="bx bx-user mr-1"></i> ${codigo}...`;
    });
    
    // Remover el event listener
    document.removeEventListener('click', closeInfractionTooltips);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    try {
        // Formato esperado: "DD/MM/YYYY HH:MM:SS"
        const parts = dateString.split(' ')[0].split('/');
        if (parts.length === 3) {
            return `${parts[0]}/${parts[1]}/${parts[2]}`;
        }
        return dateString;
    } catch (error) {
        return dateString;
    }
}

function showDetails(tipo, numero) {
    console.log(`Mostrando detalles para ${tipo} #${numero}`);
    // Aquí podrías implementar un modal con más detalles
    alert(`Detalles de ${tipo} #${numero}\n\nFuncionalidad por implementar`);
}

function showPaymentDetails(numero) {
    console.log(`Mostrando detalles de pago para #${numero}`);
    // Aquí podrías implementar la funcionalidad de pago
    alert(`Detalles de pago para #${numero}\n\nFuncionalidad por implementar`);
}

function toggleMobileSelection(button, numeroId, valor, tipo, numeroMostrar) {
    // Toggle del estado del botón
    const isSelected = button.classList.contains('selected');
    
    if (isSelected) {
        // Desmarcar
        button.classList.remove('selected');
        button.querySelector('.mobile-select-checkmark').textContent = '';
        
        // Quitar del array de seleccionados
        selectedItems = selectedItems.filter(item => item.numeroId !== numeroId);
    } else {
        // Marcar
        button.classList.add('selected');
        button.querySelector('.mobile-select-checkmark').textContent = '✓';
        
        // Agregar al array de seleccionados
        selectedItems.push({
            numeroId: numeroId,
            valor: valor,
            tipo: tipo,
            numeroMostrar: numeroMostrar
        });
    }
    
    // Actualizar totales
    updateTotals();
    
    console.log('Elementos seleccionados:', selectedItems);
}

function updateTotals() {
    // Calcular total de elementos seleccionados
    let totalSelected = 0;
    let selectedCount = 0;
    
    selectedItems.forEach(item => {
        totalSelected += item.valor;
        selectedCount++;
    });
    
    // Actualizar solo el total de selección que está fuera del recuadro (desktop)
    const totalAPagarElement = document.getElementById('totalAPagar');
    
    if (totalAPagarElement) {
        totalAPagarElement.textContent = `$ ${totalSelected.toLocaleString()}`;
        // Actualizar también el título del h4 - buscar el h4 parent
        const h4Parent = totalAPagarElement.closest('div').querySelector('h4');
        if (h4Parent) {
            h4Parent.innerHTML = `Total a pagar (${selectedCount}): <span id="totalAPagar">$ ${totalSelected.toLocaleString()}</span>`;
        }
    }
    
    // Actualizar también el total de selección móvil
    const totalAPagarMobile = document.getElementById('totalAPagarMobile');
    if (totalAPagarMobile) {
        totalAPagarMobile.textContent = `$ ${totalSelected.toLocaleString()}`;
        const h4ParentMobile = totalAPagarMobile.closest('div').querySelector('h4');
        if (h4ParentMobile) {
            h4ParentMobile.innerHTML = `Total a pagar (${selectedCount}): <span id="totalAPagarMobile">$ ${totalSelected.toLocaleString()}</span>`;
        }
    }
    
    // El totalFinal (dentro del contenedor) mantiene el total real de las multas, NO se actualiza con selecciones
    
    // Habilitar/deshabilitar botón de pagar
    const btnPagar = document.getElementById('btnPagar');
    const btnPagarLink = document.getElementById('btnPagarLink');
    
    if (btnPagar && btnPagarLink) {
        if (selectedCount === 0) {
            // Mostrar botón deshabilitado
            btnPagar.style.display = 'block';
            btnPagar.disabled = true;
            btnPagarLink.style.display = 'none';
        } else {
            // Mostrar enlace habilitado
            btnPagar.style.display = 'none';
            btnPagarLink.style.display = 'block';
            
            // Configurar evento de clic para el enlace
            btnPagarLink.onclick = function(event) {
                // Guardar datos de pago en localStorage
                const paymentData = {
                    items: selectedItems,
                    total: selectedItems.reduce((sum, item) => sum + item.valor, 0),
                    timestamp: new Date().toISOString()
                };
                localStorage.setItem('paymentData', JSON.stringify(paymentData));
                
                // El enlace navegará automáticamente sin JavaScript
                return true;
            };
        }
    }
    
    console.log(`Total seleccionado: ${selectedCount} items = $ ${totalSelected.toLocaleString()}`);
}

function setupAdditionalButtons() {
    // Los botones "Guardar estado" y "Ver historial" ahora son solo visuales
    // Sin funcionalidad de click
}

function downloadEstadoCuenta() {
    // Obtener datos de la consulta
    const simitData = sessionStorage.getItem('simitData');
    const documentNumber = sessionStorage.getItem('documentNumber');
    
    if (!simitData || !documentNumber) {
        alert('No hay datos disponibles para descargar');
        return;
    }
    
    try {
        const data = JSON.parse(simitData);
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `simit_estado_cuenta_${documentNumber}_${timestamp}.json`;
        
        // Crear archivo para descarga
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        // Crear elemento de descarga
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        
        // Limpiar
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log('Estado de cuenta descargado:', filename);
    } catch (error) {
        console.error('Error al descargar estado de cuenta:', error);
        alert('Error al descargar el estado de cuenta');
    }
}

function showHistorialCursos() {
    // Obtener datos de cursos
    const simitData = sessionStorage.getItem('simitData');
    
    if (!simitData) {
        alert('No hay datos de cursos disponibles');
        return;
    }
    
    try {
        const data = JSON.parse(simitData);
        const cursos = data.data?.cursos || [];
        
        if (cursos.length === 0) {
            alert('No hay cursos registrados para este documento');
            return;
        }
        
        // Crear contenido del modal o ventana con los cursos
        let cursosHtml = '<h4>Historial de Cursos</h4><ul>';
        cursos.forEach((curso, index) => {
            cursosHtml += `<li>Curso ${index + 1}: ${curso.descripcion || 'Sin descripción'}</li>`;
        });
        cursosHtml += '</ul>';
        
        // Por ahora mostrar en alert (se puede mejorar con un modal)
        alert(`Historial de Cursos\n\nTotal de cursos: ${cursos.length}\n\nDetalle: Ver en consola`);
        console.log('Historial de cursos:', cursos);
    } catch (error) {
        console.error('Error al obtener historial de cursos:', error);
        alert('Error al obtener el historial de cursos');
    }
}

// Configurar funcionalidad del checkbox maestro (seleccionar todos)
function setupSelectAllCheckbox() {
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            const paymentCheckboxes = document.querySelectorAll('.payment-checkbox-item');
            
            paymentCheckboxes.forEach(checkbox => {
                checkbox.checked = this.checked;
            });
            
            // Actualizar el total a pagar
            // Usar la función que ya existe para calcular el total
            const event = new Event('change');
            if (paymentCheckboxes.length > 0) {
                paymentCheckboxes[0].dispatchEvent(event);
            }
        });
    }
}