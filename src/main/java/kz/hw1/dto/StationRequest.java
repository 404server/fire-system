package kz.hw1.dto;

import jakarta.validation.constraints.NotBlank;

public record StationRequest(@NotBlank String name, @NotBlank String address) {}
