package kz.hw1.controller;

import jakarta.validation.Valid;
import kz.hw1.dto.AuthRequest;
import kz.hw1.dto.PasswordRequest;
import kz.hw1.dto.TokenResponse;
import kz.hw1.dto.UserResponse;
import kz.hw1.dto.UsernameRequest;
import kz.hw1.entity.User;
import kz.hw1.repository.UserRepository;
import kz.hw1.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequiredArgsConstructor
public class AuthController {

  private final UserRepository users;
  private final PasswordEncoder encoder;
  private final JwtService jwt;

  @PostMapping("/api/auth/signup")
  @ResponseStatus(HttpStatus.CREATED)
  public TokenResponse signup(@Valid @RequestBody AuthRequest request) {
    requireFreeUsername(request.username());
    var user = new User();
    user.setUsername(request.username());
    user.setPassword(encoder.encode(request.password()));
    return new TokenResponse(jwt.generate(users.save(user)));
  }

  @PostMapping("/api/auth/login")
  public TokenResponse login(@Valid @RequestBody AuthRequest request) {
    var user = users.findByUsername(request.username())
        .filter(u -> encoder.matches(request.password(), u.getPassword()))
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid username or password"));
    return new TokenResponse(jwt.generate(user));
  }

  @GetMapping("/api/users/me")
  public UserResponse me(@AuthenticationPrincipal User me) {
    return UserResponse.of(me);
  }

  @PatchMapping("/api/users/me")
  public TokenResponse rename(@AuthenticationPrincipal User me, @Valid @RequestBody UsernameRequest request) {
    if (!request.username().equals(me.getUsername())) {
      requireFreeUsername(request.username());
      me.setUsername(request.username());
      users.save(me);
    }
    return new TokenResponse(jwt.generate(me));
  }

  @PatchMapping("/api/users/me/password")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void changePassword(@AuthenticationPrincipal User me, @Valid @RequestBody PasswordRequest request) {
    if (!encoder.matches(request.currentPassword(), me.getPassword())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "current password is incorrect");
    }
    me.setPassword(encoder.encode(request.newPassword()));
    users.save(me);
  }

  private void requireFreeUsername(String username) {
    if (users.existsByUsername(username)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "username " + username + " is already taken");
    }
  }

}
