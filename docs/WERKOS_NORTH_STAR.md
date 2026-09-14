# WerkOS — North Star, Arquitectura y Guía de Desarrollo

**Estado:** documento rector del producto y de las decisiones técnicas.
**Audiencia:** fundador, desarrolladores, agentes de IA, QA y futuras integraciones.
**Regla:** si una decisión técnica o de producto contradice este documento, detenerse y revisar antes de implementar.

---

## 1. Qué es WerkOS

**WerkOS es el sistema operativo de una cortinería.**

No es un ERP genérico con funciones para cortinerías. Es software especializado para negocios de cortinas, persianas, rollers, bandas verticales, toldos y productos relacionados.

La promesa de WerkOS es:

> **Vendemos soluciones y tranquilidad. Más tiempo libre y de calidad. Menos fricciones.**

Objetivo final:

> **Que la cortinería funcione aunque el dueño, vendedor, instalador o empleado clave no esté.**

WerkOS debe convertirse en la **memoria operativa de la empresa**.

La empresa no debe depender de que una persona recuerde dónde está un pedido, qué medidas tomó, qué tela se eligió, qué precio se pasó, qué se prometió al cliente o qué falta para terminar un trabajo.

---

## 2. Problema central que resolvemos

Problema crítico:

> Un cliente llama y lo dejan esperando mientras alguien intenta localizar al empleado que conoce su trabajo.

El responsable puede estar trabajando, de vacaciones, enfermo, fuera del local, en otra sucursal o en su casa. A veces la respuesta tarda horas o días.

**Esto NO debe ocurrir en una empresa operando con WerkOS.**

Cualquier miembro autorizado debe poder abrir el trabajo y saber:

- quién es el cliente;
- qué pidió;
- qué medidas tiene;
- qué productos y configuraciones eligió;
- qué precio se cotizó;
- si aceptó;
- cuánto pagó;
- qué proveedor/fábrica interviene;
- si el material fue pedido/recibido;
- en qué estado está la producción;
- cuándo está prevista la instalación/entrega;
- cuánto falta cobrar;
- qué problemas o incidencias existen;
- qué comunicaciones hubo;
- qué ocurrió recientemente;
- qué debe suceder después.

### Principio rector

> **Que nadie tenga que preguntarle a nadie qué está pasando.**

---

## 3. El objeto central: Trabajo 360°

La arquitectura funcional debe organizarse alrededor del **Trabajo**, no alrededor de módulos aislados.

Flujo principal:

**Cliente → Oportunidad → Relevamiento → Presupuesto → Aceptación + Seña → Pedido → Producción/Fábrica → Control → Instalación → Entrega → Cobro → Garantía/Historial**

Un Trabajo 360° es un expediente vivo que conserva la continuidad completa.

Debe poder responder rápidamente:

- ¿Qué pidió el cliente?
- ¿Qué se midió?
- ¿Qué se cotizó?
- ¿Qué aceptó?
- ¿Qué se compró/fabricó?
- ¿Dónde está?
- ¿Qué falta?
- ¿Quién hizo qué?
- ¿Qué se prometió?
- ¿Cuándo ocurre el próximo evento?
- ¿Cuánto se cobró y cuánto falta?
- ¿Qué puede impedir que termine?

La pantalla de un trabajo debe ser una de las experiencias más importantes de todo WerkOS.

---

## 4. Arquitectura de producto

### Core obligatorio

1. **Clientes / CRM**
2. **Trabajos 360°**
3. **Relevamientos y mediciones**
4. **Productos y configuraciones de cortinería**
5. **Listas de precios y motor de cálculo**
6. **Presupuestos / CPQ**
7. **Aceptación y señas**
8. **Pedidos**
9. **Fábricas / proveedores**
10. **Producción y seguimiento**
11. **Instalaciones / campo**
12. **Cobros y saldo**
13. **Historial / auditoría**
14. **Portal del cliente**
15. **Centro de consultas / comunicación**

### Capacidades posteriores, no prioritarias para desplazar al Core

