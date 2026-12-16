package es.madrid.emergencias.samur.libroestupefacientes.error;

import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import jakarta.validation.ConstraintViolationException;

/**
 * Handler global de excepciones. Devuelve siempre un ErrorDto con un idError
 * que tambien aparece en la cabecera "idError" y en el log.
 * <p>
 * Los errores de samurapi se devuelven al front con el mismo codigo HTTP
 * (por ejemplo 401 si las credenciales no son validas); si samurapi no
 * responde se devuelve 502.
 */
@ControllerAdvice
@Order(100)
public class RestValidationExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(RestValidationExceptionHandler.class);

	private final GeneradorIdError generadorIdError;

	public RestValidationExceptionHandler(GeneradorIdError generadorIdError) {
		this.generadorIdError = generadorIdError;
	}

	@ExceptionHandler(ConstraintViolationException.class)
	public ResponseEntity<ErrorDto> handleConstraintViolation(ConstraintViolationException ex) {
		String detalle = ex.getConstraintViolations().stream().map(cv -> {
			String path = cv.getPropertyPath().toString();
			return path.substring(path.lastIndexOf('.') + 1) + ": " + cv.getMessage();
		}).collect(Collectors.joining("; "));
		return respuesta(HttpStatus.BAD_REQUEST, "Error de validacion de parametros: " + detalle, ex, null);
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ErrorDto> handleMethodArgumentNotValid(MethodArgumentNotValidException ex) {
		StringBuilder detalle = new StringBuilder();
		ex.getBindingResult().getFieldErrors().forEach(error ->
			detalle.append(error.getField()).append(": ").append(error.getDefaultMessage()).append("; ")
		);
		return respuesta(HttpStatus.BAD_REQUEST, "Error de validacion de campos: " + detalle, ex, null);
	}

	@ExceptionHandler(MissingServletRequestParameterException.class)
	public ResponseEntity<ErrorDto> handleMissingParameter(MissingServletRequestParameterException ex) {
		return respuesta(HttpStatus.BAD_REQUEST, "El parametro " + ex.getParameterName() + " es requerido", ex, null);
	}

	@ExceptionHandler(MethodArgumentTypeMismatchException.class)
	public ResponseEntity<ErrorDto> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
		return respuesta(HttpStatus.BAD_REQUEST, "El formato de los parametros no es correcto", ex, null);
	}

	@ExceptionHandler(NoHandlerFoundException.class)
	public ResponseEntity<ErrorDto> handleNotFound(NoHandlerFoundException ex) {
		return respuesta(HttpStatus.NOT_FOUND, "Pagina no encontrada", ex, null);
	}

	/** Ruta inexistente (con spring.web.resources.add-mappings=true llega como recurso no encontrado). */
	@ExceptionHandler(NoResourceFoundException.class)
	public ResponseEntity<ErrorDto> handleNoResource(NoResourceFoundException ex) {
		return respuesta(HttpStatus.NOT_FOUND, "Pagina no encontrada", ex, null);
	}

	/** samurapi respondio con un error HTTP: se conserva el codigo y su idError si lo envia. */
	@ExceptionHandler(RestClientResponseException.class)
	public ResponseEntity<ErrorDto> handleSamurApiError(RestClientResponseException ex) {
		HttpStatusCode status = ex.getStatusCode();
		String idErrorSamurApi = ex.getResponseHeaders() != null ? ex.getResponseHeaders().getFirst("idError") : null;
		return respuesta(status, "Error al consultar samurapi", ex, idErrorSamurApi);
	}

	/** samurapi no responde (caido o sin red). */
	@ExceptionHandler(ResourceAccessException.class)
	public ResponseEntity<ErrorDto> handleSamurApiNoDisponible(ResourceAccessException ex) {
		return respuesta(HttpStatus.BAD_GATEWAY, "samurapi no esta disponible", ex, null);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ErrorDto> handleRuntime(Exception ex) {
		return respuesta(HttpStatus.INTERNAL_SERVER_ERROR, "Error interno del servidor", ex, null);
	}

	private ResponseEntity<ErrorDto> respuesta(HttpStatusCode status, String message, Exception ex,
			String idErrorExistente) {
		String idError = (idErrorExistente != null && !idErrorExistente.isBlank())
				? idErrorExistente : generadorIdError.generarId();
		ErrorDto errorDto = new ErrorDto();
		errorDto.setMessage(message);
		errorDto.setError(ex.getMessage());
		errorDto.setIdError(idError);
		errorDto.setCodHttp(status.value());
		log.error("IdError={} - {}", idError, message, ex);
		return ResponseEntity.status(status).header("idError", idError).body(errorDto);
	}
}
