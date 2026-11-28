package kz.hw1.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record BrigadeRequest(@NotBlank String name, @NotNull @Positive Integer crewSize, Long truckId) {}