- WhatsApp automático/IA
- IA de medición
- Google Workspace
- Meta Ads
- GPS avanzado
- biometría
- flota avanzada
- marketplace
- automatizaciones avanzadas
- analítica avanzada

Estas capacidades son **add-ons monetizables**, no deben redefinir el corazón del producto.

---

## 5. Arquitectura técnica recomendada

### No empezar de cero

**WerkOS NO se reescribe desde cero.**

Ya existe una cantidad importante de trabajo, modelos, componentes, API, autenticación, PostgreSQL, Supabase, sincronización offline, módulos y pruebas.

La estrategia es una **migración incremental tipo Strangler / modularización progresiva**:

1. conservar lo que funciona;
2. identificar qué es real, parcial o simulado;
3. extraer dominios del store gigante gradualmente;
4. hacer que PostgreSQL/API sean la autoridad para datos de negocio;
5. migrar cada flujo crítico sin romper los módulos existentes;
6. eliminar dependencias antiguas solamente cuando el reemplazo esté validado.

### Stack base que se conserva

- React + Vite + TypeScript
- Express
- PostgreSQL administrado en la nube, actualmente Supabase
- JWT / autenticación backend
- IndexedDB/Dexie únicamente para capacidades offline legítimas
- Netlify como destino de despliegue
- GitHub como fuente de verdad

**No introducir microservicios, Kubernetes, Redis, Docker productivo ni infraestructura adicional para resolver problemas que pueden resolverse dentro del monolito modular actual.**

### Monolito modular

La arquitectura objetivo es un **monolito modular**, no una colección de microservicios.

Capas conceptuales:

```text
UI / React
    ↓
Application Services / Use Cases
    ↓
Domain Modules
    ↓
Repositories / API
    ↓
PostgreSQL (Supabase)
```

Los módulos de dominio deben poder evolucionar sin que cada pantalla conozca detalles de almacenamiento.

---

## 6. Dominios principales

La separación lógica recomendada es:

```text
src/
  domain/
    customers/
    jobs/
    measurements/
    catalog/
    pricing/
    quotations/
    orders/
    suppliers/
    production/
    installations/
    payments/
    communications/
    portal/
    audit/

  application/
    customers/
    jobs/
    quotations/
    orders/
    production/
    installations/
    payments/

  infrastructure/
    db/
    repositories/
    auth/
    integrations/

  ui/
    components/
    views/
    navigation/
```

Esto es una **dirección arquitectónica**, no una instrucción de mover todos los archivos inmediatamente.

Primero se estabilizan los flujos; después se extraen responsabilidades.

---

## 7. Regla crítica: una sola fuente de verdad

Los datos de negocio persistentes deben terminar teniendo una fuente de verdad en PostgreSQL/API.

El `WerkOSStore` actual contiene demasiadas responsabilidades y conserva estado de negocio en `localStorage`. Esto es deuda técnica conocida y debe reducirse progresivamente.

### LocalStorage

Permitido para:

- preferencias de UI;
- estado visual no crítico;
- configuraciones locales no sensibles.

No debe ser la autoridad para:

- clientes;
- trabajos;
- presupuestos;
- pedidos;
- estados de producción;
- pagos;
- usuarios/membresías;
- información que deba compartir todo el equipo.

### IndexedDB

Permitido para:

- borradores offline;
- fotos y evidencias pendientes de sincronización;
- cola de operaciones offline;
- información necesaria para trabajo de campo sin conexión.

Debe sincronizar con el backend y no reemplazar la base de datos central.

---

## 8. Producto + fábrica + lista de precios + fórmula

Este punto es **Core** y debe modelarse correctamente.

La realidad de muchas cortinerías es que no fabrican directamente rollers, bandas verticales y otros productos. Compran a **fábricas que producen a medida**.

Por eso WerkOS no debe tratar todo como un simple producto con precio fijo.

Debe existir una arquitectura de **Catálogo + Configuración + Lista de precios + Fórmula de cálculo**.

