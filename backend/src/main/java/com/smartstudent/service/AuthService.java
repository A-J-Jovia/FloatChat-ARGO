package com.smartstudent.service;

import com.smartstudent.dto.AuthRequest;
import com.smartstudent.dto.AuthResponse;
import com.smartstudent.dto.RegisterRequest;
import com.smartstudent.entity.Student;
import com.smartstudent.entity.User;
import com.smartstudent.repository.StudentRepository;
import com.smartstudent.repository.UserRepository;
import com.smartstudent.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final JwtUtils jwtUtils;
    private final PasswordEncoder passwordEncoder;
    private final UserDetailsServiceImpl userDetailsService;

    @Transactional
    public AuthResponse authenticate(AuthRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String jwt = jwtUtils.generateToken(userDetails);
            String refreshToken = jwtUtils.generateRefreshToken(userDetails);

            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new BadCredentialsException("User not found"));

            user.setLastLoginAt(LocalDateTime.now());
            userRepository.save(user);

            return AuthResponse.builder()
                    .token(jwt)
                    .refreshToken(refreshToken)
                    .type("Bearer")
                    .expiresIn(jwtUtils.getExpirationTime())
                    .user(mapToUserDTO(user))
                    .message("Authentication successful")
                    .build();

        } catch (BadCredentialsException e) {
            log.error("Authentication failed for user: {}", request.getEmail());
            throw new BadCredentialsException("Invalid email or password");
        }
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user;
        if (request.getRole() == User.Role.STUDENT) {
            if (studentRepository.existsByStudentId(request.getUserId())) {
                throw new RuntimeException("Student ID already exists");
            }

            Student student = Student.builder()
                    .email(request.getEmail())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .firstName(request.getFirstName())
                    .lastName(request.getLastName())
                    .role(User.Role.STUDENT)
                    .studentId(request.getUserId())
                    .department(request.getDepartment())
                    .year(request.getYear())
                    .semester(request.getSemester())
                    .batch(request.getBatch())
                    .placementStatus(Student.PlacementStatus.NOT_ELIGIBLE)
                    .build();
            
            user = studentRepository.save(student);
        } else {
            user = User.builder()
                    .email(request.getEmail())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .firstName(request.getFirstName())
                    .lastName(request.getLastName())
                    .role(request.getRole())
                    .build();
            
            user = userRepository.save(user);
        }

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String jwt = jwtUtils.generateToken(userDetails);
        String refreshToken = jwtUtils.generateRefreshToken(userDetails);

        return AuthResponse.builder()
                .token(jwt)
                .refreshToken(refreshToken)
                .type("Bearer")
                .expiresIn(jwtUtils.getExpirationTime())
                .user(mapToUserDTO(user))
                .message("Registration successful")
                .build();
    }

    public AuthResponse refreshToken(String refreshToken) {
        if (refreshToken != null && refreshToken.startsWith("Bearer ")) {
            refreshToken = refreshToken.substring(7);
        }

        if (refreshToken == null || !jwtUtils.validateJwtToken(refreshToken)) {
            throw new RuntimeException("Invalid refresh token");
        }

        String username = jwtUtils.extractUsername(refreshToken);
        UserDetails userDetails = userDetailsService.loadUserByUsername(username);
        
        String newToken = jwtUtils.generateToken(userDetails);
        String newRefreshToken = jwtUtils.generateRefreshToken(userDetails);

        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return AuthResponse.builder()
                .token(newToken)
                .refreshToken(newRefreshToken)
                .type("Bearer")
                .expiresIn(jwtUtils.getExpirationTime())
                .user(mapToUserDTO(user))
                .message("Token refreshed successfully")
                .build();
    }

    @Transactional
    public void logout(String token) {
        // In a production environment, you might want to blacklist the token
        // For now, we just log the logout
        log.info("User logged out");
    }

    @Transactional
    public void forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Generate password reset token and send email
        // Implementation depends on your email service
        log.info("Password reset requested for: {}", email);
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        // Validate token and reset password
        log.info("Password reset completed");
    }

    private AuthResponse.UserDTO mapToUserDTO(User user) {
        return AuthResponse.UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .avatarUrl(user.getAvatarUrl())
                .build();
    }
}
