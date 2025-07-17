import { URL_SERVER } from './config.js';

// Función para cargar la imagen QR desde /settings
async function loadQRImage() {
    try {
        const response = await fetch(`${URL_SERVER}/settings`);
        const { data } = await response.json();

        if (data.qrImage) {
            const qrImageElement = document.getElementById('qrImagePreview');
            if (qrImageElement) {
                qrImageElement.src = data.qrImage;
                qrImageElement.alt = 'QR Code';
                qrImageElement.style.display = 'block';
            }
        }

        // Actualizar título y subtítulo dinámicamente
        if (data.title) {
            const titleElement = document.getElementById('qrTitle');
            if (titleElement) {
                titleElement.textContent = data.title;
            }
        }

        if (data.subtitle) {
            const subtitleElement = document.getElementById('qrSubtitle');
            if (subtitleElement) {
                subtitleElement.textContent = data.subtitle;
            }
        }
    } catch (error) {
        console.error('Error al cargar la imagen QR:', error);
    }
}

// Ejecutar la función cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    loadQRImage();

    // Obtener los datos de pago del localStorage
    const paymentData = localStorage.getItem('paymentData');
    const valorTotal1 = document.getElementById('valorTotal1');
    
    if (valorTotal1 && paymentData) {
        try {
            const data = JSON.parse(paymentData);
            const total = data.total || 0;
            valorTotal1.textContent = `$ ${total.toLocaleString('es-CO')}`;
            console.log('Total cargado en página de pago:', total);
        } catch (error) {
            console.error('Error al obtener datos de pago:', error);
            valorTotal1.textContent = '$ 0';
        }
    } else {
        valorTotal1.textContent = '$ 0';
    }
});
