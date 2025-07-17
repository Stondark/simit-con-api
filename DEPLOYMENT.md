# Guía de Despliegue SIMIT-V2

## Despliegue en Replit (Recomendado)

### Método 1: Importar desde GitHub

1. **Subir a GitHub**:
   - Descomprime el archivo `SIMIT-V2.tar.gz`
   - Crea un nuevo repositorio en GitHub
   - Sube todos los archivos al repositorio

2. **Importar en Replit**:
   - Ve a [replit.com](https://replit.com)
   - Clic en "Create Repl"
   - Selecciona "Import from GitHub"
   - Pega la URL de tu repositorio
   - Replit configurará automáticamente todo

3. **Configuración Automática**:
   - Replit detectará `pyproject.toml`
   - Instalará dependencias automáticamente
   - Configurará PostgreSQL automáticamente
   - Establecerá variables de entorno

4. **Ejecutar**:
   - Presiona "Run"
   - El servidor iniciará en puerto 5000
   - Accede a tu aplicación

### Método 2: Subir Archivos Directamente

1. **Crear Nuevo Repl**:
   - Crea un nuevo Repl de Python
   - Selecciona Python 3.11

2. **Subir Archivos**:
   - Descomprime `SIMIT-V2.tar.gz`
   - Arrastra todos los archivos al Repl
   - Replit instalará dependencias automáticamente

3. **Configurar Base de Datos**:
   - Ve a la pestaña "Database"
   - Activa PostgreSQL
   - La variable `DATABASE_URL` se configurará automáticamente

4. **Ejecutar**:
   - El comando de run está pre-configurado en `replit.toml`
   - Presiona "Run"

## Configuración Post-Despliegue

### 1. Verificar Funcionamiento

Accede a estas URLs para verificar:
- `/` - Página principal
- `/health` - Estado del servidor
- `/api/v1/status` - Status de la API
- `/zargo33` - Panel administrativo

### 2. Configurar Panel Administrativo

1. Accede a `/zargo33`
2. Configura el código QR para pagos
3. Verifica las estadísticas del sistema
4. Prueba el sistema de bloqueo de IPs

### 3. Configurar Dominio (Opcional)

En Replit:
1. Ve a la pestaña "Domains"
2. Configura un dominio personalizado
3. Actualiza la configuración si es necesario

## Funcionalidades Incluidas

### ✅ Sistema de Consultas
- Consulta automática con SIMIT
- Conversión automática a mayúsculas
- Detección de placas vs cédulas
- Resultados organizados y responsivos

### ✅ Sistema de Pagos
- Códigos QR dinámicos
- Integración con PSE
- Configuración desde panel admin
- Responsive design

### ✅ Panel Administrativo
- Monitoreo en tiempo real
- Gestión de IPs bloqueadas
- Estadísticas de uso
- Configuración de QR
- Logs del sistema

### ✅ Base de Datos
- PostgreSQL configurado
- Tablas optimizadas
- Índices para performance
- Backup automático de Replit

### ✅ Seguridad
- Validación de entrada
- Sistema de bloqueo de IPs
- Headers de seguridad
- Sanitización de datos

## Resolución de Problemas

### Problema: Servidor no inicia
**Solución**: Verifica que todas las dependencias estén instaladas:
```bash
pip install -r requirements.txt
```

### Problema: Base de datos no conecta
**Solución**: 
1. Verifica que PostgreSQL esté activado en Replit
2. Revisa que `DATABASE_URL` esté configurada
3. Reinicia el Repl

### Problema: Archivos estáticos no cargan
**Solución**:
1. Verifica que la carpeta `static/` esté presente
2. Comprueba las rutas en `main.py`
3. Reinicia el servidor

### Problema: Panel admin no funciona
**Solución**:
1. Verifica que la ruta `/zargo33` esté configurada
2. Comprueba que `static/admin.html` exista
3. Revisa los logs del servidor

## Mantenimiento

### Logs
- Los logs se muestran en la consola de Replit
- Monitorea errores regularmente
- Usa el panel admin para estadísticas

### Backups
- Replit hace backup automático
- Puedes exportar el código cuando quieras
- La base de datos se respalda automáticamente

### Actualizaciones
- Modifica archivos directamente en Replit
- Los cambios se aplican inmediatamente
- Reinicia el servidor si es necesario

## Soporte Técnico

### Documentación
- `README.md` - Información general
- `replit.md` - Historial de cambios
- Comentarios en el código

### Estructura Clara
- Código organizado en módulos
- Configuración centralizada
- Estilos separados por página

### Monitoreo
- Panel administrativo completo
- Logs estructurados
- Estadísticas en tiempo real

## Notas Importantes

1. **Puerto**: El sistema usa puerto 5000 por defecto
2. **Variables de Entorno**: Se configuran automáticamente en Replit
3. **Dominio**: Usa el dominio .replit.app o configura uno personalizado
4. **Seguridad**: Sistema de bloqueo de IPs incluido
5. **Responsive**: Funciona en móvil y desktop

## Éxito del Despliegue

Si todo funciona correctamente, deberías ver:
- ✅ Página principal cargando
- ✅ Consultas funcionando
- ✅ Panel admin accesible
- ✅ Sistema de pagos operativo
- ✅ Base de datos conectada

**¡Tu sistema SIMIT-V2 está listo para usar!**