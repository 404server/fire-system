package kz.hw1.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.Set;
import kz.hw1.entity.CallStatus;

public record UpdateCallRequest(
    @NotBlank String address, String callerPhone, String description, CallStatus status, Set<Long> brigadeIds) {}
