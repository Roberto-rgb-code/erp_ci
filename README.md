# ERP - Sistema de Gestión Empresarial

ERP educativo con **Punto de Venta**, **Clientes**, **Nóminas**, **Inventario**, **Almacenes** y **Productos**.  
Proyecto listo para clonar, levantar con Docker y analizar temas de seguridad en BD, backend y frontend.

---

## Requisitos previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y en ejecución
- Git

---

## Clonar y levantar el proyecto

### 1. Clonar el repositorio

```bash
git clone https://github.com/Roberto-rgb-code/erp_ci.git
cd erp_ci
```

### 1.1. Abrir el proyecto en tu editor

Abre la carpeta del proyecto en **VS Code**, **Cursor** o tu editor habitual:

```bash
code .
# o
cursor .
```

### 2. Levantar todos los servicios

```bash
docker compose up -d --build
```

### 3. Esperar a que todo arranque

Espera unos **30–40 segundos** para que Postgres, el backend y el frontend estén listos.

### 4. Abrir el ERP en el navegador

| Qué abrir | URL |
|-----------|-----|
| **ERP (aplicación)** | http://localhost:5173 |
| **API (backend)** | http://localhost:3000/api |
| **pgAdmin** | http://localhost:5050 |

---

## Credenciales

| Servicio | Usuario | Contraseña |
|----------|---------|------------|
| **pgAdmin** | admin@example.com | admin123 |
| **PostgreSQL** | erp_user | erp_secret |
| **Base de datos** | - | erp_db |

---

## Conectar pgAdmin a PostgreSQL

### Opción A: pgAdmin en Docker (http://localhost:5050)

1. Abre http://localhost:5050 e inicia sesión con `admin@example.com` / `admin123`
2. Clic derecho en **Servers** → **Register** → **Server**
3. Pestaña **General**: Nombre = `ERP Local`
4. Pestaña **Connection**:
   - **Host**: `postgres` *(importante: nombre del servicio, no localhost)*
   - **Port**: 5432
   - **Username**: erp_user
   - **Password**: erp_secret
   - **Database**: erp_db

### Opción B: pgAdmin instalado localmente (Windows)

1. Abre pgAdmin
2. Clic derecho en **Servers** → **Register** → **Server**
3. Pestaña **General**: Nombre = `ERP Local`
4. Pestaña **Connection**:
   - **Host**: `127.0.0.1`
   - **Port**: 5432
   - **Username**: erp_user
   - **Password**: erp_secret
   - **Database**: erp_db

### Si la contraseña no funciona

**Opción 1 – Reset completo** (recomendado si no importa perder datos):

```bash
docker compose down -v
docker compose up -d
```

Espera ~30 segundos y vuelve a conectar.

**Opción 2 – Solo actualizar contraseña** (mantiene los datos):

```bash
docker exec -it erp_postgres psql -U postgres -d erp_db -c "ALTER USER erp_user WITH PASSWORD 'erp_secret';"
```

---

## Documentación de seguridad

Para analizar temas de seguridad en clase, ver **[TEMAS_SEGURIDAD.md](./TEMAS_SEGURIDAD.md)**.

---

## Módulos del ERP

- **Dashboard** – Resumen de productos, clientes, almacenes y ventas
- **Punto de Venta (POS)** – Ventas rápidas con carrito
- **Clientes** – CRUD de clientes
- **Productos** – Catálogo con SKU, precio y costo
- **Almacenes** – Gestión de almacenes
- **Inventario** – Stock por almacén y alertas de mínimo
- **Nóminas** – Empleados y nóminas

---

## Comandos útiles

```bash
# Ver logs de los servicios
docker compose logs -f

# Parar todo
docker compose down

# Parar y borrar la base de datos (reset completo)
docker compose down -v
```

---

## Estructura del proyecto

```
├── backend/          # NestJS (API)
├── frontend/         # React + Vite + Tailwind (UI)
├── db/
│   └── init.sql     # Schema + datos iniciales
└── docker-compose.yml
```

---

## Datos precargados

La base de datos incluye datos de ejemplo:

- 5 productos (laptop, mouse, teclado, monitor, webcam)
- 2 almacenes
- 3 clientes
- 2 empleados y nóminas de ejemplo
- Inventario con stock
- 1 venta de ejemplo
