package kz.hw1.dto;

import java.util.List;
import kz.hw1.entity.Role;
import kz.hw1.entity.User;

public record UserResponse(Long id, String username, Role role, List<String> privileges) {

  public static UserResponse of(User user) {
    return new UserResponse(user.getId(), user.getUsername(), user.getRole(), user.getRole().privileges);
  }

}