### Entidades conceptuales

**Producto**

Ejemplos:

- Roller
- Roller Blackout
- Roller Screen
- Banda vertical
- Cortina tradicional
- Toldos
- otros productos específicos del negocio

**Configuración del producto**

Puede incluir:

- sistema;
- tela;
- color;
- ancho;
- alto;
- tipo de abertura;
- caída;
- lado de mando;
- confección;
- mecanismo;
- motor;
- controles;
- guías;
- cenefa/fascia;
- soportes;
- accesorios;
- instalación;
- observaciones técnicas.

**Proveedor/Fábrica**

Debe poder tener su propio catálogo, reglas y lista de precios.

**Lista de precios**

Debe poder tener:

- proveedor/fábrica;
- producto o familia;
- versión;
- fecha de vigencia;
- moneda;
- unidad de cálculo;
- precio base;
- mínimos;
- adicionales;
- recargos;
- descuentos;
- condiciones comerciales.

**Fórmula de precio**

Debe permitir expresar reglas según el tipo de producto.

Variables posibles:

- ancho;
- alto;
- ancho × alto;
- metros cuadrados;
- metros lineales;
- cantidad de paños;
- cantidad de unidades;
- consumo de tela;
- porcentaje de merma;
- mínimo cobrable;
- mecanismo;
- motor;
- accesorios;
- instalación;
- mano de obra;
- costo de fábrica;
- margen;
- recargos/descuentos.

### Ejemplo conceptual

```text
Precio costo fábrica
+ adicionales de configuración
+ instalación
+ otros costos
= costo total

costo total + margen
= precio de venta
```

La fórmula concreta debe ser configurable por producto/proveedor y nunca quedar hardcodeada dentro de una pantalla de cotización.

### Regla fundamental

> **Una cotización debe ser reproducible.**

Si un presupuesto fue calculado hoy, WerkOS debe poder explicar mañana cómo llegó a ese precio.

Por eso cada presupuesto debe conservar una **instantánea de la versión de precios y reglas utilizadas**.

Nunca recalcular retroactivamente un presupuesto histórico con una lista de precios nueva.

---

## 9. CPQ: Configure, Price, Quote

El cotizador es un componente central del Core.

El flujo ideal:

```text
Elegir producto
→ configurar producto
→ ingresar medidas
→ validar reglas
→ seleccionar fábrica/proveedor
→ obtener costo
→ aplicar fórmula
→ aplicar margen
→ mostrar precio
→ generar presupuesto
```

El sistema debe impedir o advertir configuraciones inválidas.

Ejemplos:

- ancho fuera del límite del sistema;
- tela incompatible;
- motor obligatorio para determinada configuración;
- accesorio incompatible;
- mínimo de fabricación;
- margen inferior al permitido.

No depender de la memoria del vendedor para conocer estas reglas.

---

## 10. Continuidad operativa

Cada modificación importante debe dejar suficiente contexto para que otra persona pueda continuar.

Registrar como mínimo:

- quién;
- cuándo;
- qué cambió;
- valor anterior;
- valor nuevo;
- motivo cuando corresponda.

Ejemplos críticos:

- cambio de medidas;
- cambio de tela;
- cambio de precio;
- cambio de proveedor;
- cambio de fecha prometida;
- cambio de estado;
- modificación de saldo;
- aceptación/cancelación.

---

## 11. Cliente + Portal + WhatsApp

El portal del cliente es parte del producto, no una maqueta decorativa.

Debe poder mostrar según permisos:

- presupuesto;
- aceptación;
- seña;
- estado del trabajo;
- fecha estimada;
- fecha de instalación;
- saldo;
- pagos;
- documentos;
- comunicaciones;
- línea de tiempo.

### WhatsApp

WhatsApp debe consumir el mismo estado real del Trabajo 360°.

Ejemplo:

**Cliente:**
> Hola, encargué una cortina hace 15 días. ¿Cuándo la entregarían?

