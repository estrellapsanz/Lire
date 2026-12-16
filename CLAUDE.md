# CLAUDE.md

Guía del proyecto **Libro de Estupefacientes** para Claude Code y para cualquiera
que se incorpore. Recoge las decisiones tomadas, funcionales y técnicas.
Es un documento vivo: se amplía según se van cerrando decisiones.

## Objetivo

Digitalizar el **libro de contabilidad de estupefacientes** y el **talonario de
recetas** de SAMUR-Protección Civil, para eliminar el papel y evitar que el
médico introduzca los mismos datos dos veces (en la HCE y en el talonario).

Fármacos implicados: fentanilo, morfina y Dolantina (petidina).

---

## Estructura

```
LibroEstupefacientes/
├── pom.xml                     Padre (Spring Boot 4.1.0, Java 21)
├── libroestupefacientes-back/  API REST (jar)
└── libroestupefacientes-front/ Angular 21
```

## Comandos

```bash
# Front (http://localhost:4200)
cd libroestupefacientes-front
npm start          # ng serve
npm run build      # build de producción

# Back (http://localhost:8081/rest)
mvn -DskipTests package
# Swagger: http://localhost:8081/rest/swagger-ui.html
```

El back necesita **Java 21**. Con el JDK 25 de IntelliJ falla al arrancar con un
error de loopback (tanto el `RestClient` como el endpoint NIO de Tomcat).

---

## Decisiones funcionales

### Receta

- Se **genera automáticamente** al cerrar una historia clínica con un
  estupefaciente suministrado. Se genera **una receta por cada estupefaciente**
  registrado en las tablas de HCE, asociada a los pacientes del informe.
- **Datos mínimos**: fármaco, identificador, fecha, nombre del médico y número
  de colegiado, nombre y DNI del paciente, y unidades suministradas.
- **Numeración correlativa de 5 dígitos** (en papel eran 4). La serie arranca
  en `58000`, por la foto de la receta en papel. Constante `PRIMER_NUMERO` en
  `receta.service.ts`.
- Toda receta está asociada a un **colegiado**, médico o farmacéutico, y puede
  tener o no un paciente administrado.
- **Modificación manual** permitida, por posibles datos incorrectos.
- **Observaciones separadas**: una del facultativo y otra de farmacia.

### Firma

- La receta la **valida o firma siempre un médico**. Puede ser el mismo que hizo
  la historia en HCE, o el médico supervisor de guardia ("Charly" o "Bravo"),
  que la crea desde cero y la asocia a un número de historia creado por un
  enfermero u otro profesional.
- Si la historia tiene un estupefaciente y quien la firma no es médico, la
  receta se genera igualmente pero queda **pendiente de firma**.
- **Administrado o no** se indica **en el momento de la firma**, no en el alta.
  No se administra si se rompe o se carga sin suministrar. En el alta manual no
  se pregunta: el motivo (rotura, extravío, robo, precarga) ya implica que no
  hubo administración.
- El alta manual se cierra con el botón **Firmar**, que pide confirmación en un
  diálogo y deja la receta **firmada**. El diálogo resume lo que se va a emitir:

  > La receta de \<medicamento\> (\<n\> unidades) con identificador \<nº\> va a
  > ser emitida en nombre de \<nombre del colegiado\>

### Recetas sin historia clínica

Para roturas y reposiciones de farmacia móvil. Pueden ir firmadas por alguien de
farmacia. Motivos:

- Suministrado (es el único motivo con paciente)
- Precarga sin suministro
- Rotura
- Extravío
- Robo

### Unidad Fostrot (farmacia móvil)

- Hay que **registrar qué estupefacientes se han suministrado con origen en la
  Unidad Fostrot** (check en la receta).
- Al volver a base, la Unidad Fostrot **genera una receta de reposición** para
  que farmacia reponga el estuche.

### Libro de registro electrónico

Cada receta genera una línea con: número de receta, número de informe clínico
(si lo hay), fecha del suministro, nombre del administrador del estupefaciente,
unidades suministradas, observaciones del médico, observaciones opcionales del
farmacéutico y total de unidades que quedan en almacén (lo aporta farmacia).

Movimientos: **retirada** (por administración, descuenta unidades) y **aumento
de stock** (suma las unidades añadidas).

Pantalla *Libro → Consultar*, titulada **"Libro de contabilidad de
estupefacientes de Farmacia"**. Columnas: Fecha, Nº receta oficial / Orden de
dispensación, Entrada, Salida, Destinatario (nº de historia clínica),
Prescriptor (nº de colegiado), Observaciones y Saldo.

El saldo se lleva **por fármaco**, como en el libro de papel, así que la
pantalla tiene un selector y se consulta un fármaco cada vez. Arranca en
`SALDO_INICIAL = 100` (`libro.service.ts`).

Las líneas no se guardan aparte, se calculan: las **salidas** salen de las
recetas firmadas de ese fármaco (fecha, nº de receta, unidades, nº de informe,
nº de colegiado y observaciones) y las **entradas** son datos de prueba hasta
que exista la gestión de pedidos a farmacia.

