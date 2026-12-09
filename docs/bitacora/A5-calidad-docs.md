# A5 · Calidad, CI y documentación

**Agente:** A5 (subagente de Claude Code, Claude Opus 5.5) · **Fase:** 1 (Núcleo) · **Fecha:** 2026-12-08

## Qué se hizo

- Se configuró la **integración continua** en GitHub Actions: lint, typecheck y pruebas con cobertura en
  cada push y pull request a `main`, más el análisis de **SonarCloud** condicionado a que exista el
  secret `SONAR_TOKEN`.
- Se creó la configuración de SonarCloud (`sonar-project.properties`) apuntando a la cobertura de Vitest.
- Se agregó `.gitattributes` para normalizar finales de línea a LF (avisos CRLF en Windows).
- Se reemplazó el README de `create-next-app` por el README de VacuPet.
- Se redactaron la guía de configuración para el estudiante, la arquitectura técnica con diagramas
  Mermaid y las historias de usuario con criterios Dado/Cuando/Entonces.

## Archivos creados / cambiados

| Archivo | Acción |
|---|---|
| `.github/workflows/ci.yml` | Creado |
| `sonar-project.properties` | Creado |
| `.gitattributes` | Creado |
| `README.md` | Reemplazado |
| `docs/GUIA_CONFIGURACION.md` | Creado |
| `docs/ARQUITECTURA.md` | Creado |
| `docs/historias-de-usuario.md` | Creado |
| `docs/bitacora/A5-calidad-docs.md` | Creado (este archivo) |

## Decisiones

- **Versiones de acciones verificadas** con `gh api` (2026-12-08): `actions/checkout@v7`,
  `actions/setup-node@v7`, `SonarSource/sonarqube-scan-action@v8` (última: v8.5.1). Se usa la etiqueta
  mayor para recibir parches. El README oficial de la acción indica que `SONAR_HOST_URL` no es
  necesario para SonarCloud; se deja explícito (`https://sonarcloud.io`) por claridad, como se pidió.
- **SonarCloud opcional en CI:** `SONAR_TOKEN` se expone en `env` del job y el paso usa
  `if: env.SONAR_TOKEN != ''`. Sin el secret el CI pasa y muestra un aviso (`::notice::`).
  (Los secrets no pueden usarse directamente en `if:`; por eso el patrón vía `env`.)
- `fetch-depth: 0` para que SonarCloud tenga el historial (blame / código nuevo).
- `concurrency` con `cancel-in-progress` para no gastar minutos en ejecuciones obsoletas; permisos
  mínimos (`contents: read`, `pull-requests: read`).
- **Sin `npm run build` en CI:** Clerk requiere llaves reales; Vercel ya compila en cada push.
- `sonar.exclusions` excluye `**/*.test.ts` y `**/__fixtures__.ts` de las fuentes para no contarlos
  como código productivo ni duplicado; los tests se declaran con `sonar.test.inclusions`.
- `.gitattributes`: `* text=auto eol=lf` + binarios (png, jpg, jpeg, gif, webp, ico, pdf, fuentes).
- README con badges de CI y SonarCloud (se activan cuando exista el primer análisis), secciones
  "Demo" y "Capturas" marcadas **(en construcción)**.
- La guía recomienda usar la **instancia Development de Clerk** en Vercel (funciona sin dominio propio;
  Clerk no acepta `*.vercel.app` como dominio de producción) y deja la instancia Production como opcional.
- La ARQUITECTURA documenta el diseño esperado según los contratos de `src/lib/dominio` y `CLAUDE.md`
  (nombres como `crearVacuna`/`registrar` en el diagrama de secuencia son ilustrativos; ajustar si A1
  usa otros nombres).

## Validación

- Sintaxis YAML del workflow validada con PyYAML (carga sin errores).
- No se ejecutaron lint/typecheck/tests de `src/` porque otros agentes están escribiendo código en
  paralelo; los archivos de A5 no afectan esas verificaciones.

## Pasos manuales pendientes para el estudiante

1. **Revisar e integrar** estos archivos (commit/push los hace el orquestador).
2. **SonarCloud:** iniciar sesión con GitHub, importar el repo, confirmar organización `chrisdutary`
   y clave `ChrisDutary_ProyectoFinal_Topicos2`, **desactivar Automatic Analysis**
   (Administration → Analysis Method) y crear `SONAR_TOKEN`.
3. **GitHub:** Settings → Secrets and variables → Actions → *New repository secret* `SONAR_TOKEN`.
   Luego relanzar el workflow.
4. **Vercel:** importar el repo, cargar las 8 variables de `.env.local` y desplegar. Copiar la URL al
   README (sección Demo).
5. **Capturas** de la app para el README / informe (en `docs/img/`), cuidando que no se vean llaves.
6. Tras el primer push con `.gitattributes`, si git muestra archivos modificados solo por finales de
   línea, ejecutar una vez `git add --renormalize .` y hacer commit.
7. Pendiente de otra tarea: `docs/MANUAL_USUARIO.md` (previsto en el PLAN para la fase de cierre).
