# WERKOS — NORTE DEL PRODUCTO Y GUÍA DE ARQUITECTURA

**Estado:** documento rector del producto y de las decisiones de arquitectura.
**Audiencia:** fundador, desarrolladores, agentes de IA, QA y futuras integraciones.

> **Regla principal:** si una decisión técnica o de producto contradice este documento, detenerse, explicar el conflicto y revisar antes de implementar.

## 1. Qué es WerkOS

**WerkOS es el sistema operativo de una cortinería.**

No es un ERP genérico al que se le agregaron funciones para cortinas. Es software profundamente especializado en cómo funciona una cortinería real: cortinas, rollers, bandas verticales, toldos y productos relacionados, con producción propia o tercerizada y trabajos realizados en una o varias etapas.

> **Vendemos soluciones y tranquilidad. Más tiempo libre y de calidad. Menos fricciones.**

Objetivo final:

> **Que la cortinería funcione aunque el dueño, vendedor, instalador o empleado clave no esté.**

WerkOS debe convertirse en la **memoria operativa de la empresa**.

## 2. Problema central

WerkOS debe eliminar la dependencia de información atrapada en la cabeza de una persona, en un papel o en un WhatsApp personal.

Situación que queremos eliminar:

1. llama un cliente;
2. el empleado no sabe el estado;
3. busca al vendedor;
4. el vendedor no está;
5. busca al instalador;
6. la respuesta se demora horas o días.

> **Principio rector: que nadie tenga que preguntarle a nadie qué está pasando.**

Cualquier miembro autorizado debe poder acceder a la información necesaria para continuar el trabajo.

Pero:

> **Continuidad operativa NO significa acceso ilimitado.**

## 3. Corazón del producto

El corazón de WerkOS es:

**ERP + CRM + Trabajo 360°**

Flujo principal:

**Cliente → Oportunidad → Relevamiento → Presupuesto/CPQ → Aceptación → Seña → Pedido → Producción/Fábrica → Control → Instalación → Entrega → Cobro → Garantía/Historial**

Todo lo demás debe aumentar el valor de este núcleo.

## 4. Cliente 360°

**Cliente ≠ Trabajo.**

Un cliente puede tener muchos trabajos, obras, etapas, relevamientos, presupuestos, domicilios, fotografías, comunicaciones, pagos y facturas.

La ficha del cliente debe conservar toda la historia.

### Ficha conceptual

```text
CLIENTE 360°
├── Datos
├── Domicilios
├── Profesional/es referente/s
├── Trabajos / Obras
├── Relevamientos
├── Presupuestos
├── Fotos
├── Documentos
├── Comunicaciones
├── Pagos
├── Facturas
└── Historial / Actividad
```

Al abrir un cliente autorizado debe ser posible entender quién es, qué trabajos tuvo, qué está pendiente, qué se relevó aunque no se haya vendido, qué fotos existen, qué pagos realizó y qué saldo tiene, según los permisos del usuario.

## 5. Trabajo 360°

El Trabajo es un expediente vivo de una operación.

Debe poder responder:

- qué pidió el cliente;
- qué se midió;
- qué se cotizó;
- qué aceptó;
- qué productos se vendieron;
- qué medidas tienen;
- qué fábrica/proveedor interviene;
- qué se pidió;
- dónde está;
- qué falta;
- qué se prometió;
- qué se pagó;
- qué falta cobrar;
- qué problemas ocurrieron;
- quién hizo qué y cuándo;
- qué evidencia existe;
- cuál es el próximo paso.

La pantalla de Trabajo 360° es una de las experiencias centrales de WerkOS.

## 6. Obras por etapas

Una obra puede ejecutarse en varias etapas.

Ejemplo:

```text
Obra Casa Pérez
├── Etapa 1 — Blackout dormitorios — Instalado
├── Etapa 2 — Cocina — Instalado
└── Etapa 3 — Living — Pendiente
```

Modelo conceptual:

**Cliente → Obra → Etapa → Ambiente → Cortina/Ítem**

No asumir que una obra termina en una única instalación.

## 7. Ambientes y cortinas

Un ambiente puede tener una o varias cortinas.

Cada cortina debe poder identificarse individualmente, por ejemplo C01, C02, C03.

La ficha técnica debe contemplar como mínimo:

- ambiente;
- número de ítem;
- producto;
- sistema;
- fábrica/proveedor;
- ancho;
- alto;
- cantidad;
- tela;
- color;
- comando;
- ubicación del comando;
- motor cuando corresponda;
- accesorios;
- observaciones técnicas.