**WerkOS:**
> Hola Juan 👋 Tu trabajo se encuentra actualmente **en producción**. La fecha estimada de entrega es **dentro de aproximadamente 10 días**.

Esto es posible porque el ERP sabe realmente qué está pasando.

### Regla de seguridad

**La IA nunca debe inventar información del trabajo.**

Si no existe una fecha confirmada, debe decir que no existe una fecha confirmada y generar/registrar la consulta correspondiente.

La IA es una interfaz de acceso a la memoria de WerkOS; no es una fuente alternativa de verdad.

---

## 12. Estados de un trabajo

Los estados deben representar hechos operativos reales y ser inequívocos.

Ejemplo:

```text
Relevamiento ✓
Presupuesto ✓
Aceptación ✓
Seña ✓
Pedido ✓
Material ✓
Producción ●
Instalación ○
Cobro ○
```

Además del estado global, debe existir un **próximo paso** y, cuando corresponda, un **bloqueo**.

Ejemplo:

```text
Estado: Producción
Próximo paso: finalizar fabricación
Bloqueo: esperando tela Screen 5%
Responsable actual: Producción
Fecha prometida: 25/09
```

---

## 13. Dashboard: mostrar problemas, no decoración

La prioridad no es tener muchos gráficos.

Una vista útil debe responder:

> **¿Qué está bloqueado o requiere atención?**

Ejemplo:

- 7 trabajos bloqueados;
- 2 esperando tela;
- 1 esperando seña;
- 2 esperando relevamiento;
- 1 atraso de proveedor;
- 1 instalación retrasada;
- $X pendientes de cobro.

La información accionable tiene prioridad sobre dashboards decorativos.

---

## 14. Multiempresa y multisucursal

WerkOS debe soportar tanto:

### Cortinería de una sola ubicación

como:

### Cortinería sin local / digital

como:

### Empresa con múltiples sucursales

La arquitectura debe permitir que una empresa tenga sucursales/ubicaciones sin duplicar clientes, productos, reglas y memoria operacional innecesariamente.

La información debe ser compartida según permisos y alcance organizacional.

---

## 15. Regla de información compartida

Filosofía:

> **La información del cliente y del trabajo pertenece a la empresa, no a la persona que la conoce.**

Por defecto, la información operativa debe ser visible para los miembros autorizados que necesitan continuar el trabajo.

Las acciones sensibles siguen siendo controladas por permisos.

En otras palabras:

> **Información compartida + permisos de acción.**

---

## 16. Qué NO hacer

Un agente de IA o desarrollador NO debe:

- comenzar una reescritura completa sin justificación;
- crear datos falsos para demostrar funcionalidades;
- agregar empresas QA ficticias como sustituto de cuentas reales;
- volver a una arquitectura basada en localStorage para datos de negocio;
- crear microservicios por moda;
- introducir infraestructura innecesaria;
- agregar módulos porque "faltan features" sin relacionarlos con el Core;
- crear dashboards antes de resolver los flujos operativos;
- agregar IA donde primero falta modelado de datos;
- crear un chatbot que invente respuestas;
- duplicar datos manualmente entre cotización, pedido, producción e instalación;
- hacer que una pantalla vuelva a pedir información que ya existe;
- convertir WhatsApp, GPS, biometría, marketplace o Google en el centro del producto;
- sacrificar continuidad operativa por una mejora visual;
- eliminar trabajo existente sin auditar qué funciona y qué depende de él.

---

## 17. Cómo debe trabajar una IA sobre el repositorio

Antes de modificar código, la IA debe:

1. leer este documento;
2. inspeccionar la implementación existente relacionada con la tarea;
3. identificar si la funcionalidad ya existe total o parcialmente;
4. preservar lo que funciona;
5. identificar dependencias y contratos existentes;
6. proponer el cambio mínimo que acerca al Core;
7. validar TypeScript, tests y build;
8. comprobar que no creó datos falsos ni regresó a almacenamiento local como autoridad;
9. documentar cualquier deuda técnica descubierta;
10. detenerse si la solución propuesta contradice la visión del producto.

