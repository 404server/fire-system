package kz.hw1.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PasswordRequest(@NotBlank String currentPassword, @NotBlank @Size(min = 6, max = 100) String newPassword) {}
