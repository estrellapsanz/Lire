package es.madrid.emergencias.samur.libroestupefacientes.health;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "HEALTH", description = "Estado de la aplicacion")
@RestController
@RequestMapping("/health")
public class HealthController {

	@Operation(summary = "Comprueba que la aplicacion responde.")
	@GetMapping
	public Map<String, String> health() {
		return Map.of("status", "UP", "application", "libroestupefacientes");
	}
}
