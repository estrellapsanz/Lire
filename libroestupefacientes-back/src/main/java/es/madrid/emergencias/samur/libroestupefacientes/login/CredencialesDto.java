package es.madrid.emergencias.samur.libroestupefacientes.login;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * Credenciales de ApliUsuarios. Mismo contrato que samurapi y que la intranet.
 */
@Schema(description = "Credenciales del usuario (mismo contrato que samurapi).")
public record CredencialesDto(
		@NotBlank
		@Schema(description = "Nombre corto de ApliUsuarios.", example = "jxsamur")
		String shortName,

		@NotBlank
		@Schema(description = "Password de ApliUsuarios.")
		String password) {
}