### Formulario de nueva receta

Pantalla **"Nueva receta estupefacientes"** (menú *Nueva receta*). Cubre **solo**
el caso de que **no exista historia clínica asociada**: rotura, extravío, robo,
precarga y recetas emitidas por farmacia. Lo advierte un aviso en la cabecera del
formulario.

Por eso **no hay selector de origen**: el alta siempre es sin historia asociada.
Las recetas que vienen de una HCE se recuperarán en *Pendientes firma*, y es ahí
donde aparecerá esa distinción.

- **Equipo** y **Unidad** son campos separados y **obligatorios**.
- La **fecha no puede ser posterior a hoy**: el calendario no deja elegir días
  futuros (`[max]`) y el formulario lo valida.
- **Todos los campos son obligatorios** salvo las observaciones y el check de la
  Unidad Fostrot.
- Los **datos del paciente** (nombre, tipo de documento y documento) solo se
  piden, y son obligatorios, cuando el motivo es **Suministrado**. Con cualquier
  otro motivo no hay paciente: los campos ni se muestran ni se guardan.
- **Fármaco, Unidades y Motivo** van siempre en la misma línea.
- **Tipo de documento**: DNI, NIE, Pasaporte u Otros. DNI y NIE validan el
  formato y la letra de control; el pasaporte, de 6 a 9 caracteres
  alfanuméricos; con "Otros" no se valida el formato.
- El colegiado responsable es **Dr./Dra.** o **Farmacéutico/a**.
- Los campos de nombre ocupan el doble de ancho que el resto, y el formulario
  ocupa todo el ancho de la pantalla.
- Al firmar se muestra un **toast verde arriba a la derecha** con el texto
  "Operación realizada correctamente". Si el formulario tiene errores, sale el
  **toast rojo** avisando de los campos obligatorios.

### Recetas firmadas

Listado en el menú *Firmadas*. Columnas: Nº receta, Fecha, Dr./Dra.,
Medicamento, Nº de informe, Equipo y Unidad. Todas se pueden ordenar; se filtra
por las seis últimas.

Maquetación copiada de las tablas de `samurapi-front` (`pages/trazas`): los
filtros van en un formulario **encima** de la tabla, no dentro de la cabecera,
porque metidos en las celdas ensanchaban las columnas y obligaban a desplazarse
en horizontal. La tabla usa `width: 100%` con `table-layout: fixed`, así que se
ajusta al ancho de la pantalla. Debajo, un `mat-paginator`.

### Navegación

Menús fijos en código, hasta que se guarden en base de datos:

- **Recetas**: Nueva receta, Pendientes firma, Firmadas
- **Libro**: Consultar

### Acceso

El **login es obligatorio**. A diferencia de la intranet (`samur`), aquí no hay
un `ConfigService` con `loginEnabled` que permita desactivarlo.

---

## Decisiones técnicas

### Proyecto de referencia

La base es **`workspace/samur`** (`samur-front` y `samur-back`), no
`workspace/intranet`, que es un proyecto distinto y más antiguo.

### Front

- **Angular 21** con **NgModules** (`standalone: false`) y **zoneless**.
  Ojo: `samur-front` va en Angular 22, así que **no** se pueden copiar
  `ChangeDetectionStrategy.Eager` ni `withXhr()`, que no existen en 21.
- **Angular Material M3**. Tema en `custom-theme.scss`: azul corporativo
  `#0055a0`, tipografía **DM Sans**, iconos **Material Symbols Outlined** vía
  `MAT_ICON_DEFAULT_OPTIONS` con `fontSet: 'material-symbols-outlined'`.
  Sin esto los iconos se ven como texto.
- Estructura de carpetas, copiada de `samur-front`:

```
src/app/
├── components/layout/   header, footer, navbar, sidenav
├── components/pages/    login, inicio, proximamente, recetas/, libro/
├── components/shared/   SharedModule: ConfirmarDialog y Proximamente
├── services/            login-service, menu.service, receta.service
├── models/              DTOs e interfaces
├── validators/          DNI, NIE y pasaporte
└── guards/              auth-guard
```

**Carga diferida.** `AppModule` solo tiene el armazón (header, navbar, sidenav,
footer, inicio y login) con sus módulos de Material. Las pantallas viven en
módulos de funcionalidad que el router carga bajo demanda:

- `/recetas` → `RecetasModule` (tabla, datepicker, diálogo, snackbar, select…)
- `/libro` → `LibroModule`

Lo compartido entre ambos está en `SharedModule`. Con esto el bundle inicial
pasó de 1 MB a unos 660 kB, con `recetas-module` en un chunk aparte.

- **Orden de carga de estilos** en `styles.scss` (no reordenar):
  `custom-theme` → `variables` → `typography` → `layout` → `utilities`.