### Medidas

La UI puede permitir en Configuración:

- Ancho × Alto;
- Alto × Ancho.

Internamente siempre deben existir campos separados `width` y `height`.

### Comando

Ejemplos:

- manual;
- cadena;
- bastón;
- motor;
- motor + interruptor;
- motor + remoto;
- otro.

Ubicación:

- izquierda;
- derecha;
- centro;
- otro.

## 8. Relevamientos

**Relevamiento ≠ venta.**

Puede existir un relevamiento confirmado, pendiente o realizado que nunca terminó en venta.

Cada relevamiento conserva:

- fecha;
- responsable;
- domicilio;
- ambientes;
- medidas;
- productos propuestos;
- observaciones;
- fotos;
- estado;
- relación con presupuesto/trabajo si existe.

Los relevamientos no concretados forman parte de la memoria comercial y no deben perderse.

## 9. Productos, fábricas, listas de precios y fórmulas

Muchas cortinerías compran rollers, bandas verticales y otros productos a fábricas que fabrican a medida.

Por eso WerkOS debe separar conceptualmente:

### Producto

Qué se vende.

### Configuración

Cómo está configurado: medidas, tela, color, sistema, comando, lado, accesorios, motor, etc.

### Fábrica / proveedor

Quién fabrica o suministra.

### Lista de precios

Cuánto cuesta una configuración en un momento determinado.

### Fórmula

Cómo se calcula el costo o precio.

### Reglas

Qué configuraciones son válidas.

## 10. CPQ vertical

El cotizador debe evolucionar hacia un CPQ especializado:

```text
Producto
+ Ancho
+ Alto
+ Tela
+ Color
+ Sistema
+ Comando
+ Accesorios
+ Motor
+ Instalación
+ Mano de obra
+ Proveedor
+ Margen
= Precio
```

Debe poder validar:

- límites de ancho/alto;
- compatibilidad tela/sistema;
- motor obligatorio;
- accesorios requeridos;
- mínimos de fabricación;
- condiciones de instalación;
- margen mínimo.

Estas reglas no deben depender de la memoria del vendedor ni quedar hardcodeadas en una pantalla.

## 11. Listas de precios versionadas

Cada lista debe poder conservar:

- proveedor/fábrica;
- producto/familia;
- versión;
- fecha de vigencia;
- moneda;
- unidad de cálculo;
- precio base;
- mínimos;
- adicionales;
- recargos;
- descuentos;
- condiciones.

> **Una cotización debe ser reproducible.**

Un presupuesto aceptado debe conservar la versión de precios y reglas utilizada. Una nueva lista nunca debe recalcular retroactivamente una operación histórica.

## 12. No recargar información

La información se carga una vez y se reutiliza:

```text
Presupuesto
↓
Aceptación
↓
Pedido
↓
Producción
↓
Instalación
↓
Cobro
```

No volver a cargar cliente, dirección, medidas, productos, configuración, precios u observaciones sin una razón real.

## 13. Reingresos y modificaciones

Una cortina puede volver a ingresar por un problema y ser modificada.

No sobrescribir simplemente el estado.

Debe existir un evento de reingreso/modificación con:

- ítem afectado;
- motivo;
- responsable;
- fecha/hora automática;
- observaciones;
- evidencia fotográfica;
- quién entrega;
- quién recibe;
- destino;
- estado posterior.

Ejemplo:

```text
C03 — Roller Living

10/09/2026 16:42
Instalación fallida
Motivo: medida incorrecta
Detectado por: Juan
Fotos: 4

10/09/2026 17:05
Reingreso
Entregó: Juan
Recibió: Maxi
Motivo: modificar medida
```

Luego debe poder registrarse modificación y nueva instalación.

## 14. Fotos como evidencia

Las fotos deben estar vinculadas al contexto que explican:

```text
Relevamiento
├── Ambiente
└── Fotos

Trabajo
├── Instalación
└── Fotos

Reingreso
├── Motivo
└── Evidencias
```

Una foto de una falla debe permitir saber qué ocurrió, dónde, cuándo, quién la registró y a qué cortina corresponde.

## 15. Historial y auditoría

No sobrescribir información histórica importante.

Registrar cambios relevantes como:

- medidas;
- tela;
- precio;
- proveedor;
- fecha prometida;
- estado;
- saldo;
- aceptación;
- cancelación;
- modificación.

