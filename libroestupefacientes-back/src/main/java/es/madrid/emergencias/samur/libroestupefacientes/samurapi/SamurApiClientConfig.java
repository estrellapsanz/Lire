package es.madrid.emergencias.samur.libroestupefacientes.samurapi;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

/**
 * RestClient contra samurapi. La URL base viene de {@code samurapi.base-url}.
 *
 * Se usa SimpleClientHttpRequestFactory (HttpURLConnection) en lugar del
 * java.net.http por defecto: en algunos Windows el HttpClient de JDK no puede
 * abrir su conexion de loopback al arrancar.
 */
@Configuration
public class SamurApiClientConfig {

	@Bean
	public RestClient samurApiRestClient(@Value("${samurapi.base-url}") String baseUrl) {
		return RestClient.builder()
				.baseUrl(baseUrl)
				.requestFactory(new SimpleClientHttpRequestFactory())
				.build();
	}
}
