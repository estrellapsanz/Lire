package es.madrid.emergencias.samur.libroestupefacientes.version;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

/**
 * Devuelve la version de esta aplicacion, no la de samurapi.
 * La version sale de {@code aplicacion.version}, que Maven rellena con la del
 * pom al empaquetar.
 */
@Tag(name = "INFO", description = "Version de la aplicacion")
@RestController
public class VersionController {

	@Value("${aplicacion.version}")
	private String version;

	@Value("${spring.application.name}")
	private String applicationName;

	@Operation(summary = "Devuelve el nombre y la version de esta aplicacion.")
	@ApiResponse(responseCode = "200", description = "Nombre y version desplegada",
			content = @Content(mediaType = "application/json", schema = @Schema(implementation = VersionDto.class)))
	@GetMapping("/version")
	public ResponseEntity<VersionDto> getVersion() {
		return ResponseEntity.ok(new VersionDto(version, applicationName));
	}
}