Formato conceptual:

**quién → qué → cuándo → antes → después → motivo/evidencia cuando corresponda**

## 16. Pagos parciales

Los pagos forman parte del Cliente 360° y del Trabajo 360°.

Debe existir resumen:

```text
Total trabajos       $X
Total cobrado        $Y
Saldo pendiente      $Z
Facturado            $F
```

Y movimientos individuales:

- fecha;
- importe;
- medio de pago;
- trabajo;
- etapa cuando corresponda;
- observación;
- usuario que lo registró.

Una venta puede tener seña, segundo pago, tercer pago y pago final.

> **Pago ≠ Factura.**

Una factura es un documento fiscal. Un pago es un movimiento de dinero.

## 17. Facturación

El trabajo previo de facturación electrónica debe preservarse e integrarse al modelo, no reconstruirse sin necesidad.

Conceptualmente:

```text
Trabajo
↓
Factura
↓
CAE / resultado fiscal
↓
Pagos
↓
Saldo
```

La ficha del cliente y el Trabajo 360° deben permitir consultar facturas y pagos según permisos.

## 18. Profesionales referentes y comisiones

Muchos trabajos son referidos por:

- arquitectos;
- decoradores;
- diseñadores;
- constructores;
- estudios;
- otros profesionales.

Debe existir relación entre cliente y profesional referente, y también relación directa **Trabajo → Profesional**, porque un mismo cliente puede tener trabajos provenientes de distintos profesionales.

### Cuenta del profesional

```text
PROFESIONAL
├── Datos
├── Clientes referidos
├── Trabajos referidos
├── Acuerdos comerciales
└── Comisiones
    ├── Generadas
    ├── Confirmadas
    ├── Pendientes
    └── Pagadas
```

Los acuerdos pueden ser:

- porcentaje;
- monto fijo;
- porcentaje sobre venta;
- porcentaje sobre venta neta;
- comisión por trabajo;
- comisión por producto;
- acuerdo personalizado.

Cuando un trabajo toma un acuerdo, debe conservar la condición aplicable. Cambiar el acuerdo futuro no debe recalcular trabajos históricos.

## 19. Rentabilidad y costos

WerkOS debe poder calcular:

```text
Venta
- costo fábrica
- materiales
- instalación
- mano de obra
- comisión
- viajes
- otros costos
= Rentabilidad
```

Pero costos, margen y rentabilidad son información sensible y deben protegerse por permisos.

## 20. Jerarquías y permisos

Roles iniciales:

### Super Admin / Dueño

Ve todo. Administra empresa, equipo, permisos, configuración e información financiera sensible.

### Administrador

Amplio acceso operativo. Puede agregar integrantes si tiene permiso otorgado por el dueño. El acceso a costos, rentabilidad y configuración sensible depende de permisos.

### Vendedor

Puede trabajar con clientes, historial, oportunidades, relevamientos, presupuestos, pedidos, agenda, comunicaciones y trabajos según permisos.

Por defecto no ve costos, márgenes, rentabilidad ni costos de fábrica.

### Instalador

Ve lo necesario para ejecutar el trabajo: cliente, dirección, fecha, horario, ambiente, medidas, instrucciones, fotos, observaciones, precio total, seña y saldo.

Por defecto no ve valor individual de cada cortina, valor de instalación, costos de fábrica, margen ni rentabilidad.

## 21. Permisos individuales

Los roles son valores predeterminados. El dueño debe poder personalizar permisos por integrante en:

**Configuración → Permisos**

Los permisos deben poder controlar acciones como:

- VER;
- CREAR;
- EDITAR;
- ELIMINAR;
- APROBAR;
- EXPORTAR;
- CONFIGURAR;
- REGISTRAR COBROS;
- GESTIONAR USUARIOS.

También deben controlar la visibilidad de información sensible.

## 22. Seguridad real

Ocultar una columna en React no es seguridad.

Si un instalador no debe recibir un costo, el backend no debe enviárselo.

La autorización debe existir a nivel de:

- empresa;
- usuario;
- rol;
- permiso;
- recurso;
- acción;
- dato/campo sensible cuando corresponda.

## 23. Información compartida + acciones protegidas

La información necesaria para trabajar debe estar disponible para quien la necesita; las acciones y datos sensibles deben estar protegidos.

No confundir:

**información suficiente para continuar un trabajo**

con:

**acceso total a la empresa**.

## 24. Estados y bloqueos

