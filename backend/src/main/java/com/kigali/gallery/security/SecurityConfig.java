package com.kigali.gallery.security;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Value("${app.security.enabled:false}")
    private boolean enabled;

    @Value("${app.cors.origins:http://localhost:5173}")
    private List<String> corsOrigins;

    @Autowired
    private JwtAuthFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        if (!enabled) {
            http.authorizeHttpRequests(a -> a.anyRequest().permitAll());
            return http.build();
        }

        http.authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()

                .requestMatchers("/api/users/**").hasRole("ADMIN")
                .requestMatchers("/api/dashboard/**").hasAnyRole("ADMIN", "CURATOR")

                .requestMatchers(HttpMethod.PATCH, "/api/exhibition-bookings/*/status").hasAnyRole("ADMIN", "CURATOR")
                .requestMatchers(HttpMethod.PATCH, "/api/exhibition-bookings/cancel-day").hasAnyRole("ADMIN", "CURATOR")
                .requestMatchers(HttpMethod.POST, "/api/displayed-artworks/save").hasAnyRole("ADMIN", "CURATOR")
                .requestMatchers(HttpMethod.DELETE, "/api/displayed-artworks/delete/*").hasAnyRole("ADMIN", "CURATOR")

                .requestMatchers(HttpMethod.POST, "/api/exhibition-bookings/save")
                .hasAnyRole("ADMIN", "CURATOR", "ARTIST")
                .requestMatchers(HttpMethod.PUT, "/api/exhibition-bookings/update/*")
                .hasAnyRole("ADMIN", "CURATOR", "ARTIST")

                // every other change (create, update, delete, assign) is for administrators
                .requestMatchers(HttpMethod.POST, "/api/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/**").hasRole("ADMIN")

                // reading needs a valid login
                .anyRequest().authenticated())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) -> {
                            res.setStatus(401);
                            res.setContentType("text/plain;charset=UTF-8");
                            res.getWriter().write("Authentication is required");
                        })
                        .accessDeniedHandler((req, res, ex) -> {
                            res.setStatus(403);
                            res.setContentType("text/plain;charset=UTF-8");
                            res.getWriter().write("You do not have permission to do this");
                        }))
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(corsOrigins);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    // we authenticate with our own filter, so this stops Spring creating a default
    // user and password
    @Bean
    public UserDetailsService noDefaultUsers() {
        return username -> {
            throw new UsernameNotFoundException(username);
        };
    }
}