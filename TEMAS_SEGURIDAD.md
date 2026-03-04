# Temas de Seguridad - ERP Educativo

Guía para analizar y discutir en clase los aspectos de seguridad de este proyecto.

---

## 1. Seguridad de Base de Datos (PostgreSQL)

### Conexión
- **SSL/TLS**: En producción, las conexiones a PostgreSQL deben usar cifrado. En desarrollo local puede estar deshabilitado.
- **Puerto 5432**: Evitar exponer el puerto 5432 al host salvo cuando sea necesario (ej. pgAdmin local). En Docker, el puerto está mapeado; en producción podría restringirse solo a la red interna.

### Usuarios y roles
- **Principio de mínimo privilegio**: Cada usuario debe tener solo los permisos necesarios.
- **Roles por aplicación**: Crear roles específicos (ej. `erp_app` con SELECT/INSERT/UPDATE solo en tablas necesarias, sin DROP ni ALTER).
- **Usuario de solo lectura**: Para análisis en pgAdmin, usar un rol con solo SELECT en tablas de lectura.

### SQL Injection
- **Consultas parametrizadas**: Siempre usar placeholders (`?`, `$1`, etc.) en lugar de concatenar strings.
- **Ejemplo MALO**:
  ```sql
  -- NUNCA hacer esto
  SELECT * FROM customers WHERE email = '" + userInput + "'
  ```
- **Ejemplo BUENO** (TypeORM/NestJS):
  ```typescript
  this.repo.findOne({ where: { email: userInput } })
  // O con query builder:
  this.repo.createQueryBuilder()
    .where('email = :email', { email: userInput })
  ```

### Contraseñas
- No almacenar contraseñas en código ni en archivos versionados.
- Usar variables de entorno en Docker (`POSTGRES_PASSWORD`, `DATABASE_URL`).
- No subir `.env` a Git; usar `.env.example` como plantilla sin valores reales.

### Backups
- Definir dónde se guardan los backups (disco, almacenamiento externo).
- Permisos restringidos en los archivos de backup.
- Política de retención (ej. diarios 7 días, semanales 4 semanas).

### Datos sensibles
- **En reposo**: Cifrado a nivel de disco o de columna (opcional en el ejemplo).
- **En tránsito**: Usar SSL para la conexión a la BD.

### Auditoría
- Logs de conexiones (quién se conectó, cuándo).
- Logs de queries sensibles (INSERT, UPDATE, DELETE) mediante extensiones como `pgaudit` o triggers personalizados.

---

## 2. Seguridad en Backend (NestJS)

### Validación y sanitización
- Validar y sanitizar todas las entradas con `class-validator` y `class-transformer`.
- No confiar en datos del cliente.

### Autenticación y autorización
- **Autenticación**: JWT o sesiones seguras.
- **Autorización**: Comprobar roles/permisos antes de ejecutar acciones (ej. solo admin puede borrar).

### Headers de seguridad
- **CORS**: Configurar orígenes permitidos, no `*` en producción.
- **CSP** (Content-Security-Policy): Restringir fuentes de scripts y estilos.
- Headers como `X-Content-Type-Options`, `X-Frame-Options`, etc.

### Rate limiting
- Limitar peticiones por IP para evitar ataques de fuerza bruta y DoS.

### Manejo de errores
- No exponer detalles internos (stack traces, rutas) al cliente.
- Respuestas genéricas en producción; logs detallados solo en servidor.

### Variables de entorno
- Usar variables de entorno para secretos, conexión a DB, claves JWT, etc.
- No hardcodear credenciales.

---

## 3. Seguridad en Frontend (React)

### Almacenamiento de tokens
- Evitar guardar tokens sensibles en `localStorage` sin criterio; puede ser leído por cualquier script.
- Preferir `httpOnly` cookies cuando sea posible (el backend las envía y el JS no puede acceder).

### CORS
- El backend debe configurar CORS correctamente (orígenes permitidos explícitos).

### Validación
- Validación en frontend para UX (feedback inmediato).
- Validación **obligatoria** en backend; nunca depender solo del front.

### XSS (Cross-Site Scripting)
- No insertar HTML no sanitizado.
- React escapa por defecto; evitar `dangerouslySetInnerHTML` con contenido de usuario.

### HTTPS
- En producción, usar siempre HTTPS.
- En Docker/local se puede simular con un proxy reverso (nginx con SSL) o comentar el concepto.

---

## 4. Facilidad de clonado y uso

- **README principal**: Requisitos (Docker, Docker Compose), `git clone`, `docker compose up`, URLs y credenciales.
- **`.env.example`**: Plantilla sin valores reales; el usuario copia a `.env` y rellena.
- **`.gitignore`**: Ignorar `.env`, `node_modules`, logs, datos sensibles.
- **Usuario de solo lectura** (opcional): Script `init.sql` que cree un rol `erp_lector` con SELECT para análisis en pgAdmin.

---

## Ejercicios sugeridos en clase

1. En pgAdmin: revisar usuarios, roles y permisos.
2. Buscar en el código del backend: ¿dónde se usan consultas parametrizadas?
3. Revisar si hay variables de entorno para la BD.
4. Probar un intento de SQL injection en un endpoint (sin explotarlo).
5. Comprobar headers de respuesta del API con DevTools.
6. Ver cómo se guarda el estado de autenticación en el frontend.