Debe existir estado global y, cuando corresponda, estado por etapa, ambiente e ítem.

Además:

- próximo paso;
- responsable;
- bloqueo;
- fecha prometida.

Ejemplo:

```text
Trabajo: parcialmente ejecutado

Dormitorios ✓
Living 🔴 En modificación
Comedor 🟡 Pendiente
```

## 25. Dashboard útil

No construir dashboards por cantidad.

La pregunta principal es:

> **¿Dónde está trabado el negocio?**

Ejemplo:

- 7 trabajos bloqueados;
- 2 esperando tela;
- 1 esperando seña;
- 2 esperando relevamiento;
- 1 atraso de proveedor;
- 1 instalación retrasada;
- dinero pendiente de cobro.

La información accionable tiene prioridad sobre gráficos decorativos.

## 26. Portal y WhatsApp

El portal del cliente debe ser una extensión real del Trabajo 360° y mostrar, según permisos:

- presupuesto;
- aceptación;
- seña;
- estado;
- fecha estimada;
- instalación;
- saldo;
- pagos;
- documentos;
- comunicaciones;
- timeline.

WhatsApp debe ser una interfaz hacia WerkOS.

> **WerkOS es la fuente de verdad.**

La IA nunca debe inventar fechas, estados, pagos, entregas, medidas, pedidos ni información financiera.

Si no existe una fecha confiable, debe informar que no existe una fecha confirmada y generar/registrar la consulta correspondiente.

## 27. Arquitectura técnica

**No empezar de cero.**

La estrategia es una migración incremental tipo Strangler / modularización progresiva:

1. conservar lo que funciona;
2. identificar qué es real, parcial o simulado;
3. extraer dominios del store gigante gradualmente;
4. hacer que PostgreSQL/API sean la autoridad para datos de negocio;
5. migrar cada flujo crítico sin romper lo existente;
6. eliminar dependencias antiguas solamente cuando el reemplazo esté validado.

### Stack que se conserva

- React + Vite + TypeScript;
- Express;
- PostgreSQL administrado en la nube, actualmente Supabase;
- JWT / autenticación backend;
- IndexedDB/Dexie para capacidades offline legítimas;
- Netlify como destino de despliegue;
- GitHub como fuente de verdad.

No introducir microservicios, Kubernetes, Redis, Docker productivo ni infraestructura adicional sin una necesidad demostrada.

### Monolito modular

Dirección conceptual:

```text
UI / React
    ↓
Application Services / Use Cases
    ↓
Domain Modules
    ↓
Repositories / API
    ↓
PostgreSQL / Supabase
```

La organización de carpetas es una dirección, no una orden de mover todo de golpe.

## 28. Fuente de verdad

Los datos empresariales persistentes deben tener como autoridad PostgreSQL/API.

### LocalStorage

Permitido para preferencias y estado visual no crítico.

No debe ser autoridad de clientes, trabajos, presupuestos, pedidos, producción, pagos, usuarios o información empresarial compartida.

### IndexedDB

Permitido para borradores offline, fotos/evidencias pendientes, cola de sincronización y datos necesarios para trabajo de campo sin conexión.

Debe sincronizar con el backend.

## 29. Qué NO hacer ahora

No desviar el producto agregando como prioridad:

- marketplace;
- biometría;
- e-commerce complejo;
- 20 integraciones;
- IA por todas partes;
- dashboards decorativos;
- automatizaciones complejas;
- fleet management avanzado;
- microservicios;
- Kubernetes;
- Redis;
- infraestructura innecesaria;
- PostgreSQL local como producción;
- datos falsos para aparentar funcionamiento.

No crear empresas QA ficticias para reemplazar datos reales.

No tirar módulos existentes sin auditoría.

No reescribir todo por deuda técnica.

## 30. Regla de reutilización

Antes de desarrollar algo nuevo:

1. buscar si ya existe;
2. determinar qué parte funciona;
3. determinar qué parte es simulada;
4. reutilizar modelos y lógica existentes;
5. mejorar en lugar de duplicar;
6. eliminar lo viejo solamente después de validar el reemplazo.

## 31. Criterio de decisión

Antes de cualquier cambio preguntar:

1. **¿Esto hace que una cortinería funcione mejor y dependa menos de las personas?**
2. **¿Esto mejora Cliente 360° o Trabajo 360°?**
3. **¿Esto mejora la continuidad operativa?**
4. **¿La información se carga una sola vez y se reutiliza?**
5. **¿Respeta jerarquías, permisos y datos sensibles?**
6. **¿Estoy reutilizando trabajo existente?**
7. **¿Estoy agregando complejidad innecesaria?**

