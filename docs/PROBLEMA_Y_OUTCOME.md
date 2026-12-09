# Proyecto Final – Etapa 2
## App de Control de Vacunas para Mascotas

**Estudiante:** Christian Dutary
**Curso:** Desarrollo de Software – UTP

---

## 1. Problema

Muchos dueños de mascotas **olvidan cuándo le toca la próxima vacuna** a su perro o gato. Hoy esa información suele estar:

- En un **carnet de papel** que se pierde, se moja o se queda en la veterinaria.
- En la **memoria del dueño**, que no siempre recuerda fechas exactas.
- **Repartida** entre varias mascotas, cada una con un calendario distinto.

**Consecuencias:**

- Vacunas atrasadas, lo que deja a la mascota expuesta a enfermedades (rabia, parvovirus, moquillo, etc.).
- Gastos extra en tratamientos que se pudieron prevenir.
- Problemas al viajar, al ir a una guardería o al pedir un certificado, porque no se tiene el historial a mano.

---

## 2. Usuario objetivo

- Dueños de una o varias mascotas (perros y gatos principalmente).
- Personas que quieren tener el historial de salud de su mascota **organizado y en un solo lugar**.

---

## 3. Outcome (resultado que queremos para el usuario)

> **Que el dueño nunca se pierda una vacuna de su mascota y tenga todo su historial de vacunación organizado, disponible y fácil de consultar.**

### Resultados concretos

| # | Resultado para el usuario | Cómo lo logra la app |
|---|---|---|
| 1 | Tiene registradas a todas sus mascotas | Registro de mascotas (nombre, especie, raza, fecha de nacimiento, peso, foto) |
| 2 | Tiene el historial de vacunas en un solo lugar | Registro de cada vacuna aplicada (tipo, fecha, veterinario, lote, observaciones) |
| 3 | Sabe cuándo toca la próxima vacuna sin calcular | La app **calcula automáticamente la próxima fecha** según el tipo de vacuna |
| 4 | Ve qué vacunas están al día, por vencer o vencidas | Estados con colores: 🟢 al día, 🟡 próxima (≤ 15 días), 🔴 vencida |
| 5 | Entiende la salud de sus mascotas con datos | **Módulo de reportes e informes** (ver sección 4) |
| 6 | Puede mostrar el historial cuando se lo pidan | Exportar el carnet / informe en **PDF** |

---

## 4. Módulo de Reportes / Informes

Informes que el usuario puede consultar y descargar:

1. **Historial de vacunación por mascota:** todas las vacunas aplicadas, con fecha, veterinario y próxima dosis.
2. **Próximas vacunas:** lista de las vacunas que tocan en los próximos 30, 60 o 90 días, de todas las mascotas.
3. **Vacunas vencidas o atrasadas:** cuáles están pendientes y cuántos días de atraso tienen.
4. **Porcentaje de cumplimiento:** qué porcentaje del esquema de vacunación tiene al día cada mascota.
5. **Gasto en vacunas:** total gastado por mascota, por mes y por año (si el usuario registra el costo).
6. **Vacunas por veterinaria:** dónde se ha vacunado cada mascota.
7. **Resumen general (dashboard):** total de mascotas, vacunas aplicadas, próximas y vencidas, con gráficos.

**Filtros:** por mascota, por tipo de vacuna y por rango de fechas.
**Exportación:** PDF (carnet digital).

---

## 5. Alcance

**Incluye:**

- Registro e inicio de sesión de usuarios.
- CRUD de mascotas y de vacunas.
- Catálogo de vacunas con su intervalo de refuerzo (ej. rabia: cada 12 meses).
- Cálculo automático de la próxima fecha.
- Alertas en pantalla de vacunas próximas y vencidas.
- Módulo de reportes con gráficos y exportación a PDF/Excel.

**No incluye:**

- Reservas o citas con veterinarias.
- Pagos en línea.
- Diagnóstico médico.

---

## 6. Tecnologías

| Componente | Tecnología |
|---|---|
| Frontend y backend | Next.js (React + TypeScript) con Tailwind CSS |
| Autenticación | Clerk |
| Base de datos | Supabase (PostgreSQL) |
| Gráficos de reportes | Recharts |
| Despliegue | Vercel |

---

## 7. Uso de IA generativa en el desarrollo

El proyecto se desarrolla con apoyo de **agentes de IA** (Claude Code, GitHub Copilot) en todo el ciclo:

| Etapa | Uso de la IA |
|---|---|
| Requisitos | Redactar historias de usuario y criterios de aceptación |
| Diseño | Proponer modelo de datos y diagramas de arquitectura |
| Desarrollo | Generar código de frontend, backend y consultas |
| Pruebas | Crear pruebas unitarias y de integración |
| Calidad | Revisión de código y análisis estático (SonarQube) |
| Documentación | README, manual de usuario y documentación de la API |

Todo lo generado por la IA se **revisa, prueba y corrige** antes de integrarse, para no sacrificar calidad.

---

## 8. Indicadores de éxito

- El usuario registra una vacuna en **menos de 1 minuto**.
- **100 %** de las próximas fechas se calculan sin intervención del usuario.
- La app alerta las vacunas próximas con **15 días de anticipación**.
- El usuario genera un informe en PDF en **menos de 3 clics**.
