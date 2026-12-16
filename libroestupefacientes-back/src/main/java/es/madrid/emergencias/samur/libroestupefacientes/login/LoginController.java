package es.madrid.emergencias.samur.libroestupefacientes.login;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

/**
 * Login de LibroEstupefacientes. Delega 1:1 en POST /login de samurapi
 * y devuelve el JWT recibido, igual que el login de la intranet.
 */
@Tag(name = "LOGIN", description = "Proxy de login contra samurapi")
@RestController
@RequestMapping("/login")
public class LoginController {

	private static final Logger log = LoggerFactory.getLogger(LoginController.class);

	private final RestClient samurApiRestClient;

	public LoginController(RestClient samurApiRestClient) {
		this.samurApiRestClient = samurApiRestClient;
	}

	@Operation(summary = "Valida credenciales contra samurapi y devuelve el JWT.")
	@PostMapping
	public ResponseEntity<TokenDto> login(@Valid @RequestBody CredencialesDto credenciales) {
		log.info("Proxy login -> samurapi /login para usuario {}", credenciales.shortName());
		TokenDto token = samurApiRestClient.post()
				.uri("/login")
				.body(credenciales)
				.retrieve()
				.body(TokenDto.class);
		return ResponseEntity.ok(token);
	}
}
