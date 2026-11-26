package com.marketplace.config;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;

import com.marketplace.security.CustomUserDetailsService;
import com.marketplace.security.JwtAuthenticationFilter;
import com.marketplace.security.JwtTokenProvider;

/**
 * OAuth2 Security Configuration for the marketplace application Handles
 * authentication and authorization using JWT tokens
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

	@Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
	private String issuerUri;

	@Value("${spring.security.oauth2.resourceserver.jwt.jwk-set-uri}")
	private String jwkSetUri;

	private final JwtTokenProvider tokenProvider;
	private final CustomUserDetailsService customUserDetailsService;

	public SecurityConfig(JwtTokenProvider tokenProvider, CustomUserDetailsService customUserDetailsService) {
		this.tokenProvider = tokenProvider;
		this.customUserDetailsService = customUserDetailsService;
	}

	/*
	 * Proveedor de autenticación que permite a Spring Security usar nuestro
	 * servicio de usuarios y la codificación de contraseñas. Es decir, le dice a
	 * Spring Security cómo verificar si un usuario es válido cuando hace login.
	 * Necesario para validar el login correctamente.
	 */
	@Bean
	public DaoAuthenticationProvider authenticationProvider() {
		DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
		authProvider.setUserDetailsService(customUserDetailsService);
		authProvider.setPasswordEncoder(passwordEncoder());
		return authProvider;
	}

	/*
	 * 31.03.25
	 * 
	 * @Bean public SecurityFilterChain filterChain(HttpSecurity http) throws
	 * Exception { http.csrf(csrf -> csrf.disable()) .sessionManagement(session ->
	 * session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
	 * .authorizeHttpRequests(auth -> auth // Public endpoints
	 * .requestMatchers("/auth/**", "/users/register", "/public/**",
	 * "/services/summary").permitAll() .requestMatchers("/auth/**",
	 * "/users/register", "/public/**").permitAll() // Client specific //
	 * //endpoints .requestMatchers("/clients/**").hasRole("CLIENT") // Bidder
	 * specificendpoints .requestMatchers("/bidders/**").hasRole("BIDDER") // Admin
	 * endpoints .requestMatchers("/admin/**").hasRole("ADMIN")// All other
	 * endpoints requireauthentication .anyRequest().authenticated())
	 * .authenticationProvider(authenticationProvider()) .addFilterBefore(new
	 * JwtAuthenticationFilter(tokenProvider, customUserDetailsService),
	 * UsernamePasswordAuthenticationFilter.class); return http.build(); }
	 */
	@Bean
	public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
		http.cors(cors -> cors.configurationSource(request -> {
			var corsConfig = new CorsConfiguration();
			corsConfig.setAllowedOrigins(List.of("http://localhost:3000"));
			corsConfig.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
			corsConfig.setAllowedHeaders(List.of("*"));
			corsConfig.setAllowCredentials(true);
			return corsConfig;
		})).csrf(csrf -> csrf.disable())
				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.authorizeHttpRequests(auth -> auth
						.requestMatchers("/auth/**", "/users/register", "/public/**", "/users/public/**",
								"/bidder-services/bidder/*/services", "/userWorkplaces/*", "/services/summary",
								"/services/options", "/images/**", "/users/bidders/top", "/{id}/selected-bidder-quote",
								"/iva-taxes/**", "/projects/apply-tax", "/platform/reviews/**", "/services/bidder/**",
								"/payments/project/**")
						.permitAll().requestMatchers("/config/**").authenticated()
						.requestMatchers("/payments/reservation", "/payments/project/**").hasRole("CLIENT")
						.requestMatchers("/payments/**").hasRole("BIDDER")
						.requestMatchers(HttpMethod.POST, "/users/bidders", "/contact").permitAll()
						.requestMatchers("/clients/**").hasRole("CLIENT").requestMatchers("/bidders/**")
						.hasRole("BIDDER").requestMatchers("/admin/**").hasRole("ADMIN").anyRequest().authenticated())
				.authenticationProvider(authenticationProvider())
				.addFilterBefore(new JwtAuthenticationFilter(tokenProvider, customUserDetailsService),
						UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}

	/*
	 * @Bean public SecurityFilterChain filterChain(HttpSecurity http) throws
	 * Exception { http.csrf(csrf -> csrf.disable()) .sessionManagement(session ->
	 * session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
	 * .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
	 * 
	 * return http.build(); }
	 */

	@Bean
	public JwtDecoder jwtDecoder() {
		return NimbusJwtDecoder.withJwkSetUri(jwkSetUri).build();
	}

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
		return config.getAuthenticationManager();
	}

	@Bean
	public JwtAuthenticationConverter jwtAuthenticationConverter() {
		JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
		converter.setJwtGrantedAuthoritiesConverter(jwt -> jwt.getClaimAsStringList("roles").stream()
				.map(role -> "ROLE_" + role).map(SimpleGrantedAuthority::new).collect(Collectors.toList()));
		return converter;
	}

}