- **Convenciones SCSS**: selectores de elemento (`mat-card`, `form`, `footer`)
  antes que clases propias; clases solo si hay varios elementos del mismo tipo o
  para contenedores de maquetación; sin `!important` fuera de `::ng-deep`;
  colores siempre de variables (`var(--mat-sys-*)` o `vars.$color-*`).
- **Llamadas al back**: `environment.apiUrl` con URL absoluta en desarrollo
  (`http://localhost:8081/rest`) y CORS, igual que `samur-front`. **Sin proxy**,
  para que funcione con `ng serve` a secas.
- El logo `images/samur.png` vive en `public/images/`.
- Budget de bundle en 700 kB de aviso y 1 MB de error, el mismo de
  `samur-front`. Con la carga diferida el bundle inicial cabe de sobra; si
  vuelve a dispararse, la salida es mover pantallas a su módulo, no subir el
  budget.
- Diálogos de confirmación: componente compartido `ConfirmarDialog`
  (`components/shared/confirmar-dialog`), reutilizable con `MatDialog`.
- Validadores propios en `src/app/validators/` (DNI, NIE y pasaporte).
- **Toasts**: clases globales `toast-exito` (verde) y `toast-error` (rojo) en
  `_utilities.scss`, aplicadas con `panelClass`. Van en los estilos globales
  porque el snackbar se pinta en un overlay fuera del componente. Ojo: Material
  21 usa los tokens `--mat-snack-bar-*`; los antiguos `--mdc-snackbar-*` no
  pintan nada.
- **Datos de prueba**: `RecetaService` carga unas recetas inventadas al
  arrancar, solo cuando `environment.production` es `false`, para no tener la
  tabla vacía mientras no hay base de datos.

### Back

- **Spring Boot 4.1.0**, Java 21, empaquetado **jar**, puerto **8081**.
- Todos los endpoints cuelgan de **`/rest`** (`spring.mvc.servlet.path`).
- **Sin Lombok**: DTOs como `record` y getters/setters a mano.
- **Login**: proxy 1:1 contra `POST /login` de **samurapi**
  (`samurapi.base-url`, por defecto `http://localhost:8080/samurapi/rest`).
  El front guarda el JWT en `sessionStorage` (`jwt`) y el nombre (`name`).
- **Manejo de errores**: `@ControllerAdvice` en el paquete `error`, portado de
  `samur-back`. Mantiene el código HTTP de samurapi (401 si las credenciales no
  valen), devuelve 502 si samurapi no responde y propaga la cabecera `idError`.
  Sin esto, cualquier error de samurapi llegaba al front como 500.
- **CORS** configurado para `http://localhost:4200`, expone `idError`.
- **Versión**: `GET /version` devuelve nombre y versión de la aplicación. El
  valor sale de `aplicacion.version=@project.version@` en
  `application.properties`, que Maven sustituye al empaquetar gracias al
  `<resources>` con `filtering` del pom. El pie de página del front la muestra;
  si el back no responde, no enseña versión en vez de inventarse un número.
- `SamurApiClientConfig` usa `SimpleClientHttpRequestFactory` en vez del cliente
  HTTP del JDK. Es un rodeo al error de loopback del JDK 25; funciona igual en
  Java 21 y evita sorpresas con otros JDK.

### Persistencia

**Todavía no hay base de datos.** Los datos viven en memoria
(`receta.service.ts`) y se pierden al recargar. Oracle vendrá después.

No copiar nunca las credenciales de Oracle en claro que tiene la intranet en su
`application.properties`: irán por variables de entorno.

---

## Pendiente de decidir

- **Firma**: usuario y contraseña, firma digital o certificado electrónico. Qué
  exige la normativa de la Comunidad de Madrid. Es el punto de partida antes de
  diseñar nada.
- **Autorización** de la Comunidad de Madrid para sustituir el papel, con
  control de accesos y trazabilidad.
- **Equivalencias de presentaciones** (ampollas, miligramos) para descontar el
  stock correctamente.
- **Médico de guardia**: ¿se mira el cuadrante para saber quién es, o cualquiera
  con rol de médico puede firmar una receta generada desde una HCE? La calidad
  de los datos del cuadrante es un riesgo.
- **Farmacia móvil**: cómo verificar la reposición sin receta previa y cómo
  registrar la firma en el momento.
- **Cuadre de stock**: hoy farmacia hace salidas globales mensuales, que no
  encajan con un control exacto. Pendiente confirmar si el saldo del libro crece
  o decrece en una retirada.
- **Número inicial de la serie** (`58000`).
- **Pasaporte**: la validación es genérica (6-9 alfanuméricos), porque los
  pasaportes extranjeros no siguen un formato único.
- **Columnas del libro que faltan** frente a los requisitos recogidos: el
  nombre del administrador del estupefaciente y las observaciones del
  farmacéutico. No están en la pantalla ni en el alta de receta.
- **Entradas de stock**: hoy son datos de prueba. Falta decidir cómo se dan de
  alta los pedidos a farmacia (¿un "Alta" dentro del menú Libro?).
