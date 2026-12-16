package es.madrid.emergencias.samur.libroestupefacientes.version;

import io.swagger.v3.oas.annotations.media.Schema;

/** Nombre de la aplicacion y version desplegada. */
@Schema(description = "Nombre de la aplicacion y version desplegada.")
public record VersionDto(
		@Schema(description = "Version desplegada") String version,
		@Schema(description = "Nombre de la aplicacion") String applicationName) {
}
