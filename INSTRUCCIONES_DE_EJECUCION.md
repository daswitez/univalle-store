# Guía de Ejecución: Univalle Store

Este documento contiene las instrucciones paso a paso para levantar el entorno de desarrollo del proyecto (Base de datos en Docker, Backend en Laravel y Frontend en React + Vite), así como los comandos para apagar el entorno de forma segura.

---

## 1. Requisitos Previos

Asegúrate de tener instalados en tu máquina:
- **Docker** y **Docker Compose**
- **Node.js** (v18 o superior) y **npm**
- **PHP** / **Composer** (opcional localmente, ya que Docker maneja el backend de la app, pero recomendado)

---

## 2. Iniciar el Entorno Backend (Docker)

El proyecto utiliza Docker para levantar contenedores que alojan la base de datos PostgreSQL y la aplicación Laravel.

**Paso 1: Levantar los contenedores**  
Ejecuta el siguiente comando en la raíz del proyecto para construir y arrancar los contenedores en segundo plano (`-d` significa detached mode):

```bash
docker-compose up -d --build
```

**Paso 2: Preparar la Base de Datos**  
Una vez que los contenedores estén corriendo, debes correr las migraciones (creación de tablas) y los seeders (población de datos de prueba, como los productos del store):

```bash
docker-compose exec app php artisan migrate --seed
```

> **Nota de Acceso:** La API/Backend estará disponible en `http://localhost:8000`.  
> Si necesitas conectarte directamente a la base de datos desde tu máquina (ej. DBeaver o PgAdmin), los datos son: `127.0.0.1:55432`, base de datos: `univalle_store`, usuario: `univalle`, password: `secret`.

---

## 3. Iniciar el Entorno Frontend (React + Vite)

El frontend requiere tener instaladas las dependencias de Node y luego arrancar el servidor de desarrollo de Vite.

**Paso 1: Instalar dependencias (solo si no lo has hecho)**  
```bash
npm install
```

**Paso 2: Compilar y observar cambios en tiempo real**  
```bash
npm run dev
```

> **Nota de Acceso:** El servidor de Vite generará una URL local, por lo general `http://localhost:5173/`. Sin embargo, debido a cómo funciona el plugin de Laravel-Vite, **debes visualizar la aplicación abriendo tu navegador en `http://localhost:8000`** (el puerto que provee Docker para Laravel). Vite inyectará los estilos y el código React de forma automática en las vistas de Blade.

---

## 4. Detener y Bajar el Entorno (Docker)

Cuando termines de trabajar y quieras liberar los recursos de tu máquina, debes apagar los contenedores. 

**Para detener el Frontend:**  
Simplemente presiona `Ctrl + C` (o `Cmd + C`) en la terminal donde tienes corriendo `npm run dev`.

**Para detener el Backend (Docker):**  
Ejecuta el siguiente comando en la raíz del proyecto. Esto detendrá los contenedores y removerá las redes creadas, pero **preservará los datos** de tu base de datos en los volúmenes configurados:

```bash
docker-compose down
```

**Para detener y ELIMINAR los volúmenes de datos (Precaución):**  
Si por algún motivo necesitas reiniciar la base de datos desde cero borrando todos los datos guardados:

```bash
docker-compose down -v
```

---

## Comandos Útiles de Resumen

| Tarea | Comando |
| :--- | :--- |
| **Iniciar todo (Docker)** | `docker-compose up -d` |
| **Poblar DB fresca** | `docker-compose exec app php artisan migrate:fresh --seed` |
| **Correr tests (Backend)** | `docker-compose exec app php artisan test` |
| **Ejecutar Frontend** | `npm run dev` |
| **Construir Producción**| `npm run build` |
| **Apagar todo** | `docker-compose down` |
