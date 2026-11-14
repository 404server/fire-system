package kz.hw1.dto;

import jakarta.validation.constraints.NotBlank;
import kz.hw1.entity.CallStatus;

public record UpdateCallRequest(
    @NotBlank String address, String callerPhone, String description, CallStatus status, Long brigadeId) {}
