package kz.hw1.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record TruckRequest(@NotBlank String plateNumber, @NotBlank String model, @NotNull @PositiveOrZero Integer waterCapacity) {}
