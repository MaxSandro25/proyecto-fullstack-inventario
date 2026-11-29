# Sistema de Gestión de Ventas e Inventario (Full Stack)

Proyecto desarrollado para el **Proceso de Aprendizaje 4 – Programación Web Avanzada**. Consiste en un backend centralizado con API REST y dos aplicaciones frontend independientes según el rol de usuario, desplegadas en la nube.

## Enlaces Desplegados
- **API Backend (Render):** https://proyecto-fullstack-inventario.onrender.com
- **Panel Administrativo (Angular 16 - Vercel):** https://proyecto-fullstack-inventario.vercel.app
- **Plataforma de Clientes (Next.js - Vercel):** https://proyecto-fullstack-inventario-gwaj.vercel.app/

## Arquitectura y Stack Tecnológico
- **Base de Datos:** MongoDB Atlas (Mongoose ODM).
- **Backend (`/backend`):** Node.js, Express, TypeScript, JWT (autenticación y roles) y bcryptjs.
- **Frontend Admin (`/frontend-angular`):** Angular 16, TypeScript, Reactive Forms, HttpClient y Route Guards.
- **Frontend Clientes (`/frontend-nextjs`):** Next.js (App Router), React, TypeScript, Context API y Tailwind CSS.

## Instalación y Ejecución Local
1. Clonar el repositorio: `git clone https://github.com`
2. **Backend:** Entrar a `/backend`, crear `.env` con `PORT`, `MONGO_URI` y `JWT_SECRET`, ejecutar `npm install && npm run dev`.
3. **Angular:** Entrar a `/frontend-angular`, ejecutar `npm install && npx ng serve`.
4. **Next.js:** Entrar a `/frontend-nextjs`, ejecutar `npm install && npm run dev`.
