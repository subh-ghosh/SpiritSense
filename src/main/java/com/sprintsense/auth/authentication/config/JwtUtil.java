package com.sprintsense.auth.authentication.config;


import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;
import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.nio.charset.StandardCharsets;

@Component
public class JwtUtil {

    // In production, move this to application.properties as a 32+ character string
    private final String SECRET_STRING = "your-super-secret-permanent-key-32-chars-min";
    private final SecretKey key = Keys.hmacShaKeyFor(SECRET_STRING.getBytes(StandardCharsets.UTF_8));

    /**
     * Generates a Session Token valid for 7 Days.
     * @param email User email
     * @param userId The usr_xxx application ID
     */
    public String generateSessionToken(String email, String userId) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("email", email);
        claims.put("userId", userId);

        long sevenDaysInMs = 604800 * 1000L; // 7 days 

        return Jwts.builder()
                .setClaims(claims)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + sevenDaysInMs))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public Claims validateAndExtractClaims(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (Exception e) {
            return null; // Token expired or tampered [cite: 67]
        }
    }

    // Add this inside your JwtUtil class
public String extractEmail(String token) {
    Claims claims = validateAndExtractClaims(token);
    return claims != null ? (String) claims.get("email") : null;
}
}
