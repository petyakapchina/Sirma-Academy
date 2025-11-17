package com.smartbudget.app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoryCreateRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Pattern(regexp = "INCOME|EXPENSE", message = "Type must be INCOME or EXPENSE") String type,
        @Size(max = 32) String color
) {
}
