# TurnoPro

Aplicación web en React para gestionar los turnos rotativos de Itzel Miranda.

## Stack

- React con Vite
- TailwindCSS
- Firebase Auth + Firestore
- EmailJS

## Desarrollo local

```bash
npm install
npm run dev
```

La app funciona con persistencia local si Firebase no está configurado. Para sincronizar en Firestore y activar envíos reales por EmailJS, copia `.env.example` a `.env` y completa las credenciales.

## Fase 1 incluida

- Pantalla principal con turno activo o próximo turno y countdown
- Calendario mensual con turnos, sábados, domingos y compensatorios
- Registro y edición de bloques de turno
- Vacaciones con recordatorios escalonados
- Recordatorios personales
- Panel de notificaciones por correo con EmailJS