Si una funcionalidad no supera estas preguntas, debe revisarse antes de implementarse.

## 32. Reglas absolutas para agentes de IA

Un agente que trabaje sobre WerkOS debe:

1. leer este documento antes de cambios importantes;
2. entender el problema de negocio antes de modificar código;
3. identificar qué principio afecta;
4. reutilizar lo existente;
5. evitar duplicación;
6. respetar jerarquías y permisos;
7. no exponer datos sensibles;
8. no inventar información;
9. no usar datos falsos para validar funcionalidades de producción;
10. no cambiar la arquitectura global sin justificarlo;
11. realizar cambios incrementales;
12. ejecutar tests, typecheck y build;
13. verificar que Cliente → Trabajo → Cobro siga funcionando;
14. si encuentra conflicto con este documento, detenerse y explicarlo.

> **No implementar primero y preguntar después.**

## 33. Métricas que importan

El éxito no se mide solamente por cantidad de módulos.

Métricas prioritarias:

- tiempo necesario para entender un trabajo;
- cantidad de consultas internas;
- porcentaje de trabajos continuables por otra persona;
- cantidad de información faltante;
- tiempo de incorporación de un nuevo empleado;
- porcentaje de consultas de clientes resueltas sin intervención humana;
- errores por recarga de información;
- trabajos bloqueados;
- tiempo desde presupuesto hasta cobro;
- trazabilidad de modificaciones/reingresos.

## 34. El diferencial de WerkOS

El mayor diferencial no es tener más botones que un ERP.

Es convertir el conocimiento real de una cortinería en software:

- reglas;
- fórmulas;
- validaciones;
- flujos;
- estados;
- alertas;
- automatizaciones útiles;
- conocimiento operacional.

La experiencia de décadas en el rubro debe convertirse en conocimiento empresarial permanente.

## 35. Mapa conceptual

```text
                         WERKOS
                           │
                           ▼
                  MEMORIA EMPRESARIAL
                           │
                           ▼
                     CLIENTE 360°
                           │
          ┌────────────────┼────────────────┐
          │                │                │
          ▼                ▼                ▼
     Profesional       Relevamientos    Historial
      referente             │
          │                 ▼
          │             Presupuesto / CPQ
          │                 │
          │                 ▼
          │              Trabajo 360°
          │                 │
          │          ┌──────┴──────┐
          │          ▼             ▼
          │        Obra          Etapas
          │                        │
          │                        ▼
          │                    Ambientes
          │                        │
          │                        ▼
          │                  Cortinas/Ítems
          │                        │
          │                 Producto + Config.
          │                        │
          │                 Precio / Fórmula
          │                        │
          │                 Fábrica / Proveedor
          │                        │
          │                   Producción
          │                        │
          │                    Instalación
          │                   ┌────┴────┐
          │                   ▼         ▼
          │                Entrega   Reingreso
          │                             │
          │                        Modificación
          │                             │
          │                          Evidencia
          │
          └──────────────► COMISIONES

                         FINANZAS
                         ├── Facturas
                         ├── Señas
                         ├── Pagos parciales
                         ├── Saldos
                         └── Rentabilidad

                         EQUIPO
                         ├── Dueño
                         ├── Administrador
                         ├── Vendedor
                         └── Instalador
                              │
                         Roles + Permisos
```

## 36. Frase final

> **WerkOS no debe ser simplemente un software donde una cortinería registra lo que hace. Debe ser el lugar donde la empresa sabe qué está pasando.**

> **La información pertenece a la empresa, no a la persona que la conoce.**

> **La cortinería debe poder funcionar aunque una persona no esté.**

> **Que nadie tenga que preguntarle a nadie qué está pasando.**

## 37. Instrucción final para el proyecto

No perder de vista el objetivo.

Cuando aparezca una nueva tecnología, integración, idea o funcionalidad, primero determinar:

> **¿Esto fortalece la memoria operativa, el Cliente 360°, el Trabajo 360°, la continuidad operativa, el control del negocio o la experiencia de la cortinería?**

Si no, no es prioridad.

El objetivo no es hacer WerkOS cada vez más grande.

El objetivo es hacer WerkOS cada vez más **indispensable para el funcionamiento de una cortinería**, sin volver indispensable a ninguna persona dentro de ella.
