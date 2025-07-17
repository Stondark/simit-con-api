# Configuración GitHub para SIMIT-V2

## Pasos para Subir a GitHub

### 1. Descomprimir el Archivo
```bash
tar -xzf SIMIT-V2.tar.gz
cd SIMIT-V2-backup
```

### 2. Crear Repositorio en GitHub
1. Ve a [github.com](https://github.com)
2. Clic en "New repository"
3. Nombre: `SIMIT-V2`
4. Descripción: `Sistema de Consulta y Pagos SIMIT con FastAPI`
5. Público o Privado según tu preferencia
6. NO marcar "Add a README file" (ya incluido)
7. Clic en "Create repository"

### 3. Subir Código al Repositorio
```bash
git init
git add .
git commit -m "Initial commit: SIMIT-V2 Sistema completo"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/SIMIT-V2.git
git push -u origin main
```

### 4. Importar en Nueva Cuenta de Replit
1. Ve a [replit.com](https://replit.com)
2. Clic en "Create Repl"
3. Selecciona "Import from GitHub"
4. Pega la URL: `https://github.com/TU-USUARIO/SIMIT-V2`
5. Replit configurará automáticamente todo

## Archivos Incluidos en el Backup

### ✅ Archivos Principales
- `main.py` - Aplicación FastAPI principal
- `config.py` - Configuración del sistema
- `models.py` - Modelos de base de datos
- `pyproject.toml` - Dependencias Python
- `replit.toml` - Configuración de Replit
- `Procfile` - Configuración de despliegue

### ✅ Carpeta API
- `api/__init__.py`
- `api/models.py` - Modelos Pydantic
- `api/routes.py` - Rutas de la API
- `api/services.py` - Servicios SIMIT

### ✅ Carpeta Static
- `static/css/styles.css` - Estilos personalizados
- `static/js/simit-consulta.js` - JavaScript principal
- `static/js/pay.js` - JavaScript de pagos
- `static/admin.html` - Panel administrativo
- `static/detail.html` - Página de resultados
- `static/pay.html` - Página de pagos
- `static/index.html` - Página principal
- `static/images/` - Imágenes del sistema

### ✅ Documentación
- `README.md` - Documentación completa
- `DEPLOYMENT.md` - Guía de despliegue
- `.gitignore` - Archivos a ignorar en Git

## Funcionalidades Incluidas

### 🔧 Sistema Core
- ✅ Consulta automática SIMIT con CAPTCHA
- ✅ Conversión automática a mayúsculas
- ✅ Detección de placas vs cédulas
- ✅ Sistema de pagos con QR
- ✅ Panel administrativo completo

### 🔧 Base de Datos
- ✅ Modelos PostgreSQL optimizados
- ✅ Migraciones automáticas
- ✅ Índices para performance
- ✅ Backup automático

### 🔧 Seguridad
- ✅ Sistema de bloqueo de IPs
- ✅ Validación de entrada
- ✅ Headers de seguridad
- ✅ Sanitización de datos

### 🔧 Interfaz
- ✅ Responsive design
- ✅ Espaciado corregido para móvil
- ✅ Estilos específicos por página
- ✅ Compatibilidad cross-browser

## Configuración Post-Importación

### 1. Verificar Dependencias
Replit instalará automáticamente todas las dependencias de `pyproject.toml`:
- FastAPI
- PostgreSQL drivers
- Uvicorn
- Pydantic
- Requests
- Y más...

### 2. Base de Datos
Replit configurará automáticamente PostgreSQL y la variable `DATABASE_URL`

### 3. Ejecutar
Simplemente presiona "Run" - todo está pre-configurado

## URLs Importantes

Después del despliegue, tendrás acceso a:
- `/` - Página principal
- `/detail` - Resultados de consulta
- `/pay` - Página de pagos
- `/zargo33` - Panel administrativo
- `/health` - Estado del servidor
- `/api/v1/status` - Status de la API

## Notas Importantes

1. **Archivos Limpiados**: Se excluyeron archivos temporales, logs y assets innecesarios
2. **Configuración Optimizada**: Todos los archivos están listos para producción
3. **Documentación Completa**: Incluye guías detalladas de despliegue y uso
4. **Compatibilidad**: Funciona en cualquier cuenta de Replit
5. **Escalabilidad**: Configurado para Replit Autoscale

## Soporte

Si necesitas ayuda:
1. Revisa `README.md` para información general
2. Consulta `DEPLOYMENT.md` para problemas de despliegue
3. Verifica los logs en Replit console
4. Usa el panel administrativo para monitoreo

**¡Tu sistema SIMIT-V2 está listo para ser desplegado en cualquier cuenta de Replit!**