package es.madrid.emergencias.samur.libroestupefacientes.error;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.stereotype.Component;

/**
 * Genera un identificador unico por error que se incluye en logs y en la
 * cabecera HTTP "idError". Sirve para que el cliente reporte un error y
 * podamos buscarlo en los logs.
 */
@Component
public class GeneradorIdError {

	public String generarId() {
		LocalDateTime ahora = LocalDateTime.now();
		String fecha = ahora.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
		String hora = ahora.format(DateTimeFormatter.ofPattern("HH:mm:ss"));
		int random = ThreadLocalRandom.current().nextInt(0, 10000);
		return "SAMUR_" + fecha + "_" + hora + "_" + random;
	}
}
