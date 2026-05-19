# Univalle Store

Ecommerce base para una tienda de productos institucionales de Univalle, sede Santa Cruz.

## Stack

- Laravel 13
- React 19 con Vite
- Tailwind CSS 4
- PostgreSQL en Docker

## Levantar el proyecto

```bash
docker-compose up -d --build
docker-compose exec app php artisan migrate --seed
npm run dev
```

Luego abre `http://localhost:8000`.

## Base de datos

La configuracion de Laravel dentro de Docker usa:

- Host: `postgres`
- Puerto: `5432`
- Database: `univalle_store`
- Usuario: `univalle`
- Password: `secret`

Para conectarte desde una herramienta en tu maquina, usa `127.0.0.1:55432`.

## Scripts utiles

```bash
npm run build
docker-compose exec app php artisan test
docker-compose exec app php artisan migrate:fresh --seed
```
