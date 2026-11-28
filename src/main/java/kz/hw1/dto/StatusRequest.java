package kz.hw1.dto;

import jakarta.validation.constraints.NotNull;
import kz.hw1.entity.CallStatus;

public record StatusRequest(@NotNull CallStatus status) {}
