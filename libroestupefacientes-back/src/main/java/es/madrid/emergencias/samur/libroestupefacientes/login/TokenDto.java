package es.madrid.emergencias.samur.libroestupefacientes.login;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Token JWT devuelto por samurapi.
 */
@Schema(description = "Token JWT devuelto por samurapi.")
public record TokenDto(
		@Schema(description = "Token JWT (base64 url).")
		String token) {
}
