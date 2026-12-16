# LibroEstupefacientes

Libro electronico de estupefacientes y recetas para SAMUR.

## Estructura

- `libroestupefacientes-back`: API REST Spring Boot 4.1.0 (Java 21). Consume samurapi para login y datos.
- `libroestupefacientes-front`: frontend Angular 21 con NgModules (standalone: false).

## Decisiones

- Login obligatorio, reutiliza el JWT de samurapi (mismo contrato que la intranet).
- Sin base de datos de momento: datos en memoria. Oracle se añadira mas adelante.
- Menus fijos en codigo.
- Numero de receta de 5 digitos.
- Credenciales nunca en el repositorio: se pasan por variables de entorno.
