# WerkOS — Etapa 3: Continuidad Operativa

## Objetivo

Que una persona autorizada pueda recibir o retomar un trabajo sin llamar a quien lo llevaba, conservando contexto, trazabilidad y evidencia.

## Eventos operativos

La continuidad se expresa como eventos append-only de trabajo:

- `transferencia`: cambia el responsable operativo y registra responsable anterior/nuevo cuando estén disponibles.
- `modificacion`: registra un cambio que requiere trazabilidad.
- `reingreso`: registra una pieza o trabajo que vuelve a circuito por corrección/modificación.
- `evidencia`: referencia una evidencia almacenada por los mecanismos existentes.
- `nota_operativa`: conserva contexto que deba quedar disponible para continuidad.

Cada evento pertenece explícitamente a una empresa y a un trabajo. Puede, cuando corresponda, referenciar un ítem.

## Regla de modificación/reingreso

Una modificación o reingreso exige motivo y fecha/hora válida. La evidencia puede relacionarse con el evento o con el ítem afectado. No se reemplaza silenciosamente el historial anterior.

Ejemplo conceptual:

> 10/09 15:42 — Se entrega ítem a Maxi para modificar. Motivo: medida incorrecta. Evidencia: foto del hueco/instalación.

La fecha/hora de un nuevo evento la genera el sistema en el momento de crearlo; el usuario no necesita escribirla manualmente.

## Transferencia

La transferencia no elimina la responsabilidad anterior del historial. Registra el cambio de responsable y conserva el momento del traspaso. El nuevo responsable recibe el contexto de Trabajo 360° que sus permisos permiten consultar.

## Evidencia

WerkOS almacena metadatos de evidencia dentro de la memoria operativa, mientras que el archivo binario continúa usando el mecanismo de almacenamiento/sincronización existente. Esto evita duplicar infraestructura de archivos.

Las fotos/evidencias sirven para documentar por qué ocurrió una modificación, devolución o reingreso, evitando depender de memoria oral del instalador o vendedor.

## Seguridad

Continuidad operativa no amplía permisos. El alcance del dossier sigue sujeto a las reglas de autorización del usuario. Información financiera y acciones sensibles no se vuelven visibles por el hecho de transferir un trabajo.

La pertenencia a empresa/trabajo debe validarse en backend/API; el filtrado del frontend es complementario, nunca la barrera de seguridad.

## Fuente de verdad

PostgreSQL Cloud conserva los eventos persistentes. IndexedDB/localStorage puede participar en captura offline/cola, pero no es la fuente de verdad del historial empresarial.

## Persistencia

La migración `003_werkos_continuidad_operativa.sql` agrega `continuidad_eventos` y `continuidad_evidencias`, con índices por empresa, trabajo, responsable e ítem.

Es aditiva e idempotente y no contiene seeds ni datos de pilotos.

## Criterio de cierre

La etapa queda cerrada a nivel de **modelo de dominio, reglas, persistencia, proyección y cobertura de validación**. Las acciones de escritura contra la API autenticada quedan explícitamente fuera de este bloque hasta integrarlas con la misma autorización backend de la plataforma; no se habilitan acciones sensibles por frontend ni se considera completada una escritura de producción sin esa barrera.
