package com.sprintsense.auth.authentication.config;



import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
public class CustomOAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    // Loads from application.properties or ENV: SPRINTSENSE_GATEWAY_URL
    @Value("${sprintsense.gateway.url}")
    private String gatewayUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, 
                                        HttpServletResponse response, 
                                        Authentication authentication) throws IOException {
        
        // 1. Extract User details from Google principal
        OAuth2User oUser = (OAuth2User) authentication.getPrincipal();
        
        String email = oUser.getAttribute("email");
        String name = oUser.getAttribute("name");
        String photo = oUser.getAttribute("picture");

        // 2. Encode parameters to prevent URL breakage
        String encodedName = URLEncoder.encode(name != null ? name : "", StandardCharsets.UTF_8);
        String encodedPhoto = URLEncoder.encode(photo != null ? photo : "", StandardCharsets.UTF_8);

        // 3. Construct the target URL for the Node.js Gateway callback [cite: 51, 62]
        // This ensures Spring only talks to Port 3000
        String targetUrl = String.format("%s/api/auth/google/callback?email=%s&name=%s&photo=%s", 
                            gatewayUrl, email, encodedName, encodedPhoto);
        
        // 4. Redirect to the Gateway [cite: 39, 56]
        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}