### Pregunta obligatoria antes de implementar

> **¿Esto ayuda a que una cortinería funcione sin depender de una persona?**

Si la respuesta es no, debe justificarse por qué forma parte del producto.

---

## 18. Protocolo anti-desvío

Cuando una IA proponga una nueva funcionalidad, debe clasificarla:

### A — Core

Necesaria para que el ciclo Cliente → Trabajo → Presupuesto → Pedido → Producción → Instalación → Cobro funcione correctamente.

### B — Continuidad operativa

Reduce dependencia de personas, pérdida de información o necesidad de consultas internas.

### C — Monetizable Add-on

Puede generar ingresos recurrentes pero no debe desplazar el Core.

### D — Cosmética / conveniencia

Mejora UX pero no resuelve un problema operacional importante.

### E — Distracción

No contribuye significativamente a la visión actual.

**A y B tienen prioridad. C se planifica después. D se hace con moderación. E se rechaza.**

---

## 19. Métricas que importan

WerkOS debe poder demostrar:

- tiempo promedio para entender un trabajo;
- cantidad de consultas internas necesarias;
- porcentaje de trabajos que otra persona puede continuar sin preguntar;
- porcentaje de consultas de clientes resueltas sin intervención humana;
- trabajos bloqueados;
- trabajos atrasados;
- información faltante;
- tiempo de onboarding de un empleado nuevo;
- tiempo entre aceptación y producción;
- tiempo entre producción e instalación;
- margen por trabajo;
- saldo pendiente;
- cantidad de información que se carga una sola vez y se reutiliza en todo el flujo.

---

## 20. Plan de evolución sin empezar de cero

### Fase 1 — Consolidar el Core existente

Auditar cada módulo como:

- Real
- Parcial
- Simulado
- Obsoleto

No borrar automáticamente lo parcial: primero identificar qué partes reutilizar.

### Fase 2 — Modelo Trabajo 360°

Conectar cliente, relevamiento, presupuesto, pedido, producción, instalación, cobro e historial alrededor del trabajo.

### Fase 3 — Catálogo + listas + fórmulas

Crear el modelo sólido de productos, fábricas, listas de precios, reglas y fórmulas.

### Fase 4 — CPQ

Convertir el cotizador en un verdadero configurador/precio/presupuesto vertical.

### Fase 5 — Continuidad

Auditoría, historial, bloqueos, próximos pasos y permisos.

### Fase 6 — Portal del cliente

Hacerlo operativo con datos reales del trabajo.

### Fase 7 — WhatsApp

Permitir consultas automáticas basadas exclusivamente en datos reales.

### Fase 8 — Add-ons

Una vez sólido el Core:

- AI
- WhatsApp avanzado
- Google
- Meta
- GPS
- biometría
- marketplace
- automatizaciones
- otros servicios recurrentes.

---

## 21. Criterio final de éxito

La demostración más importante de WerkOS no debe ser una lista de 50 funcionalidades.

Debe ser una historia real:

> **“Quiero una cortina.”**
>
> Se registra el cliente.
>
> Se hace el relevamiento.
>
> Se configuran las cortinas.
>
> WerkOS calcula el precio según la fórmula y lista de la fábrica.
>
> Se envía el presupuesto.
>
> El cliente acepta y paga la seña.
>
> El pedido pasa a producción sin volver a cargar la información.
>
> Se conoce dónde está el trabajo.
>
> Se programa la instalación.
>
> El instalador tiene toda la información necesaria.
>
> Se instala.
>
> Se cobra el saldo.
>
> Queda el historial.
>
> Y si el cliente escribe por WhatsApp quince días después, recibe una respuesta correcta sin que nadie tenga que llamar al vendedor.

### Esa es WerkOS.

**Menos administración. Menos errores. Más velocidad. Más dinero. Más salud mental.**

**Más tiempo libre. Más tiempo de calidad. Menos fricciones. Más tranquilidad.**

> **WerkOS — El sistema operativo de una cortinería.**
