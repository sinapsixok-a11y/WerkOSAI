# Contributing a WerkOSAI

## Flujo Git → GitHub → Netlify → producción

WerkOSAI usa GitHub como fuente de verdad del código y Netlify como plataforma de build y despliegue.

### Flujo normal

1. Trabajar localmente sobre una rama de trabajo.
2. Ejecutar las validaciones disponibles antes de publicar:
   ```bash
   npm test
   npm run lint
   npm run build
   ```
3. Crear un commit con un mensaje descriptivo:
   ```bash
   git add .
   git commit -m "tipo: descripcion breve"
   ```
4. Publicar la rama en GitHub:
   ```bash
   git push -u origin <nombre-de-la-rama>
   ```
5. Abrir un Pull Request para revisar el cambio. Netlify puede generar un Deploy Preview para validar la versión antes de producción.
6. Una vez aprobado el cambio, hacer merge a `main`.
7. `main` es la rama destinada a producción. Con Continuous Deployment configurado, Netlify detecta el push, ejecuta el build definido en `netlify.toml` y publica la nueva versión.

**Regla operativa:** no editar manualmente el código de producción en Netlify. El cambio debe quedar primero en GitHub para conservar trazabilidad, revisión y posibilidad de rollback.

## Commit de prueba

Para probar el pipeline sin modificar `main` directamente, usar una rama de prueba:

```bash
git switch -c test/netlify-deploy
printf "\n<!-- Netlify pipeline test -->\n" >> README.md
git add README.md
git commit -m "test: verify Netlify continuous deployment"
git push -u origin test/netlify-deploy
```

Después, abrir un Pull Request hacia `main` y comprobar el Deploy Preview de Netlify. Si el preview compila y funciona correctamente, el cambio puede descartarse o integrarse según corresponda.

### Prueba de producción

Solo cuando se quiera verificar específicamente el despliegue de producción, el cambio debe llegar a `main` mediante el flujo normal de revisión y merge. No se recomienda usar commits vacíos o cambios directos en `main` únicamente para probar el pipeline.

## Rollback

Si una versión de producción presenta un problema, el código debe revertirse mediante Git o puede publicarse una versión anterior desde el historial de deploys de Netlify. El objetivo es que el estado de producción siga siendo reproducible desde el repositorio.

## Configuración de build

La configuración de Netlify está versionada en `netlify.toml`. El build de producción utiliza:

```text
npm install --legacy-peer-deps && npx vite build
```

y publica `dist`.
