package es.madrid.emergencias.samur.libroestupefacientes.error;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * DTO comun para devolver errores al cliente. Mismo formato que samurapi y
 * samur-back: message (texto para el usuario), idError (para buscar en logs),
 * error (descripcion tecnica) y codHttp.
 */
@Schema(description = "Contiene el error",
		example = "{\"message\": \"Pagina no encontrada\", \"idError\": \"SAMUR_2026-11-12_10:06:37_7049\", \"error\": \"No static resource\", \"codHttp\": 404}")
public class ErrorDto {

	@Schema(description = "Texto para el usuario, que informe funcionalmente del error",
			example = "Pagina no encontrada")
	private String message;

	@Schema(description = "Identificador del error, para buscarlo en los logs",
			example = "SAMUR_2026-11-12_10:06:37_7049")
	private String idError;

	@Schema(description = "Descripcion tecnica del error", example = "NullPointerException")
	private String error;

	@Schema(description = "Codigo del response http", example = "404")
	private Integer codHttp;

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public String getIdError() {
		return idError;
	}

	public void setIdError(String idError) {
		this.idError = idError;
	}

	public String getError() {
		return error;
	}

	public void setError(String error) {
		this.error = error;
	}

	public Integer getCodHttp() {
		return codHttp;
	}

	public void setCodHttp(Integer codHttp) {
		this.codHttp = codHttp;
	}
}
