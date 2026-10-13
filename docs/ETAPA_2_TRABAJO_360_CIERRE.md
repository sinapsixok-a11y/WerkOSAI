# WerkOS — Cierre de Etapa 2: Trabajo 360°

## Objetivo

Trabajo 360° es el dossier operativo de una obra/pedido. Su función es concentrar la información necesaria para que una persona autorizada pueda continuar el trabajo sin depender de conocimiento informal de otro empleado.

## Alcance completado

- Trabajo relacionado con su cliente dentro del mismo tenant.
- Profesional relacionado sin cruzar empresas.
- Ítems del trabajo y agrupación por ambiente.
- Múltiples cortinas dentro de un mismo ambiente.
- Medidas ancho × alto, aceptando tanto la estructura técnica existente como columnas estructuradas de la migración.
- Etapas operativas ordenadas.
- Pagos parciales como registros independientes.
- Saldo calculado a partir de pagos válidos del mismo tenant.
- Historial de modificaciones proyectado por trabajo y tenant.
- Checklist de continuidad operativa.
- Score de continuidad sin conceder permisos adicionales.
- Modelo de presentación que omite información financiera cuando el permiso no existe.
- Adaptador API tenant-safe para cargar el dossier y, cuando estén disponibles, etapas y pagos.
- Panel de presentación `Trabajo360OperativoPanel` sin cambio de identidad visual.

## Regla de seguridad

Continuidad operativa no significa acceso ilimitado.

El dossier puede concentrar la información necesaria para trabajar, pero la presentación financiera continúa dependiendo del permiso correspondiente. La seguridad definitiva debe seguir siendo aplicada por backend/API y no solamente por ocultamiento de componentes.

## Fuente de verdad

PostgreSQL Cloud continúa siendo la fuente de verdad. IndexedDB/localStorage no se convierte en fuente de verdad del negocio.

## Persistencia incluida

La migración `002_werkos_operational_memory.sql` agrega de forma aditiva:

- `trabajo_etapas`
- `relevamientos`
- `relevamiento_items`
- `pagos`
- `pedido_item_historial`
- relaciones con profesionales
- campos técnicos estructurados para `pedido_items`
- índices de memoria/auditoría

No se eliminan datos existentes ni se agregan datos de pilotos.

## Validación

Se incorporó cobertura de aislamiento por tenant, composición del dossier, agrupación por ambiente, continuidad, permisos financieros e historial.

La ejecución de `npm test`, `npm run lint` y `npm run build` queda pendiente de ejecutarse en el mini PC/CI, porque este entorno no dispone del runtime/red necesarios para una validación local completa. No se declara verde ninguna de esas ejecuciones hasta contar con ese resultado.

## Criterio para pasar a Etapa 3

Etapa 2 queda funcionalmente definida como bloque de dominio y presentación. La siguiente etapa puede trabajar sobre Continuidad Operativa como comportamiento de negocio: registro de responsables, modificaciones/retrabajos, evidencias, transferencia de trabajo y trazabilidad completa, sin duplicar el modelo de Trabajo 360°.
