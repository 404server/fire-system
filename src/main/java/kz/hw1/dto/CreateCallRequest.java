package kz.hw1.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateCallRequest(@NotBlank String address, String callerPhone, String description) {}
