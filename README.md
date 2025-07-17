# SIMIT-V2 - Sistema de Consulta y Pagos

## Descripción

SIMIT-V2 es un sistema completo de consulta y pagos para el Sistema Integral de Multas e Impuestos de Tránsito (SIMIT) de Colombia. Desarrollado con FastAPI y PostgreSQL, incluye un panel administrativo avanzado para monitoreo y gestión.

## Características Principales

- **Consulta Automática**: Integración completa con la API de SIMIT con resolución automática de CAPTCHA
- **Conversión Automática**: Conversión automática de entrada a mayúsculas para compatibilidad con SIMIT
- **Panel Administrativo**: Monitoreo en tiempo real de consultas y gestión de IPs bloqueadas
- **Sistema de Pagos**: Interfaz QR personalizable para pagos con PSE
- **Base de Datos**: Persistencia completa con PostgreSQL
- **Responsive Design**: Interfaz optimizada para desktop y móvil

## Tecnologías Utilizadas

- **Backend**: FastAPI, Python 3.11
- **Base de Datos**: PostgreSQL
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Servidor**: Uvicorn ASGI
- **Autenticación**: Sistema de bloqueo de IPs
- **Monitoreo**: Sistema de logs y estadísticas en tiempo real

## Instalación Rápida en Replit

1. **Importar desde GitHub**:
   - Crea un nuevo Repl en Replit
   - Selecciona "Import from GitHub"
   - Pega la URL de tu repositorio

2. **Configuración Automática**:
   - Replit detectará automáticamente el `pyproject.toml`
   - Las dependencias se instalarán automáticamente
   - La base de datos PostgreSQL se configurará automáticamente

3. **Ejecutar**:
   - Simplemente presiona "Run" 
   - El servidor se iniciará en el puerto 5000

## Estructura del Proyecto

```
SIMIT-V2/
├── api/                    # Módulos de la API
│   ├── __init__.py
│   ├── models.py          # Modelos Pydantic
│   ├── routes.py          # Rutas de la API
│   └── services.py        # Lógica de negocio
├── static/                # Archivos estáticos
│   ├── css/
│   │   └── styles.css     # Estilos personalizados
│   ├── js/
│   │   ├── simit-consulta.js
│   │   └── pay.js
│   ├── images/
│   ├── admin.html         # Panel administrativo
│   ├── detail.html        # Página de resultados
│   └── pay.html           # Página de pagos
├── main.py               # Aplicación principal
├── config.py             # Configuración
├── models.py             # Modelos de base de datos
├── pyproject.toml        # Dependencias
├── replit.toml           # Configuración de Replit
└── README.md
```

## Características Técnicas

### API Endpoints

- `GET /` - Página principal
- `POST /api/v1/consulta` - Consulta SIMIT
- `GET /detail` - Resultados de consulta
- `GET /pay` - Página de pagos
- `GET /zargo33` - Panel administrativo
- `GET /health` - Estado del servidor

### Panel Administrativo

El panel administrativo (`/zargo33`) incluye:

- **Monitoreo de Consultas**: Vista en tiempo real de todas las consultas
- **Gestión de IPs**: Bloqueo y desbloqueo de direcciones IP
- **Estadísticas**: Métricas de uso y rendimiento
- **Configuración QR**: Gestión de códigos QR para pagos
- **Logs del Sistema**: Visualización de logs y errores

### Base de Datos

Tablas principales:
- `query_logs`: Registro de todas las consultas
- `query_stats`: Estadísticas del sistema
- `blocked_ips`: IPs bloqueadas
- `qr_config`: Configuración de códigos QR

### Funcionalidades Avanzadas

1. **Conversión Automática**: Todo input se convierte a mayúsculas automáticamente
2. **Detección de Placas**: Oculta información personal en consultas de placas
3. **Sistema de Bloqueo**: Bloqueo inteligente de IPs con mensajes personalizados
4. **Responsive Design**: Optimizado para todas las pantallas
5. **Monitoreo en Tiempo Real**: Actualización automática de estadísticas

## Configuración de Entorno

El sistema usa las siguientes variables de entorno:

```bash
DATABASE_URL=postgresql://...  # Configurado automáticamente por Replit
PORT=5000                      # Puerto del servidor
DEBUG=False                    # Modo debug
```

## Seguridad

- Validación de entrada con Pydantic
- Sanitización de datos
- Sistema de bloqueo de IPs
- Headers de seguridad
- Manejo seguro de cookies de SIMIT

## Rendimiento

- Servidor ASGI de alta performance
- Conexiones de base de datos optimizadas
- Caché de consultas recientes
- Compresión de respuestas
- Logs estructurados

## Soporte

Sistema probado y funcional con:
- Consultas de cédulas y placas
- Pagos con códigos QR
- Monitoreo administrativo completo
- Compatibilidad móvil y desktop

## Licencia

Proyecto desarrollado para uso interno. Todos los derechos reservados.

## Versión

**SIMIT-V2** - Sistema completo y optimizado para producción
Última actualización: 2025-07-17